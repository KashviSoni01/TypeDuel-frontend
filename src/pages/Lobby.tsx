import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWebSocket } from '../context/WebSocketContext';
import GalaxyBackground from '../components/GalaxyBackground';

export default function Lobby() {
  const navigate = useNavigate();
  const { socket, isConnected, subscribe } = useWebSocket();
  const [roomId, setRoomId] = useState('');
  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [isJoinLoading, setIsJoinLoading] = useState(false);

  useEffect(() => {
    if (!socket) return;

    const unsubscribe = subscribe((message) => {
      console.log('Lobby received:', message.type, message);

      switch (message.type) {
        case 'ROOM_CREATED':
          setIsCreateLoading(false);
          navigate(`/waiting/${message.roomId}`);
          break;

        case 'ROOM_FULL':
          setIsJoinLoading(false);
          alert('Room is full');
          break;

        case 'ROOM_NOT_FOUND':
          setIsJoinLoading(false);
          alert('Room not found');
          break;

        case 'ROOM_STATUS':
          setIsJoinLoading(false);
          console.log('Room status received, navigating to waiting room');
          navigate(`/waiting/${message.roomId}`);
          break;

        default:
          console.log('Unknown message type');
      }
    });

    return () => {
      unsubscribe();
    };
  }, [socket, subscribe, navigate]);

  const handleCreateRoom = () => {
    if (!socket || !isConnected) {
      alert('Connecting to server...');
      return;
    }

    setIsCreateLoading(true);

    socket.send(
      JSON.stringify({
        type: 'CREATE_ROOM',
      })
    );
  };

  const handleJoinRoom = () => {
    if (!roomId.trim()) return;

    if (!socket || !isConnected) {
      alert('Connecting to server...');
      return;
    }

    setIsJoinLoading(true);

    socket.send(
      JSON.stringify({
        type: 'JOIN_ROOM',
        roomId: roomId.trim().toLowerCase(),
      })
    );
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0f0f0f] text-zinc-100 font-sans">
      {/* Cinematic Background */}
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
        {/* Logo Section */}
        <div className="mb-12 text-center space-y-2 animate-in fade-in slide-in-from-top-4 duration-1000">
          <h1 className="text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-500 pb-2">
            TypeDuel
          </h1>
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-blue-500/50" />
            <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.5em]">
              Elite Arena
            </p>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-blue-500/50" />
          </div>
        </div>

        <div className="w-full max-w-xl grid gap-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          {/* Create Room Section */}
          <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-8 transition-all duration-500 hover:border-blue-500/30 hover:bg-white/[0.05] hover:shadow-[0_0_50px_rgba(59,130,246,0.1)]">
            <div className="relative z-10 flex items-center justify-between gap-8">
              <div className="space-y-1 flex-1">
                <h3 className="text-2xl font-bold tracking-tight">Host a Duel</h3>
                <p className="text-zinc-500 text-sm">Generate a unique link for your opponent</p>
              </div>
              <button
                onClick={handleCreateRoom}
                disabled={isCreateLoading}
                className="group relative px-8 py-4 rounded-2xl bg-white text-black font-black text-sm uppercase tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 overflow-hidden shadow-[0_0_30px_rgba(255,255,255,0.2)]"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {isCreateLoading ? (
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  ) : (
                    'Create'
                  )}
                </span>
              </button>
            </div>
            {/* Subtle background glow */}
            <div className="absolute -right-20 -top-20 w-40 h-40 bg-blue-500/10 blur-[80px] group-hover:bg-blue-500/20 transition-colors duration-500" />
          </div>

          {/* Join Room Section */}
          <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-8 transition-all duration-500 hover:border-violet-500/30 hover:bg-white/[0.05] hover:shadow-[0_0_50px_rgba(139,92,246,0.1)]">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between gap-8">
                <div className="space-y-1 flex-1">
                  <h3 className="text-2xl font-bold tracking-tight">Join Combat</h3>
                  <p className="text-zinc-500 text-sm">Enter a Room ID to start the battle</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-xl">
                  🔑
                </div>
              </div>
              
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="ID (e.g. ab12)"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="flex-1 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 font-mono text-lg tracking-[0.2em] uppercase focus:outline-none focus:border-violet-500/50 transition-all placeholder:text-zinc-700 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
                />
                <button
                  onClick={handleJoinRoom}
                  disabled={isJoinLoading || !roomId.trim()}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 font-black text-sm uppercase tracking-wider text-white shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 overflow-hidden"
                >
                  <span className="relative z-10">
                    {isJoinLoading ? '...' : 'Join'}
                  </span>
                </button>
              </div>
            </div>
            {/* Subtle background glow */}
            <div className="absolute -left-20 -bottom-20 w-40 h-40 bg-violet-500/10 blur-[80px] group-hover:bg-violet-500/20 transition-colors duration-500" />
          </div>
        </div>

        <footer className="mt-16 py-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-4 text-zinc-700">
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Latency: Optimal</span>
            <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Region: Global</span>
          </div>
          <p className="text-zinc-600 text-[10px] font-bold tracking-[0.2em] uppercase opacity-50">
            Powered by TypeDuel Engine
          </p>
        </footer>
      </div>
    </main>
  );
}
