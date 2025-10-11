import { useState } from 'react';

interface ELOSelectorProps {
  onSelectELO: (elo: number) => void;
  onCancel: () => void;
  loading?: boolean;
}

const ELO_OPTIONS = [
  { value: 400, label: 'Principiante', description: 'Nivel básico - Movimientos simples' },
  { value: 600, label: 'Intermedio', description: 'Nivel medio - Estrategia básica' },
  { value: 800, label: 'Avanzado', description: 'Nivel alto - Estrategia compleja' },
  { value: 1000, label: 'Experto', description: 'Nivel experto - Muy desafiante' },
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Selecciona Dificultad
        </h2>
        <p className="text-gray-600 mb-6">
          Elige el nivel de dificultad del bot antes de comenzar la partida.
        </p>

        <div className="space-y-3 mb-8">
          {ELO_OPTIONS.map((option) => (
            <div
              key={option.value}
              onClick={() => !loading && handleSelect(option.value)}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedELO === option.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-800">
                    {option.label} (~{option.value} ELO)
                  </div>
                  <div className="text-sm text-gray-600">
                    {option.description}
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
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
