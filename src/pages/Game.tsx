import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import GalaxyBackground from '../components/GalaxyBackground';

interface GameResult {
  winner: 'you' | 'opponent';
  yourWPM: number;
  opponentWPM: number;
  yourAccuracy: number;
  opponentAccuracy: number;
  timeTaken: number;
}

export default function Game() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { socket, subscribe } = useWebSocket();

  // Game state
  const [text, setText] = useState<string>('');
  const [typed, setTyped] = useState<string>('');
  const [phase, setPhase] = useState<'waiting' | 'playing' | 'finished'>('waiting');
  const [opponentFinished, setOpponentFinished] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  // Typing stats
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Refs for logic
  const inputRef = useRef<HTMLInputElement>(null);
  const startTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const calculateStats = useCallback(() => {
    if (!startTimeRef.current) return;

    const now = Date.now();
    const durationInMinutes = (now - startTimeRef.current) / 1000 / 60;
    
    // Calculate how many characters are actually correct so far
    let correctChars = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === text[i]) {
        correctChars++;
      }
    }

    // Net WPM: (correct characters typed / 5) / minutes elapsed
    const currentWpm = durationInMinutes > 0 ? Math.round((correctChars / 5) / durationInMinutes) : 0;
    
    // Accuracy: (correct keystrokes / total keystrokes) * 100
    const currentAccuracy = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;

    setWpm(currentWpm);
    setAccuracy(currentAccuracy);
  }, [typed, text, totalKeystrokes, correctKeystrokes]);

  useEffect(() => {
    if (phase === 'playing' && startTimeRef.current) {
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current!) / 1000));
        calculateStats();
      }, 500);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [phase, calculateStats]);

  useEffect(() => {
    if (!socket) return;

    const unsubscribe = subscribe((message) => {
      switch (message.type) {
        case 'GAME_DATA':
          setText(message.text);
          setPhase('playing');
          break;

        case 'OPPONENT_FINISHED':
          setOpponentFinished(true);
          break;

        case 'GAME_RESULT':
          setGameResult(message);
          setPhase('finished');
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          break;

        case 'OPPONENT_DISCONNECTED':
          alert('Opponent disconnected');
          navigate('/lobby');
          break;
      }
    });

    // Request game data if not received (case where navigation happened fast)
    socket.send(JSON.stringify({ type: 'GET_GAME_DATA' }));

    return () => unsubscribe();
  }, [socket, subscribe, navigate]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phase !== 'playing') return;

    const value = e.target.value;
    
    // Start timer on first keystroke
    if (!startTimeRef.current && value.length > 0) {
      startTimeRef.current = Date.now();
    }

    // Determine if it was a backspace or addition
    if (value.length < typed.length) {
      // Backspace - we don't count it for accuracy stats usually, 
      // but we update the typed string
      setTyped(value);
      return;
    }

    // New character typed
    const lastChar = value[value.length - 1];
    const expectedChar = text[value.length - 1];

    setTotalKeystrokes(prev => prev + 1);
    if (lastChar === expectedChar) {
      setCorrectKeystrokes(prev => prev + 1);
    }

    setTyped(value);

    // Check if finished (reach the end of the text, regardless of typos)
    if (value.length === text.length && text.length > 0) {
      setPhase('finished');
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      
      const durationInMinutes = (Date.now() - startTimeRef.current!) / 1000 / 60;
      
      // Calculate final correct characters
      let correctChars = 0;
      for (let i = 0; i < value.length; i++) {
        if (value[i] === text[i]) {
          correctChars++;
        }
      }

      // Net WPM: (correct characters typed / 5) / minutes elapsed
      const finalWpm = Math.round((correctChars / 5) / durationInMinutes);
      const finalAccuracy = Math.round(((correctKeystrokes + (lastChar === expectedChar ? 1 : 0)) / (totalKeystrokes + 1)) * 100);
      const timeTaken = Math.round((Date.now() - startTimeRef.current!) / 1000);

      socket?.send(JSON.stringify({
        type: 'PLAYER_FINISHED',
        wpm: finalWpm,
        accuracy: finalAccuracy,
        timeTaken
      }));
    }
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  useEffect(() => {
    focusInput();
    window.addEventListener('click', focusInput);
    return () => window.removeEventListener('click', focusInput);
  }, []);

  const progress = text.length > 0 ? (typed.length / text.length) * 100 : 0;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0f0f0f] text-zinc-100 font-sans">
      {/* Background stack */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute -inset-[30%] opacity-60 blur-3xl"
          style={{
            animation: 'td-aurora 18s ease-in-out infinite',
            background:
              'radial-gradient(45% 45% at 30% 25%, rgba(59,130,246,0.30), rgba(0,0,0,0) 50%), radial-gradient(50% 40% at 70% 60%, rgba(139,92,246,0.20), rgba(0,0,0,0) 58%), radial-gradient(40% 35% at 45% 75%, rgba(59,130,246,0.15), rgba(0,0,0,0) 55%)',
          }}
        />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:80px_80px]" />
        
        {/* Galaxy - Placed BEFORE the dark vignette for a more integrated feel, or AFTER for visibility */}
        {/* Let's put it AFTER the dark vignette so it's clearly visible */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0f0f0f_100%)] opacity-80" />
        
        <GalaxyBackground />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header bar */}
        <header className="flex items-center justify-between px-8 py-6 border-b border-white/5 backdrop-blur-md bg-black/20">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">
              TypeDuel
            </h1>
            <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Room</span>
              <span className="font-mono text-sm text-blue-400">{roomId}</span>
            </div>
          </div>

          <div className="flex items-center gap-8 font-mono">
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">WPM</span>
              <span className="text-2xl font-bold tabular-nums text-blue-400">{wpm}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Accuracy</span>
              <span className="text-2xl font-bold tabular-nums text-emerald-400">{accuracy}%</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Time</span>
              <span className="text-2xl font-bold tabular-nums text-violet-400">
                {Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-4xl space-y-6">
            {/* Main Card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-2xl shadow-2xl">
              {/* Progress Bar */}
              <div className="h-1.5 w-full bg-white/5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="p-10">
                {opponentFinished && !gameResult && (
                  <div className="mb-6 px-4 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-200 text-center text-sm font-medium animate-pulse">
                    ⚠️ Opponent finished — keep going!
                  </div>
                )}

                <div className="relative min-h-[200px] flex items-center justify-center">
                  {phase === 'waiting' ? (
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                      <p className="text-zinc-400 font-medium">Loading game...</p>
                    </div>
                  ) : phase === 'playing' ? (
                    <div className="relative group cursor-text w-full">
                      <input
                        ref={inputRef}
                        type="text"
                        className="absolute opacity-0 pointer-events-none"
                        value={typed}
                        onChange={handleInput}
                        autoFocus
                      />
                      <div className="text-2xl leading-relaxed font-mono select-none tracking-tight">
                        {text.split('').map((char, i) => {
                          let color = 'text-zinc-500';
                          let bgColor = '';
                          
                          if (i < typed.length) {
                            if (typed[i] === char) {
                              color = 'text-emerald-400';
                            } else {
                              color = 'text-rose-400';
                              bgColor = 'bg-rose-500/20';
                            }
                          }

                          return (
                            <span key={i} className={`relative transition-colors duration-150 ${color} ${bgColor}`}>
                              {i === typed.length && phase === 'playing' && (
                                <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-blue-400 animate-[pulse_0.8s_infinite] shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                              )}
                              {char}
                            </span>
                          );
                        })}
                      </div>
                      {typed.length === 0 && (
                        <div className="mt-8 text-center text-zinc-600 text-sm font-medium animate-bounce">
                          Click here and start typing
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                      <p className="text-zinc-400 font-medium">Waiting for opponent...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="py-8 text-center text-zinc-600 text-xs font-medium tracking-widest uppercase">
          Powered by TypeDuel • Game Room
        </footer>

        {/* Results Overlay */}
        {gameResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-6 animate-in fade-in duration-500">
            <div className="w-full max-w-2xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] shadow-[0_0_50px_rgba(0,0,0,0.5)]">
              <div className="p-12 flex flex-col items-center">
                {gameResult.winner === 'you' ? (
                  <div className="text-center space-y-2 mb-10">
                    <span className="text-5xl">🏆</span>
                    <h2 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600">
                      You Win!
                    </h2>
                  </div>
                ) : (
                  <div className="text-center space-y-2 mb-10">
                    <span className="text-5xl">💀</span>
                    <h2 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700">
                      You Lose
                    </h2>
                  </div>
                )}

                <div className="w-full border-t border-white/10 pt-10 mb-10">
                  <table className="w-full font-mono text-sm">
                    <thead>
                      <tr className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
                        <th className="text-left pb-6">Stat</th>
                        <th className="text-center pb-6">You</th>
                        <th className="text-center pb-6">Opponent</th>
                      </tr>
                    </thead>
                    <tbody className="text-lg">
                      <tr className="border-b border-white/5">
                        <td className="py-4 text-zinc-400">WPM</td>
                        <td className={`text-center py-4 font-bold tabular-nums ${gameResult.yourWPM >= gameResult.opponentWPM ? 'text-emerald-400' : 'text-zinc-300'}`}>
                          {gameResult.yourWPM}
                        </td>
                        <td className={`text-center py-4 font-bold tabular-nums ${gameResult.opponentWPM > gameResult.yourWPM ? 'text-emerald-400' : 'text-zinc-300'}`}>
                          {gameResult.opponentWPM}
                        </td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-4 text-zinc-400">Accuracy</td>
                        <td className={`text-center py-4 font-bold tabular-nums ${gameResult.yourAccuracy >= gameResult.opponentAccuracy ? 'text-emerald-400' : 'text-zinc-300'}`}>
                          {gameResult.yourAccuracy}%
                        </td>
                        <td className={`text-center py-4 font-bold tabular-nums ${gameResult.opponentAccuracy > gameResult.yourAccuracy ? 'text-emerald-400' : 'text-zinc-300'}`}>
                          {gameResult.opponentAccuracy}%
                        </td>
                      </tr>
                      <tr>
                        <td className="py-4 text-zinc-400">Time</td>
                        <td className={`text-center py-4 font-bold tabular-nums ${gameResult.winner === 'you' ? 'text-emerald-400' : 'text-zinc-300'}`}>
                          {gameResult.timeTaken}s
                        </td>
                        <td className={`text-center py-4 font-bold tabular-nums ${gameResult.winner === 'opponent' ? 'text-emerald-400' : 'text-zinc-300'}`}>
                          {/* We don't have opponent time in payload, but we can infer or leave blank */}
                          --
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <button
                  onClick={() => navigate('/lobby')}
                  className="group relative px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 font-bold text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] active:scale-95 overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Back to Lobby
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
