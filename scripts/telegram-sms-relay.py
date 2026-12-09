#!/usr/bin/env python3
"""A2 Microtech Android Termux SIM SMS Relay.

Connects your shop Android phone (Termux + Termux:API) cleanly to the A2 Microtech
Telegram Bot (@A2Microtechbot) & Supabase `sms_outbox` queue so every order status
update triggers a real cellular SIM SMS to the customer and confirms back in Telegram.

Android setup (install both apps from F-Droid):
    pkg update -y && pkg install -y python termux-api
    termux-wake-lock
    export TELEGRAM_BOT_TOKEN="<your_bot_token>"
    python telegram-sms-relay.py
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from typing import Any

DEFAULT_SUPABASE_URL = "https://ylhagwbqfuiowghhdjfe.supabase.co"
DISPATCH_MARKER = "A2 MICROTECH SMS DISPATCH"
TO_RE = re.compile(r"^TO:\s*(\+?\d{10,15})\s*$", re.MULTILINE)
MSG_RE = re.compile(r"^MSG:\s*(.+)$", re.MULTILINE | re.DOTALL)


def parse_dispatch_message(text: str) -> tuple[str, str] | None:
    """Extracts (recipient_phone, sms_body) from a formatted Telegram dispatch message."""
    if not text or DISPATCH_MARKER not in text:
        return None
    to_match = TO_RE.search(text)
    msg_match = MSG_RE.search(text)
    if not to_match or not msg_match:
        return None
    recipient = to_match.group(1).strip()
    sms_body = msg_match.group(1).strip()
    return (recipient, sms_body) if recipient and sms_body else None


def derive_relay_key(token: str) -> str:
    return hashlib.sha256(f"a2-sms-relay:{token.strip()}".encode("utf-8")).hexdigest()


def call_sms_relay(
    relay_url: str,
    relay_key: str,
    payload: dict[str, Any],
    timeout: int = 20,
) -> dict[str, Any]:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        relay_url,
        data=data,
        headers={
            "Content-Type": "application/json",
            "x-relay-key": relay_key,
            "User-Agent": "A2Microtech-Termux-SMS-Relay/1.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def send_sim_sms(recipient: str, body: str, slot: int | None = None, dry_run: bool = False) -> None:
    """Executes termux-sms-send using argument list (no shell) and verifies real execution."""
    cmd = ["termux-sms-send", "-n", recipient]
    if slot is not None:
        cmd.extend(["-s", str(slot)])
    cmd.append(body)

    if dry_run:
        print(f"[dry-run] Would execute: {cmd}")
        return

    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    combined_output = f"{proc.stdout or ''}\n{proc.stderr or ''}".strip()

    if "not yet available on google play" in combined_output.lower() or "termux-play-store" in combined_output.lower():
        raise RuntimeError(
            "Google Play Termux cannot send SMS. Uninstall Play Store Termux and install BOTH Termux and Termux:API from F-Droid (https://f-droid.org)."
        )

    if proc.returncode != 0:
        raise RuntimeError(combined_output or f"termux-sms-send exited with status {proc.returncode}")

    if "error" in combined_output.lower() or "permission" in combined_output.lower():
        raise RuntimeError(combined_output)


def run_loop(
    relay_url: str,
    relay_key: str,
    interval: int,
    slot: int | None,
    dry_run: bool,
) -> None:
    print(
        f"[ready] A2 Microtech Termux SIM SMS Relay running "
        f"(interval={interval}s, sim_slot={slot if slot is not None else 'default'}, dry_run={dry_run})"
    )

    backoff = interval
    while True:
        try:
            res = call_sms_relay(relay_url, relay_key, {"action": "poll", "limit": 5})
            backoff = interval
            if not res.get("ok"):
                print(f"[warn] Relay error: {res}", file=sys.stderr)
                time.sleep(interval)
                continue

            for item in res.get("items", []):
                sms_id = item["id"]
                phone = item["phone"]
                message = item["message"]
                order_number = item.get("order_number", "")
                print(f"[sms] Sending Order {order_number} -> {phone}: {message}")
                try:
                    send_sim_sms(phone, message, slot=slot, dry_run=dry_run)
                    print(f"[ok] SIM SMS sent to {phone}")
                    if not dry_run:
                        call_sms_relay(
                            relay_url,
                            relay_key,
                            {"action": "ack", "id": sms_id, "success": True},
                        )
                except Exception as sms_exc:
                    err_text = str(sms_exc)
                    print(f"[error] Failed sending SMS to {phone}: {err_text}", file=sys.stderr)
                    if not dry_run:
                        call_sms_relay(
                            relay_url,
                            relay_key,
                            {"action": "ack", "id": sms_id, "success": False, "error": err_text},
                        )

            time.sleep(interval)
        except KeyboardInterrupt:
            print("\n[stop] Exiting relay cleanly.")
            break
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as net_exc:
            print(f"[retry] Network issue ({net_exc}); waiting {backoff}s...", file=sys.stderr)
            time.sleep(backoff)
            backoff = min(backoff * 2, 60)
        except Exception as exc:
            print(f"[error] Unexpected error: {exc}; waiting {interval}s...", file=sys.stderr)
            time.sleep(interval)


def main() -> None:
    parser = argparse.ArgumentParser(description="A2 Microtech Android Termux SIM SMS Relay")
    parser.add_argument("--dry-run", action="store_true", help="Print SMS commands without executing termux-sms-send")
    parser.add_argument("--sim-slot", type=int, default=None, help="Dual-SIM slot index (0 or 1)")
    parser.add_argument("--interval", type=int, default=5, help="Poll interval in seconds (default: 5)")
    args = parser.parse_args()

    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    relay_secret = os.environ.get("SMS_RELAY_SECRET", "").strip()
    if not token and not relay_secret:
        print("Error: set TELEGRAM_BOT_TOKEN (or SMS_RELAY_SECRET) first.", file=sys.stderr)
        sys.exit(1)

    relay_key = relay_secret or derive_relay_key(token)
    supabase_url = os.environ.get("SUPABASE_URL", DEFAULT_SUPABASE_URL).strip().rstrip("/")
    relay_url = f"{supabase_url}/functions/v1/sms-relay"

    run_loop(relay_url, relay_key, max(args.interval, 2), args.sim_slot, args.dry_run)


if __name__ == "__main__":
    main()
