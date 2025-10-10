interface MoveHistoryProps {
  moves: string[];
}

export function MoveHistory({ moves }: MoveHistoryProps) {
  // Agrupar movimientos en pares (blancas, negras)
  const movePairs: [string, string?][] = [];
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push([moves[i], moves[i + 1]]);
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 max-h-96 overflow-y-auto">
      <h3 className="text-lg font-bold mb-3 text-gray-800">Historial de Movimientos</h3>

      {moves.length === 0 ? (
        <p className="text-gray-500 text-sm">No hay movimientos aún</p>
      ) : (
        <div className="space-y-1">
          {movePairs.map(([white, black], index) => (
            <div key={index} className="flex gap-4 text-sm font-mono">
              <span className="text-gray-500 w-8">{index + 1}.</span>
              <span className="text-gray-800 w-16">{white}</span>
              {black && <span className="text-gray-600 w-16">{black}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
