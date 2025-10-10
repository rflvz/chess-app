interface GameControlsProps {
  onNewGame: () => void;
  onReset: () => void;
  loading: boolean;
  gameActive: boolean;
}

export function GameControls({ onNewGame, onReset, loading, gameActive }: GameControlsProps) {
  return (
    <div className="flex gap-4 justify-center mt-6">
      <button
        onClick={onNewGame}
        disabled={loading}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold
                 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed
                 transition-colors duration-200 shadow-md"
      >
        {loading ? 'Creando...' : gameActive ? 'Nueva Partida' : 'Iniciar Partida'}
      </button>

      {gameActive && (
        <button
          onClick={onReset}
          disabled={loading}
          className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold
                   hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed
                   transition-colors duration-200 shadow-md"
        >
          Reiniciar
        </button>
      )}
    </div>
  );
}
