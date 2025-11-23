import { useState, useEffect } from 'react';
import { Search, X, LogIn, LogOut, Clock, Sparkles, User } from 'lucide-react';
import { useToast } from './Toast';
import { Employee } from './EmployeeManager';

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

interface AttendanceFormProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  attendanceData: AttendanceRecord[];
  onUpdateAttendance: (records: AttendanceRecord[]) => void;
  campos?: Campo[];
}

const AttendanceForm = ({ isOpen, onClose, employees, attendanceData, onUpdateAttendance, campos = [] }: AttendanceFormProps) => {
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [showWorkTypeModal, setShowWorkTypeModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedWorkType, setSelectedWorkType] = useState<'dia' | 'kilo'>('dia');
  const [campoTrabajo, setCampoTrabajo] = useState('');
  const [laborDia, setLaborDia] = useState('');
  const [currentTime, setCurrentTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString('es-PE', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('es-PE', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      setCurrentTime(timeString);
    };

    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredEmployees = employees.filter(emp =>
    emp.activo && (
      emp.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.dni.includes(searchTerm) ||
      emp.cargo.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleEntrada = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowWorkTypeModal(true);
  };

  const handleSalida = (employee: Employee) => {
    registrarSalida(employee);
  };

  const registrarEntrada = (employee: Employee, tipoTrabajo: 'dia' | 'kilo') => {
    if (!campoTrabajo.trim() || !laborDia.trim()) {
      showToast('⚠️ Debe completar el campo de trabajo y la labor del día', 'warning');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const currentHour = parseInt(currentTime.split(':')[0]);
    const currentMinute = parseInt(currentTime.split(':')[1]);
    const totalMinutes = currentHour * 60 + currentMinute;
    const workStartMinutes = 8 * 60;

    let estado: 'presente' | 'tardanza' = 'presente';
    if (totalMinutes > workStartMinutes) {
      estado = 'tardanza';
    }

    const newRecord: AttendanceRecord = {
      id: attendanceData.length + 1,
      empleadoId: employee.id,
      nombre: `${employee.nombre} ${employee.apellidos}`,
      dni: employee.dni,
      fecha: today,
      horaEntrada: currentTime,
      estado: estado,
      firma: true,
      tipoTrabajoDia: tipoTrabajo,
      campoTrabajo: campoTrabajo,
      laborDia: laborDia
    };

    onUpdateAttendance([...attendanceData, newRecord]);

    showToast(
      `✅ Entrada registrada para ${employee.nombre} a las ${currentTime} (${estado === 'presente' ? 'A tiempo' : 'Tardanza'})`,
      estado === 'presente' ? 'success' : 'warning'
    );

    setShowWorkTypeModal(false);
    setSelectedEmployee(null);
    setCampoTrabajo('');
    setLaborDia('');
  };

  const registrarSalida = (employee: Employee) => {
    const today = new Date().toISOString().split('T')[0];
    const existingRecord = attendanceData.find(record =>
      record.empleadoId === employee.id &&
      record.fecha === today &&
      !record.horaSalida
    );

    if (existingRecord) {
      const updatedRecord = {
        ...existingRecord,
        horaSalida: currentTime
      };

      onUpdateAttendance(attendanceData.map(record =>
        record.id === existingRecord.id ? updatedRecord : record
      ));

      showToast(`✅ Salida registrada para ${employee.nombre} a las ${currentTime}`, 'success');
    } else {
      showToast(`⚠️ ${employee.nombre} no tiene entrada registrada hoy`, 'warning');
    }
  };

  const confirmWorkType = () => {
    if (selectedEmployee) {
      const tipoTrabajo = selectedEmployee.tipoTrabajo === 'ambos' ? selectedWorkType : selectedEmployee.tipoTrabajo;
      registrarEntrada(selectedEmployee, tipoTrabajo);
    }
  };

  const laboresDisponibles = [
    'Amarar rafia',
    'Llevar palos',
    'Desatar rafia',
    'Riego',
    'Fumigación',
    'Cosecha',
    'Limpieza',
    'Poda',
    'Otro'
  ];

  const handleClose = () => {
    onClose();
    setSearchTerm('');
    setSelectedWorkType('dia');
    setSelectedEmployee(null);
    setShowWorkTypeModal(false);
    setCampoTrabajo('');
    setLaborDia('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-card rounded-2xl p-6 w-full max-w-4xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg animate-pulse">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                Registro de Asistencia
              </h2>
              <p className="text-sm text-gray-600">Gestión de entradas y salidas</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-all duration-300 p-2 rounded-xl hover:bg-gray-100 hover-scale"
            aria-label="Cerrar formulario"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Search and Time */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-bold text-gray-900">
                Lista de Empleados
              </label>
              <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl shadow-lg animate-pulse">
                <Clock className="h-4 w-4" />
                <span className="font-mono font-bold">{currentTime}</span>
              </div>
            </div>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 animate-pulse" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl input-professional text-sm shadow-sm"
                placeholder="Buscar empleado por nombre, DNI o cargo..."
              />
            </div>
          </div>

          {/* Employee Table */}
          <div className="border-2 border-gray-200 rounded-xl overflow-hidden shadow-lg">
            <div className="max-h-[500px] overflow-y-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Empleado</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Cargo</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">Entrada</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">Salida</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredEmployees.map((employee, index) => {
                    const today = new Date().toISOString().split('T')[0];
                    const hasEntry = attendanceData.find(record =>
                      record.empleadoId === employee.id && record.fecha === today
                    );

                    return (
                      <tr
                        key={employee.id}
                        className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300 group"
                        style={{
                          animation: 'fadeInUp 0.5s ease-out forwards',
                          animationDelay: `${index * 0.05}s`,
                          opacity: 0
                        }}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-md group-hover:scale-110 transition-transform duration-300">
                              {employee.nombre[0]}{employee.apellidos[0]}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {employee.nombre} {employee.apellidos}
                              </div>
                              <div className="text-xs text-gray-500">
                                DNI: {employee.dni}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                            {employee.cargo}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {hasEntry?.horaEntrada ? (
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold animate-pulse ${hasEntry.estado === 'presente' ? 'bg-green-100 text-green-800 border border-green-200' :
                                hasEntry.estado === 'tardanza' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 'bg-red-100 text-red-800 border border-red-200'
                              }`}>
                              {hasEntry.horaEntrada}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Sin registro</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {hasEntry?.horaSalida ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200 animate-pulse">
                              {hasEntry.horaSalida}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Sin registro</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            {!hasEntry ? (
                              <button
                                onClick={() => handleEntrada(employee)}
                                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 flex items-center gap-1 shadow-lg hover-3d hover-shine"
                                title="Registrar entrada"
                              >
                                <LogIn className="h-3 w-3" />
                                Entrada
                              </button>
                            ) : !hasEntry.horaSalida ? (
                              <button
                                onClick={() => handleSalida(employee)}
                                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 flex items-center gap-1 shadow-lg hover-3d hover-shine"
                                title="Registrar salida"
                              >
                                <LogOut className="h-3 w-3" />
                                Salida
                              </button>
                            ) : (
                              <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                                <Sparkles className="h-3 w-3" />
                                Completo
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Close Button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 py-3 px-8 rounded-xl hover-3d hover-shine transition-all duration-300 font-semibold shadow-lg"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>

      {/* Work Type Modal */}
      {showWorkTypeModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
          <div className="glass-strong rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl max-h-[90vh] overflow-y-auto animate-scale-in-bounce">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg animate-pulse">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                Registro de Entrada
              </h3>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 mb-6 border-2 border-blue-200">
              <p className="text-sm text-gray-700 mb-1 font-medium">Empleado:</p>
              <p className="text-lg font-bold text-gray-900">
                {selectedEmployee.nombre} {selectedEmployee.apellidos}
              </p>
            </div>

            <div className="space-y-4 mb-6">
              {selectedEmployee.tipoTrabajo === 'ambos' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Tipo de Trabajo
                  </label>
                  <div className="space-y-2">
                    <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 ${selectedWorkType === 'dia'
                        ? 'border-blue-500 bg-blue-50 shadow-lg'
                        : 'border-gray-300 hover:bg-gray-50 hover:border-blue-300'
                      }`}>
                      <input
                        type="radio"
                        value="dia"
                        checked={selectedWorkType === 'dia'}
                        onChange={(e) => setSelectedWorkType(e.target.value as 'dia' | 'kilo')}
                        className="mr-3 w-5 h-5 text-blue-600"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-bold text-gray-900">Por Día</span>
                        <p className="text-xs text-gray-600 mt-1">Tarifa: S/ {selectedEmployee.tarifaDia?.toFixed(2)}</p>
                      </div>
                    </label>

                    <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 ${selectedWorkType === 'kilo'
                        ? 'border-blue-500 bg-blue-50 shadow-lg'
                        : 'border-gray-300 hover:bg-gray-50 hover:border-blue-300'
                      }`}>
                      <input
                        type="radio"
                        value="kilo"
                        checked={selectedWorkType === 'kilo'}
                        onChange={(e) => setSelectedWorkType(e.target.value as 'dia' | 'kilo')}
                        className="mr-3 w-5 h-5 text-blue-600"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-bold text-gray-900">Por Kilo</span>
                        <p className="text-xs text-gray-600 mt-1">Tarifa: S/ {selectedEmployee.tarifaKilo?.toFixed(2)}/kg</p>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Campo de Trabajo *
                </label>
                <select
                  value={campoTrabajo}
                  onChange={(e) => setCampoTrabajo(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional shadow-sm"
                  title="Seleccionar campo de trabajo"
                >
                  <option value="">Seleccionar campo...</option>
                  {campos.filter(c => c.activo).map((campo) => (
                    <option key={campo.id} value={campo.codigo}>
                      {campo.codigo} - {campo.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Labor del Día *
                </label>
                <select
                  value={laborDia}
                  onChange={(e) => setLaborDia(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional shadow-sm"
                  title="Seleccionar labor del día"
                >
                  <option value="">Seleccionar labor...</option>
                  {laboresDisponibles.map((labor) => (
                    <option key={labor} value={labor}>{labor}</option>
                  ))}
                </select>
                {laborDia === 'Otro' && (
                  <input
                    type="text"
                    placeholder="Especificar labor"
                    onChange={(e) => setLaborDia(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional shadow-sm mt-2"
                  />
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowWorkTypeModal(false);
                  setSelectedEmployee(null);
                  setCampoTrabajo('');
                  setLaborDia('');
                }}
                className="flex-1 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 px-6 py-3 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 shadow-lg"
              >
                Cancelar
              </button>
              <button
                onClick={confirmWorkType}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 shadow-lg"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceForm;