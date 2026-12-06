import { useState } from 'react';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  MessageSquare,
  Volume2,
  Zap,
  Activity,
  CheckCircle2,
  Send,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

type Lang = 'mr' | 'hi' | 'en';

interface SmsMessage {
  sender: 'user' | 'controller';
  text: string;
  time: string;
}

export function GsmSimulator() {
  const [mode, setMode] = useState<'call' | 'sms'>('call');
  const [lang, setLang] = useState<Lang>('mr');
  const [callState, setCallState] = useState<'idle' | 'ringing' | 'connected'>('idle');
  const [motorOn, setMotorOn] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [dialedKey, setDialedKey] = useState<string | null>(null);

  // SMS Simulator state
  const [smsInput, setSmsInput] = useState('');
  const [smsHistory, setSmsHistory] = useState<SmsMessage[]>([
    {
      sender: 'controller',
      text: 'A2 Microtech GSM Starter Ready. Insert SIM & Send STATUS for real-time diagnostic.',
      time: '10:00 AM',
    },
  ]);

  // Audio tone helper (browser Web Audio API)
  const playBeep = (freq = 800, duration = 0.15) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio not permitted or not supported
    }
  };

  const handleStartCall = () => {
    setCallState('ringing');
    playBeep(440, 0.4);
    setTimeout(() => {
      setCallState('connected');
      playBeep(880, 0.2);
      if (lang === 'mr') {
        setStatusMessage('नमस्कार शेतकरी बंधूंनो! मोटर चालू करण्यासाठी 1 दाबा, बंद करण्यासाठी 2 दाबा, वीज स्थितीसाठी 3 दाबा.');
      } else if (lang === 'hi') {
        setStatusMessage('नमस्ते किसान भाइयों! मोटर चालू करने के लिए 1 दबाएं, बंद करने के लिए 2 दबाएं, वोल्टेज स्थिति के लिए 3 दबाएं।');
      } else {
        setStatusMessage('Welcome to A2 Microtech GSM Controller. Press 1 to turn Motor ON, Press 2 to turn Motor OFF, Press 3 for 3-Phase status.');
      }
    }, 1400);
  };

  const handleEndCall = () => {
    setCallState('idle');
    setDialedKey(null);
    setStatusMessage('');
  };

  const handleKeypadPress = (key: string) => {
    if (callState !== 'connected') return;
    setDialedKey(key);
    playBeep(key === '1' ? 700 : key === '2' ? 500 : 600, 0.18);

    if (key === '1') {
      setMotorOn(true);
      if (lang === 'mr') {
        setStatusMessage('✅ मोटर चालू केली आहे! (Motor Turned ON) बोरवेल / विहीर पंप सुरू झाला.');
      } else if (lang === 'hi') {
        setStatusMessage('✅ मोटर चालू कर दी गई है! (Motor Turned ON)');
      } else {
        setStatusMessage('✅ Motor is now running! 3-Phase contactor engaged.');
      }
    } else if (key === '2') {
      setMotorOn(false);
      if (lang === 'mr') {
        setStatusMessage('🛑 मोटर सुरक्षितपणे बंद केली आहे. (Motor Turned OFF)');
      } else if (lang === 'hi') {
        setStatusMessage('🛑 मोटर सुरक्षित रूप से बंद कर दी गई है। (Motor Turned OFF)');
      } else {
        setStatusMessage('🛑 Motor stopped safely.');
      }
    } else if (key === '3') {
      if (lang === 'mr') {
        setStatusMessage('⚡ 3-Phase वीज सुरळीत आहे. व्होल्टेज: 415V, तिन्ही फेज OK.');
      } else if (lang === 'hi') {
        setStatusMessage('⚡ 3-फेज बिजली उपलब्ध है। वोल्टेज: 415V, तीनों फेज ठीक हैं।');
      } else {
        setStatusMessage('⚡ 3-Phase line healthy. Voltage: 415V, All 3 phases active.');
      }
    } else {
      if (lang === 'mr') {
        setStatusMessage(`दाबलेला पर्याय: ${key}. चालू करण्यासाठी 1 किंवा बंद करण्यासाठी 2 दाबा.`);
      } else {
        setStatusMessage(`Pressed ${key}. Please press 1 to Start or 2 to Stop.`);
      }
    }
  };

  const sendSmsCommand = (cmd: string) => {
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const userMsg: SmsMessage = { sender: 'user', text: cmd, time };
    setSmsHistory((prev) => [...prev, userMsg]);
    setSmsInput('');

    setTimeout(() => {
      let reply = '';
      const upper = cmd.trim().toUpperCase();
      if (upper === 'STATUS') {
        reply = `[A2 MICROTECH GSM]\nMotor: ${motorOn ? 'RUNNING (ON)' : 'STOPPED (OFF)'}\n3-Phase: 415V NORMAL\nR: 238V | Y: 240V | B: 236V\nCurrent: ${motorOn ? '12.6 Amp' : '0.0 Amp'}\nSignal: EXCELLENT (96%)`;
      } else if (upper === 'START' || upper === 'ON') {
        setMotorOn(true);
        reply = '[A2 MICROTECH] Motor START command received. Starter contactor triggered. Water pump is now running.';
      } else if (upper === 'STOP' || upper === 'OFF') {
        setMotorOn(false);
        reply = '[A2 MICROTECH] Motor STOP command received. Starter released. Water pump is now off.';
      } else if (upper.startsWith('TIMER')) {
        const mins = upper.split(' ')[1] || '60';
        setMotorOn(true);
        reply = `[A2 MICROTECH] Auto-off timer configured for ${mins} minutes. Motor started. Will automatically shut off.`;
      } else {
        reply = '[A2 MICROTECH] Available SMS commands:\n• STATUS (check phase & motor)\n• START (turn motor ON)\n• STOP (turn motor OFF)\n• TIMER 60 (auto-cut after 60 min)';
      }
      setSmsHistory((prev) => [...prev, { sender: 'controller', text: reply, time }]);
    }, 600);
  };

  // Reset simulator
  const handleReset = () => {
    setCallState('idle');
    setMotorOn(false);
    setStatusMessage('');
    setDialedKey(null);
  };

  return (
    <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-[#0a182d] to-[#0a2228] p-5 sm:p-8 text-white shadow-2xl overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute -top-32 -right-32 h-64 w-64 rounded-full bg-emerald-500/10 blur-[80px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-0.5 text-xs font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>थेट फोन सिम्युलेटर (Live Interactive Demo)</span>
          </div>
          <h3 className="mt-2 text-xl sm:text-2xl font-black text-white font-heading">
            Test the Controller Yourself Right Now
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Try operating the motor starter just like a farmer does from his phone.
          </p>
        </div>

        {/* Mode & Language Switchers */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Call vs SMS mode */}
          <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('call')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                mode === 'call' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Phone className="h-3 w-3" />
              <span>Phone Call</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('sms')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                mode === 'sms' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="h-3 w-3" />
              <span>SMS Command</span>
            </button>
          </div>

          {/* Language Selector */}
          <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setLang('mr')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                lang === 'mr' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                lang === 'hi' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                lang === 'en' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
            title="Reset Simulator"
            aria-label="Reset Simulator"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Left Phone Handset / SMS, Right Live Field Hardware State */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Mobile Phone Handset Simulator */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-sm rounded-[2.5rem] border-4 border-slate-700/80 bg-slate-950 p-4 shadow-2xl relative">
            {/* Phone Speaker Notch */}
            <div className="mx-auto h-4 w-28 rounded-full bg-slate-800 mb-3 flex items-center justify-center">
              <div className="h-1.5 w-10 rounded-full bg-slate-700" />
            </div>

            {mode === 'call' ? (
              /* Phone Call Mode */
              <div className="space-y-4">
                {/* Caller Screen */}
                <div className="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 p-4 text-center border border-slate-800/80 min-h-[140px] flex flex-col justify-center">
                  <p className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">
                    {callState === 'idle'
                      ? 'Standby — Ready to Call'
                      : callState === 'ringing'
                      ? '🔔 Calling Controller SIM...'
                      : '🟢 Call Connected (00:14)'}
                  </p>
                  <h4 className="mt-1 text-base font-black text-white">
                    A2 Motor Starter SIM
                  </h4>
                  <p className="text-xs font-mono text-slate-400">+91 91757 02325</p>

                  {callState === 'connected' && (
                    <div className="mt-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 p-2 text-xs text-emerald-200 animate-fade-in flex items-start gap-1.5 text-left">
                      <Volume2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-tight">{statusMessage}</span>
                    </div>
                  )}
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-2 px-2">
                  {[
                    { num: '1', sub: 'START' },
                    { num: '2', sub: 'STOP' },
                    { num: '3', sub: 'STATUS' },
                    { num: '4', sub: 'GHI' },
                    { num: '5', sub: 'JKL' },
                    { num: '6', sub: 'MNO' },
                    { num: '7', sub: 'PQRS' },
                    { num: '8', sub: 'TUV' },
                    { num: '9', sub: 'WXYZ' },
                    { num: '*', sub: 'TIMER' },
                    { num: '0', sub: '+' },
                    { num: '#', sub: 'HELP' },
                  ].map((k) => (
                    <button
                      key={k.num}
                      type="button"
                      disabled={callState !== 'connected'}
                      onClick={() => handleKeypadPress(k.num)}
                      className={`flex flex-col items-center justify-center py-2.5 rounded-xl border transition-all ${
                        callState === 'connected'
                          ? dialedKey === k.num
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 scale-95'
                            : 'border-slate-800 bg-slate-900/90 text-white hover:bg-slate-800 hover:border-slate-700 active:scale-95'
                          : 'border-slate-900 bg-slate-900/40 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-base font-bold font-mono leading-none">{k.num}</span>
                      <span className="text-[9px] font-semibold text-slate-400 mt-0.5">{k.sub}</span>
                    </button>
                  ))}
                </div>

                {/* Call Control Buttons */}
                <div className="pt-2 flex justify-center gap-4">
                  {callState === 'idle' ? (
                    <button
                      type="button"
                      onClick={handleStartCall}
                      className="flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-transform active:scale-95"
                    >
                      <PhoneCall className="h-4 w-4" />
                      <span>कॉल करा (Call Controller)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleEndCall}
                      className="flex items-center gap-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white px-6 py-3 font-bold text-xs sm:text-sm shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
                    >
                      <PhoneOff className="h-4 w-4" />
                      <span>कॉल संपवा (End Call)</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* SMS Mode */
              <div className="space-y-3">
                <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3 h-[280px] overflow-y-auto space-y-2 text-xs flex flex-col justify-end">
                  {smsHistory.map((m, i) => (
                    <div
                      key={i}
                      className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`rounded-2xl px-3 py-2 max-w-[85%] whitespace-pre-line text-xs font-mono leading-relaxed ${
                          m.sender === 'user'
                            ? 'bg-emerald-600 text-white rounded-br-none'
                            : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[9px] text-slate-500 mt-0.5 px-1">{m.time}</span>
                    </div>
                  ))}
                </div>

                {/* Quick SMS buttons */}
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  {['STATUS', 'START', 'STOP', 'TIMER 60'].map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => sendSmsCommand(cmd)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-emerald-300 hover:bg-slate-800 font-mono transition-colors"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>

                {/* Send SMS Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (smsInput.trim()) sendSmsCommand(smsInput.trim());
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={smsInput}
                    onChange={(e) => setSmsInput(e.target.value)}
                    placeholder="Type START, STOP, STATUS..."
                    className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 font-mono focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 transition-colors"
                    aria-label="Send SMS"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Right: Simulated Agricultural Field Pump & Starter Hardware */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-400" />
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                  Farm Water Pump Telemetry (शेततळे / बोरवेल)
                </h4>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  motorOn
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    motorOn ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
                  }`}
                />
                {motorOn ? 'MOTOR RUNNING (चालू)' : 'MOTOR IDLE (बंद)'}
              </span>
            </div>

            {/* Pump Animation Graphic */}
            <div className="relative rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950 p-6 flex flex-col items-center justify-center min-h-[160px] overflow-hidden">
              {/* Water flow indicator */}
              <div className="flex items-center gap-5">
                <div
                  className={`h-20 w-20 rounded-2xl flex items-center justify-center border transition-all ${
                    motorOn
                      ? 'border-emerald-500 bg-emerald-950 text-emerald-400 shadow-lg shadow-emerald-500/20'
                      : 'border-slate-800 bg-slate-900 text-slate-600'
                  }`}
                >
                  <Zap
                    className={`h-10 w-10 transition-transform ${
                      motorOn ? 'animate-pulse scale-110 text-emerald-400' : ''
                    }`}
                  />
                </div>

                <div className="text-left space-y-1">
                  <p className="text-xs font-mono text-slate-400 uppercase">Submersible Pump 7.5 HP</p>
                  <p className={`text-lg font-black ${motorOn ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {motorOn ? 'Water Discharging: 450 LPM' : '0 LPM (Pump Stopped)'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {motorOn ? 'Water delivery running smoothly to drip system' : 'Waiting for phone call / SMS trigger'}
                  </p>
                </div>
              </div>
            </div>

            {/* 3-Phase Voltage & Health Meters */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Phase R</span>
                <strong className="text-emerald-400 font-mono text-sm">238 V</strong>
                <span className="block text-[9px] text-emerald-500">Normal</span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Phase Y</span>
                <strong className="text-emerald-400 font-mono text-sm">240 V</strong>
                <span className="block text-[9px] text-emerald-500">Normal</span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Phase B</span>
                <strong className="text-emerald-400 font-mono text-sm">236 V</strong>
                <span className="block text-[9px] text-emerald-500">Normal</span>
              </div>
            </div>

            {/* Telemetry Footer */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Auto-Start on Power Return: Active
              </span>
              <span className="font-mono text-slate-500">SIM Signal: 96% (4G/2G)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
