import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import GalaxyBackground from '../components/GalaxyBackground';

export default function Waiting() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { socket, isConnected, subscribe } = useWebSocket();
  const [playerCount, setPlayerCount] = useState(1);
  const [opponentReady, setOpponentReady] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    if (!socket) return;

    console.log('📡 Waiting room subscribing to messages');

    // Request initial room status to ensure state is synchronized
    socket.send(JSON.stringify({
      type: 'GET_ROOM_STATUS'
    }));

    const unsubscribe = subscribe((message) => {
      console.log('Waiting Room received:', message.type, message);

      switch (message.type) {
        case 'ROOM_STATUS':
          console.log('✓ ROOM_STATUS received:', message);
          setPlayerCount(message.playerCount);
          setOpponentReady(message.opponentReady);
          break;

        case 'COUNTDOWN':
          console.log('✓ COUNTDOWN received:', message.seconds);
          setCountdown(message.seconds);
          if (message.seconds === 0) {
            setCountdown(null);
          }
          break;

        case 'GAME_START':
          console.log('✓ GAME_START received');
          setGameStarted(true);
          setTimeout(() => {
            navigate(`/game/${roomId}`);
          }, 500);
          break;

        case 'OPPONENT_DISCONNECTED':
          console.log('✓ OPPONENT_DISCONNECTED received');
          alert('Opponent disconnected');
          break;

        default:
          break;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [socket, subscribe, navigate, roomId]);

  const toggleReady = () => {
    if (!socket || !isConnected) return;

    const newReadyState = !isReady;
    setIsReady(newReadyState);

    socket.send(
      JSON.stringify({
        type: newReadyState ? 'PLAYER_READY' : 'PLAYER_NOT_READY',
      })
    );
  };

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
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0f0f0f_100%)] opacity-80" />
        <GalaxyBackground />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center p-6">
        <div className="w-full max-w-4xl space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          
          {/* Header Area */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="px-4 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-400">Battle Room Ready</span>
            </div>
            <h1 className="text-6xl font-black tracking-tighter">Preparing Duel</h1>
            <div className="group relative cursor-pointer" onClick={() => {
              navigator.clipboard.writeText(roomId || '');
              alert('Room ID copied!');
            }}>
              <div className="flex items-center gap-3 px-6 py-2 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] transition-all">
                <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Room ID</span>
                <span className="font-mono text-xl text-blue-400 font-black tracking-widest uppercase">{roomId}</span>
                <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity">📋</span>
              </div>
            </div>
          </div>

          {/* Duel Visualization */}
          <div className="relative grid md:grid-cols-[1fr_auto_1fr] items-center gap-8">
            {/* You Side */}
            <div className={`group relative overflow-hidden rounded-[2.5rem] border transition-all duration-700 ${isReady ? 'border-emerald-500/40 bg-emerald-500/[0.03]' : 'border-white/10 bg-white/[0.03]'} p-10 flex flex-col items-center gap-6`}>
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-950 border-2 border-white/10 flex items-center justify-center text-4xl shadow-2xl relative">
                👤
                {isReady && <div className="absolute inset-0 rounded-full border-4 border-emerald-500 animate-ping opacity-20" />}
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-black tracking-tight">You</h3>
                <p className={`text-xs font-black uppercase tracking-[0.2em] mt-1 ${isReady ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {isReady ? 'Ready to Strike' : 'Preparing...'}
                </p>
              </div>
              <button
                onClick={toggleReady}
                className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 active:scale-95 ${
                  isReady 
                  ? 'bg-zinc-800 text-zinc-500 border border-white/5' 
                  : 'bg-white text-black hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.2)]'
                }`}
              >
                {isReady ? 'Withdraw' : 'Ready Up'}
              </button>
            </div>

            {/* VS Divider */}
            <div className="flex flex-col items-center gap-4">
              <div className="h-24 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
              <div className="w-16 h-16 rounded-full border-2 border-white/10 bg-black flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.05)]">
                <span className="text-2xl font-black italic text-zinc-500">VS</span>
              </div>
              <div className="h-24 w-px bg-gradient-to-t from-transparent via-white/10 to-transparent" />
            </div>

            {/* Opponent Side */}
            <div className={`group relative overflow-hidden rounded-[2.5rem] border transition-all duration-700 ${opponentReady ? 'border-emerald-500/40 bg-emerald-500/[0.03]' : 'border-white/10 bg-white/[0.03]'} p-10 flex flex-col items-center gap-6`}>
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-950 border-2 border-white/10 flex items-center justify-center text-4xl shadow-2xl relative">
                {playerCount < 2 ? '⏳' : '⚔️'}
                {opponentReady && <div className="absolute inset-0 rounded-full border-4 border-emerald-500 animate-ping opacity-20" />}
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-black tracking-tight">Opponent</h3>
                <p className={`text-xs font-black uppercase tracking-[0.2em] mt-1 ${opponentReady ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {playerCount < 2 ? 'Searching Area...' : (opponentReady ? 'Ready to Strike' : 'Awaiting Ready')}
                </p>
              </div>
              <div className="w-full h-[50px] rounded-2xl border-2 border-dashed border-white/5 flex items-center justify-center">
                {playerCount < 2 ? (
                  <div className="flex gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-bounce" />
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-bounce [animation-delay:0.4s]" />
                  </div>
                ) : (
                  <span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">
                    {opponentReady ? 'Connection Locked' : 'Awaiting Input'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Action Area */}
          <div className="flex flex-col items-center">
            {countdown !== null ? (
              <div className="flex flex-col items-center animate-in zoom-in duration-500">
                <p className="text-xs font-black text-blue-400 uppercase tracking-[0.6em] mb-4 animate-pulse">Ignition in</p>
                <div className="text-8xl font-black tabular-nums tracking-tighter text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                  {countdown}
                </div>
              </div>
            ) : gameStarted ? (
              <div className="flex flex-col items-center gap-2">
                <span className="text-2xl font-black text-emerald-400 tracking-widest animate-pulse uppercase">Entering Arena</span>
                <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 animate-[loading_1s_ease-in-out_infinite]" />
                </div>
              </div>
            ) : (
              <div className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-4">
                <span className={`w-2 h-2 rounded-full ${playerCount === 2 ? 'bg-blue-500 animate-pulse' : 'bg-zinc-800'}`} />
                {playerCount < 2 ? 'Awaiting Opponent Connection' : 'Both Players Must Signal Ready'}
                <span className={`w-2 h-2 rounded-full ${playerCount === 2 ? 'bg-blue-500 animate-pulse' : 'bg-zinc-800'}`} />
              </div>
            )}
          </div>
        </div>

        <footer className="mt-auto py-12 flex flex-col items-center gap-2 opacity-30">
          <p className="text-zinc-500 text-[10px] font-black tracking-[0.3em] uppercase">
            TypeDuel Protocol v2.0
          </p>
        </footer>
      </div>
    </main>
  );
}
