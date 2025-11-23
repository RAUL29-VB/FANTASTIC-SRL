import React, { useState } from 'react';
import { Box, TrendingUp, TrendingDown, BarChart3, Calendar, Plus, Edit2, Trash2 } from 'lucide-react';

interface BoxMovement {
  id: number;
  numeroComprobante: string;
  fecha: string;
  cantidadIngreso: number;
  cantidadSalida: number;
  concepto: string;
}

const BoxControl = () => {
  const [boxData, setBoxData] = useState<BoxMovement[]>([
    {
      id: 1,
      numeroComprobante: 'ING-001234',
      fecha: '2025-07-24',
      cantidadIngreso: 500,
      cantidadSalida: 0,
      concepto: 'Compra nuevas jabas para cosecha holantao'
    },
    {
      id: 2,
      numeroComprobante: 'SAL-001890',
      fecha: '2025-07-24',
      cantidadIngreso: 0,
      cantidadSalida: 120,
      concepto: 'Envío Campo HOL-A15 - Holantao Premium'
    },
    {
      id: 3,
      numeroComprobante: 'SAL-001891',
      fecha: '2025-07-23',
      cantidadIngreso: 0,
      cantidadSalida: 180,
      concepto: 'Envío Campo HOL-B08 - Holantao Export'
    },
    {
      id: 4,
      numeroComprobante: 'ING-001235',
      fecha: '2025-07-22',
      cantidadIngreso: 300,
      cantidadSalida: 0,
      concepto: 'Devolución jabas limpias de exportación'
    },
    {
      id: 5,
      numeroComprobante: 'SAL-001892',
      fecha: '2025-07-21',
      cantidadIngreso: 0,
      cantidadSalida: 95,
      concepto: 'Envío Campo HOL-C12 - Holantao Standard'
    }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingMovement, setEditingMovement] = useState<BoxMovement | null>(null);
  const getPeruDate = () => {
    const now = new Date();
    const peruOffset = -5 * 60; // Perú es UTC-5
    const peruTime = new Date(now.getTime() + (now.getTimezoneOffset() + peruOffset) * 60000);
    const year = peruTime.getFullYear();
    const month = String(peruTime.getMonth() + 1).padStart(2, '0');
    const day = String(peruTime.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [newMovement, setNewMovement] = useState({
    numeroComprobante: '',
    fecha: getPeruDate(),
    cantidadIngreso: '',
    concepto: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMovement) {
      setBoxData(boxData.map(m => m.id === editingMovement.id ? {
        ...m,
        numeroComprobante: newMovement.numeroComprobante,
        fecha: newMovement.fecha,
        cantidadIngreso: parseInt(newMovement.cantidadIngreso) || 0,
        concepto: newMovement.concepto
      } : m));
      setEditingMovement(null);
    } else {
      const newRecord: BoxMovement = {
        id: Date.now(),
        numeroComprobante: newMovement.numeroComprobante,
        fecha: newMovement.fecha,
        cantidadIngreso: parseInt(newMovement.cantidadIngreso) || 0,
        cantidadSalida: 0,
        concepto: newMovement.concepto
      };
      setBoxData([...boxData, newRecord]);
    }
    setNewMovement({
      numeroComprobante: '',
      fecha: getPeruDate(),
      cantidadIngreso: '',
      concepto: ''
    });
    setShowForm(false);
  };

  const handleEdit = (movement: BoxMovement) => {
    setNewMovement({
      numeroComprobante: movement.numeroComprobante,
      fecha: movement.fecha,
      cantidadIngreso: movement.cantidadIngreso.toString(),
      concepto: movement.concepto
    });
    setEditingMovement(movement);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('¿Estás seguro de eliminar este movimiento?')) {
      setBoxData(boxData.filter(m => m.id !== id));
    }
  };

  const currentStock = boxData.reduce((total, movement) => {
    return total + movement.cantidadIngreso - movement.cantidadSalida;
  }, 0);

  const stats = {
    stockActual: currentStock,
    totalIngresos: boxData.reduce((sum, r) => sum + r.cantidadIngreso, 0),
    totalSalidas: boxData.reduce((sum, r) => sum + r.cantidadSalida, 0),
    movimientosHoy: boxData.filter(r => r.fecha === '2025-07-24').length
  };

  const getMovementIcon = (cantidadIngreso: number) => cantidadIngreso > 0 ? TrendingUp : TrendingDown;
  const getMovementColor = (cantidadIngreso: number) => cantidadIngreso > 0 ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Box className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">Control de Jabas</h1>
              <p className="text-blue-100">Movimientos de jabas para holantao - FANTASTIC SRL</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors duration-200 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nuevo Movimiento</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Stock Actual</p>
              <p className="text-3xl font-bold text-blue-600">{stats.stockActual}</p>
            </div>
            <Box className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Ingresos</p>
              <p className="text-3xl font-bold text-green-600">{stats.totalIngresos}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Salidas</p>
              <p className="text-3xl font-bold text-red-600">{stats.totalSalidas}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Movimientos Hoy</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.movimientosHoy}</p>
            </div>
            <BarChart3 className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Movements List */}
      <div className="space-y-6">
        {boxData.map((movement) => {
          const MovementIcon = getMovementIcon(movement.cantidadIngreso);
          const isIngreso = movement.cantidadIngreso > 0;
          
          return (
            <div key={movement.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-lg ${isIngreso ? 'bg-green-500' : 'bg-red-500'}`}>
                      <MovementIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{movement.concepto}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{movement.fecha}</span>
                        </span>
                        <span>N° Comprobante: {movement.numeroComprobante}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getMovementColor(movement.cantidadIngreso)}`}>
                    {isIngreso ? 'INGRESO' : 'SALIDA'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">N° Comprobante</p>
                    <p className="text-lg font-semibold text-gray-900">{movement.numeroComprobante}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Cantidad Ingreso</p>
                    <p className="text-lg font-semibold text-green-600">{movement.cantidadIngreso}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Cantidad Salida</p>
                    <p className="text-lg font-semibold text-red-600">{movement.cantidadSalida}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Cantidad Neta</p>
                    <p className={`text-lg font-semibold ${isIngreso ? 'text-green-600' : 'text-red-600'}`}>
                      {isIngreso ? `+${movement.cantidadIngreso}` : `-${movement.cantidadSalida}`}
                    </p>
                  </div>
                </div>
                {movement.cantidadIngreso > 0 && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEdit(movement)}
                      className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(movement.id)}
                      className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4">
            <h3 className="text-xl font-bold mb-4">{editingMovement ? 'Editar Movimiento' : 'Nuevo Movimiento de Jabas'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">N° Comprobante</label>
                  <input
                    type="text"
                    required
                    value={newMovement.numeroComprobante}
                    onChange={(e) => setNewMovement({...newMovement, numeroComprobante: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="ING-001236 o SAL-001893"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={newMovement.fecha}
                    onChange={(e) => setNewMovement({...newMovement, fecha: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    aria-label="Fecha del movimiento"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad Ingreso</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={newMovement.cantidadIngreso}
                  onChange={(e) => setNewMovement({...newMovement, cantidadIngreso: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: 500"
                />
                <p className="text-xs text-gray-500 mt-1">💡 Las salidas se registran automáticamente al enviar materia prima</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Concepto</label>
                <textarea
                  required
                  value={newMovement.concepto}
                  onChange={(e) => setNewMovement({...newMovement, concepto: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Ej: Envío Campo HOL-A15 - Holantao Premium"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  {editingMovement ? 'Actualizar' : 'Registrar Movimiento'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingMovement(null);
                    setNewMovement({
                      numeroComprobante: '',
                      fecha: getPeruDate(),
                      cantidadIngreso: '',
                      concepto: ''
                    });
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors duration-200"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoxControl;
