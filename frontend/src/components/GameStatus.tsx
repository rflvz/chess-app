import { GameStatus as Status, GameWinner } from '../types/game.types';

interface GameStatusProps {
  status: Status;
  winner: GameWinner;
  isPlayerTurn: boolean;
  evaluation: number | null;
  connected: boolean;
  error: string | null;
}

export function GameStatus({
  status,
  winner,
  isPlayerTurn,
  evaluation,
  connected,
  error
}: GameStatusProps) {
  const getStatusText = () => {
    if (error) {
      return <span className="text-red-600">❌ {error}</span>;
    }

    if (!connected) {
      return <span className="text-orange-600">⚠️ Desconectado del servidor</span>;
    }

    if (status === 'finished') {
      if (winner === 'white') return <span className="text-green-600">✅ ¡Ganaste!</span>;
      if (winner === 'black') return <span className="text-red-600">❌ Bot ganó</span>;
      if (winner === 'draw') return <span className="text-gray-600">🤝 Empate</span>;
    }

    if (isPlayerTurn) {
      return <span className="text-blue-600">♟️ Tu turno</span>;
    } else {
      return <span className="text-gray-600">🤖 Bot pensando...</span>;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 text-center">
      <div className="text-xl font-bold mb-2">
        {getStatusText()}
      </div>

      {evaluation !== null && (
        <div className="text-sm text-gray-600">
          Evaluación: {evaluation > 0 ? '+' : ''}{evaluation.toFixed(2)}
        </div>
      )}

      <div className="mt-2 flex justify-center gap-2">
        <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-xs text-gray-500">
          {connected ? 'Conectado' : 'Desconectado'}
        </span>
      </div>
    </div>
  );
}
