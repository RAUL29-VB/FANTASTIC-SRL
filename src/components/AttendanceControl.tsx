import { useState, useEffect } from 'react';
import { Users, Clock, CheckCircle, XCircle, Settings, Briefcase, Search, Edit, Save, X, LogOut, Sparkles, TrendingUp } from 'lucide-react';
import { useToast } from './Toast';
import { LoadingButton, SkeletonCard } from './LoadingSpinner';
import PositionManager from './PositionManager';
import EmployeeManager, { Employee } from './EmployeeManager';
import AttendanceHistory from './AttendanceHistory';
import AttendanceForm from './AttendanceForm';

interface Campo {
  id: number;
  codigo: string;
  nombre: string;
  ubicacion?: string;
  area?: string;
  fechaCreacion: string;
  activo: boolean;
}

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
  tipoTrabajoDia?: 'dia' | 'kilo';
  campoTrabajo?: string;
  laborDia?: string;
}

const AttendanceControl = () => {
  const { ToastContainer } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const [campos] = useState<Campo[]>([
    { id: 1, codigo: 'HOL-A15', nombre: 'Campo Norte A15', ubicacion: 'Sector Norte', area: '2.5 ha', fechaCreacion: '2024-01-15', activo: true },
    { id: 2, codigo: 'HOL-B08', nombre: 'Campo Central B08', ubicacion: 'Sector Central', area: '3.2 ha', fechaCreacion: '2024-02-10', activo: true },
    { id: 3, codigo: 'HOL-C12', nombre: 'Campo Sur C12', ubicacion: 'Sector Sur', area: '1.8 ha', fechaCreacion: '2024-03-05', activo: true },
    { id: 4, codigo: 'HOL-D05', nombre: 'Campo Este D05', ubicacion: 'Sector Este', area: '4.1 ha', fechaCreacion: '2024-04-20', activo: false }
  ]);

  const [employees, setEmployees] = useState<Employee[]>([
    { id: 1, nombre: 'Juan Carlos', apellidos: 'Pérez González', dni: '12345678', telefono: '987654321', cargo: 'Fumigador', activo: true, tipoTrabajo: 'dia', tarifaDia: 80 },
    { id: 2, nombre: 'María Elena', apellidos: 'González López', dni: '23456789', telefono: '987654322', cargo: 'Cosechador', activo: true, tipoTrabajo: 'kilo', tarifaKilo: 1.0 },
    { id: 3, nombre: 'Roberto', apellidos: 'Silva Martín', dni: '34567890', telefono: '987654323', cargo: 'Peon', activo: true, tipoTrabajo: 'dia', tarifaDia: 70 },
    { id: 4, nombre: 'Ana Lucía', apellidos: 'Torres Vega', dni: '45678901', telefono: '987654324', cargo: 'Cosechador', activo: true, tipoTrabajo: 'kilo', tarifaKilo: 1.0 },
    { id: 5, nombre: 'Carlos Eduardo', apellidos: 'Ruiz Morales', dni: '56789012', telefono: '987654325', cargo: 'Fumigador', activo: true, tipoTrabajo: 'dia', tarifaDia: 85 },
    { id: 6, nombre: 'Patricia Isabel', apellidos: 'Mendoza Castro', dni: '67890123', telefono: '987654326', cargo: 'Peon', activo: true, tipoTrabajo: 'dia', tarifaDia: 65 },
    { id: 7, nombre: 'Miguel Ángel', apellidos: 'Flores Quispe', dni: '78901234', telefono: '987654327', cargo: 'Fumigador', activo: true, tipoTrabajo: 'dia', tarifaDia: 80 },
    { id: 8, nombre: 'Rosa María', apellidos: 'Huamán Salinas', dni: '89012345', telefono: '987654328', cargo: 'Cosechador', activo: true, tipoTrabajo: 'kilo', tarifaKilo: 1.0 },
  ]);

  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([
    { id: 1, empleadoId: 1, nombre: 'Juan Carlos Pérez González', dni: '12345678', fecha: '2025-07-25', horaEntrada: '08:00', horaSalida: '17:30', estado: 'presente', firma: true },
    { id: 2, empleadoId: 2, nombre: 'María Elena González López', dni: '23456789', fecha: '2025-07-25', horaEntrada: '08:15', estado: 'tardanza', firma: true },
    { id: 3, empleadoId: 3, nombre: 'Roberto Silva Martín', dni: '34567890', fecha: '2025-07-25', horaEntrada: '08:00', horaSalida: '17:00', estado: 'presente', firma: true },
    { id: 4, empleadoId: 4, nombre: 'Ana Lucía Torres Vega', dni: '45678901', fecha: '2025-07-25', horaEntrada: '', estado: 'ausente', firma: false },
    { id: 5, empleadoId: 5, nombre: 'Carlos Eduardo Ruiz Morales', dni: '56789012', fecha: '2025-07-25', horaEntrada: '07:45', estado: 'presente', firma: true },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [showEmployeeManager, setShowEmployeeManager] = useState(false);
  const [showHistoryView, setShowHistoryView] = useState(false);
  const [showPositionManager, setShowPositionManager] = useState(false);
  const [editingRecord, setEditingRecord] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ horaEntrada: '', horaSalida: '', estado: '' as 'presente' | 'ausente' | 'tardanza' });

  useEffect(() => {
    const loadingTimer = setTimeout(() => {
      setIsLoading(false);
    }, 50);

    return () => {
      clearTimeout(loadingTimer);
    };
  }, []);

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'presente': return 'bg-green-100 text-green-700 border border-green-200';
      case 'ausente': return 'bg-red-100 text-red-700 border border-red-200';
      case 'tardanza': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'presente': return <CheckCircle className="w-4 h-4" />;
      case 'ausente': return <XCircle className="w-4 h-4" />;
      case 'tardanza': return <Clock className="w-4 h-4" />;
      default: return null;
    }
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
    setAttendanceData(prev =>
      prev.map(r => r.id === record.id ? updatedRecord : r)
    );
    setEditingRecord(null);
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setEditForm({ horaEntrada: '', horaSalida: '', estado: 'presente' });
  };

  const markAllExit = () => {
    const currentTime = new Date().toLocaleTimeString('es-PE', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    });

    setAttendanceData(prev =>
      prev.map(record => ({
        ...record,
        horaSalida: record.horaSalida || currentTime
      }))
    );
  };

  const stats = {
    total: attendanceData.length,
    presentes: attendanceData.filter(r => r.estado === 'presente').length,
    ausentes: attendanceData.filter(r => r.estado === 'ausente').length,
    tardanzas: attendanceData.filter(r => r.estado === 'tardanza').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 p-6">
      <ToastContainer />

      {/* Header with Animated Gradient */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 rounded-2xl text-white shadow-2xl mb-6 animate-fade-in-down">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 grid-pattern"></div>
        </div>

        {/* Floating Icon */}
        <div className="absolute top-4 right-4 animate-float">
          <Users className="w-10 h-10 text-yellow-300 opacity-70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="animate-fade-in-up">
              <h1 className="text-3xl font-bold text-white text-shadow-lg flex items-center gap-3">
                <Sparkles className="w-8 h-8 animate-pulse" />
                Control de Asistencia
              </h1>
              <p className="text-blue-100 mt-1">Gestión de empleados - FANTASTIC SRL</p>
            </div>
            <div className="mt-4 md:mt-0 flex flex-wrap gap-3">
              <LoadingButton
                loading={false}
                onClick={() => setShowPositionManager(true)}
                className="glass-strong text-white px-4 py-2 rounded-xl font-semibold hover-lift hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <Briefcase className="h-4 w-4" />
                Gestionar Cargos
              </LoadingButton>
              <LoadingButton
                loading={false}
                onClick={() => setShowEmployeeManager(true)}
                className="glass-strong text-white px-4 py-2 rounded-xl font-semibold hover-lift hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <Settings className="h-4 w-4" />
                Gestionar Empleados
              </LoadingButton>
              <LoadingButton
                loading={false}
                onClick={() => setShowHistoryView(true)}
                className="glass-strong text-white px-4 py-2 rounded-xl font-semibold hover-lift hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <Search className="h-4 w-4" />
                Ver Historial
              </LoadingButton>
              <LoadingButton
                loading={false}
                onClick={() => setShowForm(true)}
                className="bg-white text-blue-600 px-5 py-2 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 shadow-lg"
              >
                + Registrar Asistencia
              </LoadingButton>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards with Staggered Animation */}
      <div className="max-w-7xl mx-auto mb-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Empleados', value: employees.filter(e => e.activo).length, icon: Users, gradient: 'from-blue-500 to-cyan-500', color: 'text-blue-600' },
              { label: 'Presentes Hoy', value: stats.presentes, icon: CheckCircle, gradient: 'from-green-500 to-emerald-500', color: 'text-green-600' },
              { label: 'Tardanzas', value: stats.tardanzas, icon: Clock, gradient: 'from-yellow-500 to-orange-500', color: 'text-yellow-600' },
              { label: 'Ausentes', value: stats.ausentes, icon: XCircle, gradient: 'from-red-500 to-pink-500', color: 'text-red-600' },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="stagger-item glass-card p-6 rounded-xl shadow-lg hover-lift hover-shine cursor-pointer group"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 bg-gradient-to-br ${stat.gradient} rounded-lg shadow-md group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6 text-white animate-pulse" />
                    </div>
                    <TrendingUp className={`w-5 h-5 ${stat.color} opacity-50 group-hover:opacity-100 transition-opacity`} />
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium">{stat.label}</h3>
                  <p className="text-3xl font-bold text-gray-900 mt-1 group-hover:scale-105 transition-transform duration-300">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attendance Table */}
      <div className="max-w-7xl mx-auto">
        {isLoading ? (
          <div className="glass-card rounded-xl p-8 shadow-lg">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded w-4/6"></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-xl shadow-xl overflow-hidden animate-scale-in">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-blue-600 animate-pulse" />
                  Registro de Asistencia - {new Date().toLocaleDateString('es-PE')}
                </h2>
                <button
                  onClick={markAllExit}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center gap-2 text-sm font-semibold shadow-lg"
                >
                  <LogOut className="h-4 w-4" />
                  Marcar Salida a Todos
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Empleado</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Campo</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Labor</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Entrada</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Salida</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Horas</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {attendanceData.map((record, index) => (
                    <tr
                      key={record.id}
                      className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300 group"
                      style={{
                        animation: 'fadeInUp 0.5s ease-out forwards',
                        animationDelay: `${index * 0.05}s`,
                        opacity: 0
                      }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-md group-hover:scale-110 transition-transform duration-300">
                              {record.nombre.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{record.nombre}</div>
                            <div className="text-sm text-gray-500">DNI: {record.dni}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.campoTrabajo || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.laborDia || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {editingRecord === record.id ? (
                          <input
                            type="time"
                            value={editForm.horaEntrada}
                            onChange={(e) => setEditForm({ ...editForm, horaEntrada: e.target.value })}
                            className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm input-professional"
                            aria-label="Hora de entrada"
                          />
                        ) : (
                          <span className="font-medium">{record.horaEntrada || '-'}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {editingRecord === record.id ? (
                          <input
                            type="time"
                            value={editForm.horaSalida}
                            onChange={(e) => setEditForm({ ...editForm, horaSalida: e.target.value })}
                            className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm input-professional"
                            aria-label="Hora de salida"
                          />
                        ) : (
                          <span className="font-medium">{record.horaSalida || '-'}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingRecord === record.id ? (
                          <select
                            value={editForm.estado}
                            onChange={(e) => setEditForm({ ...editForm, estado: e.target.value as 'presente' | 'ausente' | 'tardanza' })}
                            className="px-2 py-1 border border-gray-300 rounded-lg text-sm input-professional"
                            aria-label="Estado de asistencia"
                          >
                            <option value="presente">Presente</option>
                            <option value="tardanza">Tardanza</option>
                            <option value="ausente">Ausente</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(record.estado)} animate-pulse`}>
                            {getStatusIcon(record.estado)}
                            <span className="ml-1 capitalize">{record.estado}</span>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {record.horaEntrada && record.horaSalida ?
                          `${Math.abs(new Date(`2000-01-01 ${record.horaSalida}`).getTime() - new Date(`2000-01-01 ${record.horaEntrada}`).getTime()) / (1000 * 60 * 60)}h` :
                          '-'
                        }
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
          </div>
        )}
      </div>

      {/* Modals */}
      <AttendanceForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        employees={employees}
        attendanceData={attendanceData}
        onUpdateAttendance={setAttendanceData}
        campos={campos}
      />

      <EmployeeManager
        isOpen={showEmployeeManager}
        onClose={() => setShowEmployeeManager(false)}
        employees={employees}
        onUpdateEmployees={setEmployees}
      />

      <AttendanceHistory
        isOpen={showHistoryView}
        onClose={() => setShowHistoryView(false)}
        attendanceData={attendanceData}
        onUpdateAttendance={(updatedRecord) => {
          setAttendanceData(prev =>
            prev.map(record =>
              record.id === updatedRecord.id ? updatedRecord : record
            )
          );
        }}
      />

      <PositionManager
        isOpen={showPositionManager}
        onClose={() => setShowPositionManager(false)}
      />
    </div>
  );
};

export default AttendanceControl;