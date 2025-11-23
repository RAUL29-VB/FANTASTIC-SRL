import { useState } from 'react';
import { X, Edit, Save, History, Filter, Download, Calendar, TrendingUp } from 'lucide-react';

interface AttendanceRecord {
  id: number;
  empleadoId: number;
  nombre: string;
  dni: string;
  fecha: string;
  horaEntrada: string;
  horaSalida?: string;
  estado: 'presente' | 'ausente' | 'tardanza';
  firma: boolean;
}

interface AttendanceHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  attendanceData: AttendanceRecord[];
  onUpdateAttendance: (updatedRecord: AttendanceRecord) => void;
}

const AttendanceHistory = ({ isOpen, onClose, attendanceData, onUpdateAttendance }: AttendanceHistoryProps) => {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingRecord, setEditingRecord] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ horaEntrada: '', horaSalida: '', estado: '' as 'presente' | 'ausente' | 'tardanza' });

  const getFilteredAttendance = () => {
    let filtered = attendanceData;

    if (dateFrom) {
      filtered = filtered.filter(record => record.fecha >= dateFrom);
    }
    if (dateTo) {
      filtered = filtered.filter(record => record.fecha <= dateTo);
    }
    if (employeeFilter) {
      filtered = filtered.filter(record =>
        record.nombre.toLowerCase().includes(employeeFilter.toLowerCase())
      );
    }
    if (statusFilter) {
      filtered = filtered.filter(record => record.estado === statusFilter);
    }

    return filtered.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  };

  const clearFilters = () => {
    setDateFrom('');
    setDateTo('');
    setEmployeeFilter('');
    setStatusFilter('');
  };

  const exportToCSV = () => {
    const filteredData = getFilteredAttendance();
    console.log(`📊 Exportando ${filteredData.length} registros a CSV...`);
  };

  const handleEditRecord = (record: AttendanceRecord) => {
    setEditingRecord(record.id);
    setEditForm({
      horaEntrada: record.horaEntrada,
      horaSalida: record.horaSalida || '',
      estado: record.estado
    });
  };

  const handleSaveEdit = (record: AttendanceRecord) => {
    const updatedRecord = {
      ...record,
      horaEntrada: editForm.horaEntrada,
      horaSalida: editForm.horaSalida || undefined,
      estado: editForm.estado
    };
    onUpdateAttendance(updatedRecord);
    setEditingRecord(null);
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setEditForm({ horaEntrada: '', horaSalida: '', estado: 'presente' });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="glass-card rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 text-white p-6">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 grid-pattern"></div>
          </div>
          <div className="relative z-10 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm animate-pulse">
                <History className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Historial de Asistencias</h2>
                <p className="text-blue-100">Consulta y filtra registros históricos</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-all duration-300 p-2 hover:bg-white/10 rounded-xl hover-scale"
              title="Cerrar historial"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Filters */}
          <div className="glass-card rounded-xl p-6 mb-6 animate-fade-in-up">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-bold text-gray-800">Filtros de Búsqueda</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Fecha Desde
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl input-professional"
                  title="Seleccionar fecha desde"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Fecha Hasta
                </label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl input-professional"
                  title="Seleccionar fecha hasta"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Empleado</label>
                <input
                  type="text"
                  value={employeeFilter}
                  onChange={(e) => setEmployeeFilter(e.target.value)}
                  placeholder="Buscar por nombre..."
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl input-professional"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Estado</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl input-professional"
                  title="Filtrar por estado"
                >
                  <option value="">Todos los estados</option>
                  <option value="presente">Presente</option>
                  <option value="ausente">Ausente</option>
                  <option value="tardanza">Tardanza</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-4">
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg font-semibold"
              >
                <X className="h-4 w-4" />
                Limpiar Filtros
              </button>
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg font-semibold"
              >
                <Download className="h-4 w-4" />
                Exportar CSV
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Registros', value: getFilteredAttendance().length, gradient: 'from-blue-500 to-cyan-500', icon: TrendingUp },
              { label: 'Presentes', value: getFilteredAttendance().filter(r => r.estado === 'presente').length, gradient: 'from-green-500 to-emerald-500', icon: TrendingUp },
              { label: 'Tardanzas', value: getFilteredAttendance().filter(r => r.estado === 'tardanza').length, gradient: 'from-yellow-500 to-orange-500', icon: TrendingUp },
              { label: 'Ausentes', value: getFilteredAttendance().filter(r => r.estado === 'ausente').length, gradient: 'from-red-500 to-pink-500', icon: TrendingUp },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="glass-card p-4 rounded-xl text-center hover-lift transition-all duration-300 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`inline-flex p-2 bg-gradient-to-br ${stat.gradient} rounded-lg mb-2`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-600 font-medium">{stat.label}</div>
                </div>
              );
            })}
          </div>

          {/* Table */}
          <div className="glass-card rounded-xl shadow-xl overflow-hidden animate-scale-in">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Empleado</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Hora Entrada</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Hora Salida</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {getFilteredAttendance().map((record, index) => (
                    <tr
                      key={record.id}
                      className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300"
                      style={{
                        animation: 'fadeInUp 0.5s ease-out forwards',
                        animationDelay: `${index * 0.05}s`,
                        opacity: 0
                      }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {new Date(record.fecha).toLocaleDateString('es-PE', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{record.nombre}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {editingRecord === record.id ? (
                          <input
                            type="time"
                            value={editForm.horaEntrada}
                            onChange={(e) => setEditForm({ ...editForm, horaEntrada: e.target.value })}
                            className="w-24 px-2 py-1 border-2 border-gray-200 rounded-lg text-sm input-professional"
                            title="Editar hora de entrada"
                          />
                        ) : (
                          <span className="font-medium">{record.horaEntrada || '--:--'}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {editingRecord === record.id ? (
                          <input
                            type="time"
                            value={editForm.horaSalida}
                            onChange={(e) => setEditForm({ ...editForm, horaSalida: e.target.value })}
                            className="w-24 px-2 py-1 border-2 border-gray-200 rounded-lg text-sm input-professional"
                            title="Editar hora de salida"
                          />
                        ) : (
                          <span className="font-medium">{record.horaSalida || '--:--'}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingRecord === record.id ? (
                          <select
                            value={editForm.estado}
                            onChange={(e) => setEditForm({ ...editForm, estado: e.target.value as 'presente' | 'ausente' | 'tardanza' })}
                            className="px-2 py-1 border-2 border-gray-200 rounded-lg text-sm input-professional"
                            title="Editar estado de asistencia"
                          >
                            <option value="presente">Presente</option>
                            <option value="tardanza">Tardanza</option>
                            <option value="ausente">Ausente</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold animate-pulse ${record.estado === 'presente'
                              ? 'bg-green-100 text-green-800 border border-green-200'
                              : record.estado === 'tardanza'
                                ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                : 'bg-red-100 text-red-800 border border-red-200'
                            }`}>
                            {record.estado === 'presente' ? '✅ Presente' :
                              record.estado === 'tardanza' ? '🟡 Tardanza' : '❌ Ausente'}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {editingRecord === record.id ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSaveEdit(record)}
                              className="text-green-600 hover:text-green-800 transition-all duration-300 p-2 rounded-lg hover:bg-green-50 hover-scale"
                              title="Guardar cambios"
                            >
                              <Save className="h-4 w-4" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="text-gray-600 hover:text-gray-800 transition-all duration-300 p-2 rounded-lg hover:bg-gray-50 hover-scale"
                              title="Cancelar edición"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEditRecord(record)}
                            className="text-blue-600 hover:text-blue-800 transition-all duration-300 p-2 rounded-lg hover:bg-blue-50 hover-scale"
                            title="Editar asistencia"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {getFilteredAttendance().length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4 animate-bounce">📋</div>
                <p className="text-gray-500 font-medium">No se encontraron registros con los filtros aplicados</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceHistory;