import { useChessGame } from './hooks/useChessGame';
import { ChessBoard } from './components/ChessBoard';
import { GameControls } from './components/GameControls';
import { MoveHistory } from './components/MoveHistory';
import { GameStatus } from './components/GameStatus';

function App() {
  const {
    fen,
    moves,
    status,
    winner,
    isPlayerTurn,
    evaluation,
    loading,
    error,
    connected,
    createNewGame,
    makeMove,
    getLegalMoves,
    resetGame,
  } = useChessGame();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">
            ♟️ Chess App
          </h1>
          <p className="text-gray-600">
            Juega contra un bot de 400 ELO
          </p>
        </div>

        {/* Layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna izquierda: Tablero */}
          <div className="lg:col-span-2">
            <ChessBoard
              fen={fen}
              onMove={makeMove}
              getLegalMoves={getLegalMoves}
              disabled={!isPlayerTurn || status !== 'active' || loading}
            />

            <GameControls
              onNewGame={createNewGame}
              onReset={resetGame}
              loading={loading}
              gameActive={status === 'active'}
            />
          </div>

          {/* Columna derecha: Info y Movimientos */}
          <div className="space-y-6">
            <GameStatus
              status={status}
              winner={winner}
              isPlayerTurn={isPlayerTurn}
              evaluation={evaluation}
              connected={connected}
              error={error}
            />

            <MoveHistory moves={moves} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

