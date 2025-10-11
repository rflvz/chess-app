import { useState } from 'react';

interface ELOSelectorProps {
  onSelectELO: (elo: number) => void;
  onCancel: () => void;
  loading?: boolean;
}

interface ELOOption {
  value: number;
  label: string;
  description: string;
  icon: string;
}

const ELO_OPTIONS: ELOOption[] = [
  { value: 400, label: 'Principiante', description: 'Nivel básico - Comete muchos errores (~1s)', icon: '🌱' },
  { value: 600, label: 'Intermedio Bajo', description: 'Estrategia simple - Algunos errores (~1s)', icon: '📚' },
  { value: 800, label: 'Intermedio', description: 'Juega decente - Busca 3 movimientos (~2s)', icon: '♟️' },
  { value: 1000, label: 'Intermedio Alto', description: 'Desafiante - Comete pocos errores (~3s)', icon: '⚔️' },
  { value: 1200, label: 'Avanzado', description: 'Juega fuerte - Muy preciso (~3s)', icon: '🎯' },
  { value: 1400, label: 'Experto', description: 'Nivel experto - Busca 4 movimientos (~6s)', icon: '👑' },
  { value: 1600, label: 'Maestro', description: 'Nivel maestro - Casi perfecto (~8s)', icon: '🏆' },
];

export function ELOSelector({ onSelectELO, onCancel, loading }: ELOSelectorProps) {
  const [selectedELO, setSelectedELO] = useState<number>(400);

  const handleSelect = (elo: number) => {
    setSelectedELO(elo);
  };

  const handleConfirm = () => {
    onSelectELO(selectedELO);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Selecciona Dificultad
        </h2>
        <p className="text-gray-600 mb-4">
          Elige el nivel de dificultad del bot. Los niveles más altos tardan más en responder.
        </p>

        <div className="space-y-2 mb-6 overflow-y-auto flex-1">
          {ELO_OPTIONS.map((option) => (
            <div
              key={option.value}
              onClick={() => !loading && handleSelect(option.value)}
              className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                selectedELO === option.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-2xl flex-shrink-0">{option.icon}</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">
                    {option.label} (~{option.value} ELO)
                  </div>
                  <div className="text-sm text-gray-600">
                    {option.description}
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${
                  selectedELO === option.value
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300'
                }`}>
                  {selectedELO === option.value && (
                    <div className="w-full h-full rounded-full bg-white scale-50" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg
                     hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg
                     hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors font-semibold"
          >
            {loading ? 'Creando Partida...' : 'Iniciar Partida'}
          </button>
        </div>
      </div>
    </div>
  );
}
