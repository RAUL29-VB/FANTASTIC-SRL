import { useState, FormEvent } from 'react';
import { Briefcase, Plus, Edit, Trash2, Save, X, Sparkles } from 'lucide-react';
import { useToast } from './Toast';
import { LoadingButton } from './LoadingSpinner';

export interface Position {
  id: number;
  nombreCargo: string;
  tarifaPorDia: number;
  tarifaPorKilo: number;
  activo: boolean;
}

interface PositionManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const PositionManager = ({ isOpen, onClose }: PositionManagerProps) => {
  const { showToast } = useToast();

  const [positions, setPositions] = useState<Position[]>([
    { id: 1, nombreCargo: 'Fumigador', tarifaPorDia: 80, tarifaPorKilo: 0, activo: true },
    { id: 2, nombreCargo: 'Cosechador', tarifaPorDia: 0, tarifaPorKilo: 1.0, activo: true },
    { id: 3, nombreCargo: 'Peon', tarifaPorDia: 70, tarifaPorKilo: 0, activo: true },
  ]);

  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newPosition, setNewPosition] = useState({
    nombreCargo: '',
    tarifaPorDia: 0,
    tarifaPorKilo: 0
  });
  const [editPosition, setEditPosition] = useState({
    nombreCargo: '',
    tarifaPorDia: 0,
    tarifaPorKilo: 0
  });

  const handleAddPosition = async (e: FormEvent) => {
    e.preventDefault();

    const newPos: Position = {
      id: Math.max(...positions.map(pos => pos.id)) + 1,
      nombreCargo: newPosition.nombreCargo,
      tarifaPorDia: newPosition.tarifaPorDia,
      tarifaPorKilo: newPosition.tarifaPorKilo,
      activo: true
    };

    setPositions([...positions, newPos]);
    setNewPosition({ nombreCargo: '', tarifaPorDia: 0, tarifaPorKilo: 0 });

    showToast(`✅ Cargo ${newPosition.nombreCargo} agregado exitosamente`, 'success');
  };

  const handleEditPosition = (position: Position) => {
    setEditingPosition(position);
    setEditPosition({
      nombreCargo: position.nombreCargo,
      tarifaPorDia: position.tarifaPorDia,
      tarifaPorKilo: position.tarifaPorKilo
    });
    setShowEditModal(true);
  };

  const handleUpdatePosition = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPosition) return;

    const updatedPositions = positions.map(pos =>
      pos.id === editingPosition.id
        ? { ...pos, ...editPosition }
        : pos
    );
    setPositions(updatedPositions);
    setEditingPosition(null);
    setEditPosition({ nombreCargo: '', tarifaPorDia: 0, tarifaPorKilo: 0 });
    setShowEditModal(false);

    showToast(`✅ Cargo actualizado exitosamente`, 'success');
  };

  const handleDeletePosition = (positionId: number) => {
    const position = positions.find(pos => pos.id === positionId);
    if (!position) return;

    const updatedPositions = positions.filter(pos => pos.id !== positionId);
    setPositions(updatedPositions);

    showToast(`✅ Cargo ${position.nombreCargo} eliminado exitosamente`, 'success');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-card rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4 shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg animate-pulse">
              <Briefcase className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Gestión de Cargos</h2>
              <p className="text-sm text-gray-600">Administra los cargos y tarifas</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              setEditingPosition(null);
              setNewPosition({ nombreCargo: '', tarifaPorDia: 0, tarifaPorKilo: 0 });
            }}
            className="text-gray-400 hover:text-gray-600 transition-all duration-300 p-2 rounded-xl hover:bg-gray-100 hover-scale"
            title="Cerrar"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Add Position Form */}
        <div className="glass-card p-6 rounded-xl mb-6 border-2 border-purple-200 animate-fade-in-up">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
            <Plus className="h-5 w-5 text-green-600" />
            Agregar Nuevo Cargo
          </h3>
          <form onSubmit={handleAddPosition}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nombre del Cargo</label>
                <input
                  type="text"
                  value={newPosition.nombreCargo}
                  onChange={(e) => setNewPosition({ ...newPosition, nombreCargo: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  placeholder="Ej: Supervisor, Operario..."
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Día (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newPosition.tarifaPorDia}
                  onChange={(e) => setNewPosition({ ...newPosition, tarifaPorDia: parseFloat(e.target.value) || 0 })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Kilo (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newPosition.tarifaPorKilo}
                  onChange={(e) => setNewPosition({ ...newPosition, tarifaPorKilo: parseFloat(e.target.value) || 0 })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <LoadingButton
                type="submit"
                loading={false}
                className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg font-bold"
              >
                <Save className="h-4 w-4" />
                Agregar Cargo
              </LoadingButton>
            </div>
          </form>
        </div>

        {/* Positions List */}
        <div className="glass-card rounded-xl overflow-hidden shadow-xl animate-scale-in">
          <div className="px-6 py-4 border-b bg-gradient-to-r from-gray-50 to-purple-50">
            <h4 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              Lista de Cargos ({positions.length})
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-purple-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Nombre del Cargo</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Tarifa por Día</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Tarifa por Kilo</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position, index) => (
                  <tr
                    key={position.id}
                    className="border-b hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all duration-300"
                    style={{
                      animation: 'fadeInUp 0.5s ease-out forwards',
                      animationDelay: `${index * 0.1}s`,
                      opacity: 0
                    }}
                  >
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                          {position.nombreCargo.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900">{position.nombreCargo}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="font-mono font-semibold text-gray-900">
                        {position.tarifaPorDia > 0 ? `S/ ${position.tarifaPorDia.toFixed(2)}` : '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="font-mono font-semibold text-gray-900">
                        {position.tarifaPorKilo > 0 ? `S/ ${position.tarifaPorKilo.toFixed(2)}` : '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold animate-pulse ${position.activo
                          ? 'bg-green-100 text-green-800 border border-green-200'
                          : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                        {position.activo ? '✅ Activo' : '❌ Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditPosition(position)}
                          className="text-blue-600 hover:text-blue-800 transition-all duration-300 p-2 rounded-lg hover:bg-blue-50 hover-scale"
                          title="Editar cargo"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePosition(position.id)}
                          className="text-red-600 hover:text-red-800 transition-all duration-300 p-2 rounded-lg hover:bg-red-50 hover-scale"
                          title="Eliminar cargo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
          <div className="glass-strong rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl animate-scale-in-bounce">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                  <Edit className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Editar Cargo</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingPosition(null);
                  setEditPosition({ nombreCargo: '', tarifaPorDia: 0, tarifaPorKilo: 0 });
                }}
                className="text-gray-400 hover:text-gray-600 transition-all duration-300 p-2 rounded-xl hover:bg-gray-100 hover-scale"
                title="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePosition} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nombre del Cargo</label>
                <input
                  type="text"
                  value={editPosition.nombreCargo}
                  onChange={(e) => setEditPosition({ ...editPosition, nombreCargo: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  title="Nombre del cargo"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Día (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editPosition.tarifaPorDia}
                  onChange={(e) => setEditPosition({ ...editPosition, tarifaPorDia: parseFloat(e.target.value) || 0 })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  title="Tarifa por día"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Kilo (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editPosition.tarifaPorKilo}
                  onChange={(e) => setEditPosition({ ...editPosition, tarifaPorKilo: parseFloat(e.target.value) || 0 })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  title="Tarifa por kilo"
                  placeholder="0.00"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingPosition(null);
                    setEditPosition({ nombreCargo: '', tarifaPorDia: 0, tarifaPorKilo: 0 });
                  }}
                  className="flex-1 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 py-3 px-4 rounded-xl hover-3d hover-shine transition-all duration-300 font-bold shadow-lg"
                >
                  Cancelar
                </button>
                <LoadingButton
                  type="submit"
                  loading={false}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 px-4 rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center justify-center gap-2 font-bold shadow-lg"
                >
                  <Save className="h-4 w-4" />
                  Actualizar
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PositionManager;