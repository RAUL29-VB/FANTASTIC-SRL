import { useState, FormEvent } from 'react';
import { UserPlus, Edit, Trash2, Save, X, AlertTriangle, Search, Users } from 'lucide-react';
import { useToast } from './Toast';
import { LoadingButton } from './LoadingSpinner';

export interface Employee {
  id: number;
  nombre: string;
  apellidos: string;
  dni: string;
  cargo: string;
  telefono: string;
  activo: boolean;
  tipoTrabajo: 'dia' | 'kilo' | 'ambos';
  tarifaDia?: number;
  tarifaKilo?: number;
}

interface EmployeeManagerProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  onUpdateEmployees: (employees: Employee[]) => void;
}

const EmployeeManager = ({ isOpen, onClose, employees, onUpdateEmployees }: EmployeeManagerProps) => {
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    nombre: '',
    apellidos: '',
    dni: '',
    cargo: '',
    telefono: '',
    tipoTrabajo: 'dia' as 'dia' | 'kilo' | 'ambos',
    tarifaDia: 0,
    tarifaKilo: 0
  });

  const handleAddEmployee = async (e: FormEvent) => {
    e.preventDefault();

    const newEmp: Employee = {
      id: Math.max(...employees.map(emp => emp.id)) + 1,
      nombre: newEmployee.nombre,
      apellidos: newEmployee.apellidos,
      dni: newEmployee.dni,
      cargo: newEmployee.cargo,
      telefono: newEmployee.telefono,
      activo: true,
      tipoTrabajo: newEmployee.tipoTrabajo,
      tarifaDia: newEmployee.tarifaDia,
      tarifaKilo: newEmployee.tarifaKilo
    };
    onUpdateEmployees([...employees, newEmp]);
    setNewEmployee({ nombre: '', apellidos: '', dni: '', cargo: '', telefono: '', tipoTrabajo: 'dia', tarifaDia: 0, tarifaKilo: 0 });

    showToast(`✅ Empleado ${newEmployee.nombre} ${newEmployee.apellidos} agregado exitosamente`, 'success');
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setNewEmployee({
      nombre: employee.nombre,
      apellidos: employee.apellidos,
      dni: employee.dni,
      cargo: employee.cargo,
      telefono: employee.telefono,
      tipoTrabajo: employee.tipoTrabajo,
      tarifaDia: employee.tarifaDia || 0,
      tarifaKilo: employee.tarifaKilo || 0
    });
    setShowEditModal(true);
  };

  const handleUpdateEmployee = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;

    const updatedEmployees = employees.map(emp =>
      emp.id === editingEmployee.id
        ? { ...emp, ...newEmployee }
        : emp
    );
    onUpdateEmployees(updatedEmployees);
    setEditingEmployee(null);
    setShowEditModal(false);
    setNewEmployee({ nombre: '', apellidos: '', dni: '', cargo: '', telefono: '', tipoTrabajo: 'dia', tarifaDia: 0, tarifaKilo: 0 });

    showToast(`✅ Empleado actualizado exitosamente`, 'success');
  };

  const handleToggleEmployeeStatus = (employeeId: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (!employee) return;

    const updatedEmployees = employees.map(emp =>
      emp.id === employeeId
        ? { ...emp, activo: !emp.activo }
        : emp
    );
    onUpdateEmployees(updatedEmployees);

    showToast(`✅ Empleado ${employee.activo ? 'desactivado' : 'activado'} exitosamente`, 'success');
  };

  const handleDeleteEmployee = () => {
    if (!employeeToDelete) return;

    const updatedEmployees = employees.filter(emp => emp.id !== employeeToDelete.id);
    onUpdateEmployees(updatedEmployees);

    showToast(`✅ Empleado ${employeeToDelete.nombre} ${employeeToDelete.apellidos} eliminado exitosamente`, 'success');
    setShowDeleteModal(false);
    setEmployeeToDelete(null);
  };

  const openDeleteModal = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setShowDeleteModal(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-card rounded-2xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto mx-4 shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg animate-pulse">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Gestión de Empleados</h2>
              <p className="text-sm text-gray-600">Administra tu equipo de trabajo</p>
            </div>
          </div>
          <button
            onClick={() => {
              onClose();
              setEditingEmployee(null);
              setNewEmployee({ nombre: '', apellidos: '', dni: '', cargo: '', telefono: '', tipoTrabajo: 'dia', tarifaDia: 0, tarifaKilo: 0 });
            }}
            className="text-gray-400 hover:text-gray-600 transition-all duration-300 p-2 rounded-xl hover:bg-gray-100 hover-scale"
            aria-label="Cerrar gestión de empleados"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Add Employee Form */}
        <div className="glass-card p-6 rounded-xl mb-6 border-2 border-blue-200 animate-fade-in-up">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
            <UserPlus className="h-5 w-5 text-green-600" />
            Agregar Nuevo Empleado
          </h3>
          <form onSubmit={handleAddEmployee}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nombre</label>
                <input
                  type="text"
                  value={newEmployee.nombre}
                  onChange={(e) => setNewEmployee({ ...newEmployee, nombre: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  aria-label="Nombre del empleado"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Apellidos</label>
                <input
                  type="text"
                  value={newEmployee.apellidos}
                  onChange={(e) => setNewEmployee({ ...newEmployee, apellidos: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  aria-label="Apellidos del empleado"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">DNI</label>
                <input
                  type="text"
                  value={newEmployee.dni}
                  onChange={(e) => setNewEmployee({ ...newEmployee, dni: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  aria-label="DNI del empleado"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Teléfono</label>
                <input
                  type="text"
                  value={newEmployee.telefono}
                  onChange={(e) => setNewEmployee({ ...newEmployee, telefono: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  aria-label="Teléfono del empleado"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Cargo</label>
                <select
                  value={newEmployee.cargo}
                  onChange={(e) => setNewEmployee({ ...newEmployee, cargo: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  aria-label="Cargo del empleado"
                >
                  <option value="">Seleccionar cargo</option>
                  <option value="Fumigador">Fumigador</option>
                  <option value="Cosechador">Cosechador</option>
                  <option value="Peon">Peon</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Tipo de Trabajo</label>
                <select
                  value={newEmployee.tipoTrabajo}
                  onChange={(e) => setNewEmployee({ ...newEmployee, tipoTrabajo: e.target.value as 'dia' | 'kilo' | 'ambos' })}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                  required
                  aria-label="Tipo de trabajo del empleado"
                >
                  <option value="dia">Por Día</option>
                  <option value="kilo">Por Kilo</option>
                  <option value="ambos">Ambos</option>
                </select>
              </div>
              {(newEmployee.tipoTrabajo === 'dia' || newEmployee.tipoTrabajo === 'ambos') && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Día (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newEmployee.tarifaDia}
                    onChange={(e) => setNewEmployee({ ...newEmployee, tarifaDia: parseFloat(e.target.value) || 0 })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    placeholder="0.00"
                  />
                </div>
              )}
              {(newEmployee.tipoTrabajo === 'kilo' || newEmployee.tipoTrabajo === 'ambos') && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Kilo (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newEmployee.tarifaKilo}
                    onChange={(e) => setNewEmployee({ ...newEmployee, tarifaKilo: parseFloat(e.target.value) || 0 })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    placeholder="0.00"
                  />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <LoadingButton
                type="submit"
                loading={false}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center gap-2 shadow-lg font-bold"
              >
                <Save className="h-4 w-4" />
                Agregar Empleado
              </LoadingButton>
            </div>
          </form>
        </div>

        {/* Employee List */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <h4 className="text-lg font-bold text-gray-800">Lista de Empleados ({employees.length})</h4>

            <div className="relative w-full sm:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 animate-pulse" />
              </div>
              <input
                type="text"
                placeholder="Buscar por nombre, DNI o cargo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-xl input-professional shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees
              .filter(employee => {
                const search = searchTerm.toLowerCase();
                return (
                  employee.nombre.toLowerCase().includes(search) ||
                  employee.apellidos.toLowerCase().includes(search) ||
                  employee.dni.toLowerCase().includes(search) ||
                  employee.cargo.toLowerCase().includes(search)
                );
              })
              .map((employee, index) => (
                <div
                  key={employee.id}
                  className={`glass-card rounded-xl border-2 shadow-lg hover-lift transition-all duration-300 overflow-hidden ${employee.activo ? 'border-green-200' : 'border-red-200'
                    }`}
                  style={{
                    animation: 'fadeInUp 0.5s ease-out forwards',
                    animationDelay: `${index * 0.05}s`,
                    opacity: 0
                  }}
                >
                  <div className={`px-6 py-4 ${employee.activo ? 'bg-gradient-to-r from-green-50 to-blue-50' : 'bg-gradient-to-r from-red-50 to-gray-50'
                    }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
                          {employee.nombre[0]}{employee.apellidos[0]}
                        </div>
                        <div>
                          <h5 className="font-bold text-gray-900 text-base">{employee.nombre} {employee.apellidos}</h5>
                          <p className="text-sm text-gray-600 font-mono">{employee.dni}</p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end">
                        <button
                          onClick={() => handleToggleEmployeeStatus(employee.id)}
                          className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-lg ${employee.activo
                              ? 'bg-green-500 focus:ring-green-500'
                              : 'bg-red-500 focus:ring-red-500'
                            }`}
                          title={employee.activo ? 'Desactivar empleado' : 'Activar empleado'}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-300 ${employee.activo ? 'translate-x-7' : 'translate-x-1'
                              }`}
                          />
                        </button>
                        <span className={`mt-1 text-xs font-bold ${employee.activo ? 'text-green-700' : 'text-red-700'
                          }`}>
                          {employee.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Teléfono:</span>
                        <span className="text-sm font-medium text-gray-900">{employee.telefono}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Cargo:</span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                          {employee.cargo}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Tipo Trabajo:</span>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${employee.tipoTrabajo === 'dia' ? 'bg-green-100 text-green-800 border-green-200' :
                            employee.tipoTrabajo === 'kilo' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                              'bg-purple-100 text-purple-800 border-purple-200'
                          }`}>
                          {employee.tipoTrabajo === 'dia' ? 'Por Día' :
                            employee.tipoTrabajo === 'kilo' ? 'Por Kilo' : 'Ambos'}
                        </span>
                      </div>
                    </div>

                    {((employee.tarifaDia && employee.tarifaDia > 0) || (employee.tarifaKilo && employee.tarifaKilo > 0)) && (
                      <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-3 border border-gray-200">
                        <h6 className="text-sm font-bold text-gray-700 mb-2">Tarifas:</h6>
                        <div className="space-y-1">
                          {employee.tarifaDia && employee.tarifaDia > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Por Día:</span>
                              <span className="font-bold text-green-700">S/ {employee.tarifaDia.toFixed(2)}</span>
                            </div>
                          )}
                          {employee.tarifaKilo && employee.tarifaKilo > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Por Kilo:</span>
                              <span className="font-bold text-green-700">S/ {employee.tarifaKilo.toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="px-6 py-4 bg-gray-50 border-t flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditEmployee(employee)}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center justify-center gap-2 text-sm font-semibold shadow-lg"
                      title="Editar empleado"
                    >
                      <Edit className="h-4 w-4" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteModal(employee)}
                      className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl hover-3d hover-shine transition-all duration-300 flex items-center justify-center gap-2 text-sm font-semibold shadow-lg"
                      title="Eliminar empleado"
                    >
                      <Trash2 className="h-4 w-4" />
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {employees.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 animate-bounce">👥</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">No hay empleados registrados</h3>
              <p className="text-gray-600">Agrega tu primer empleado usando el formulario de arriba.</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && editingEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
          <div className="glass-strong rounded-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4 shadow-2xl animate-scale-in-bounce">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                  <Edit className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Editar Empleado</h3>
              </div>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingEmployee(null);
                  setNewEmployee({ nombre: '', apellidos: '', dni: '', cargo: '', telefono: '', tipoTrabajo: 'dia', tarifaDia: 0, tarifaKilo: 0 });
                }}
                className="text-gray-400 hover:text-gray-600 transition-all duration-300 p-2 rounded-xl hover:bg-gray-100 hover-scale"
                aria-label="Cerrar modal de edición"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleUpdateEmployee} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Nombre</label>
                  <input
                    type="text"
                    value={newEmployee.nombre}
                    onChange={(e) => setNewEmployee({ ...newEmployee, nombre: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Apellidos</label>
                  <input
                    type="text"
                    value={newEmployee.apellidos}
                    onChange={(e) => setNewEmployee({ ...newEmployee, apellidos: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">DNI</label>
                  <input
                    type="text"
                    value={newEmployee.dni}
                    onChange={(e) => setNewEmployee({ ...newEmployee, dni: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Teléfono</label>
                  <input
                    type="text"
                    value={newEmployee.telefono}
                    onChange={(e) => setNewEmployee({ ...newEmployee, telefono: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Cargo</label>
                  <select
                    value={newEmployee.cargo}
                    onChange={(e) => setNewEmployee({ ...newEmployee, cargo: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    required
                  >
                    <option value="">Seleccionar cargo</option>
                    <option value="Fumigador">Fumigador</option>
                    <option value="Cosechador">Cosechador</option>
                    <option value="Peon">Peon</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Tipo de Trabajo</label>
                  <select
                    value={newEmployee.tipoTrabajo}
                    onChange={(e) => setNewEmployee({ ...newEmployee, tipoTrabajo: e.target.value as 'dia' | 'kilo' | 'ambos' })}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                    required
                  >
                    <option value="dia">Por Día</option>
                    <option value="kilo">Por Kilo</option>
                    <option value="ambos">Ambos</option>
                  </select>
                </div>
                {(newEmployee.tipoTrabajo === 'dia' || newEmployee.tipoTrabajo === 'ambos') && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Día (S/)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newEmployee.tarifaDia}
                      onChange={(e) => setNewEmployee({ ...newEmployee, tarifaDia: parseFloat(e.target.value) || 0 })}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                      placeholder="0.00"
                    />
                  </div>
                )}
                {(newEmployee.tipoTrabajo === 'kilo' || newEmployee.tipoTrabajo === 'ambos') && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Tarifa por Kilo (S/)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newEmployee.tarifaKilo}
                      onChange={(e) => setNewEmployee({ ...newEmployee, tarifaKilo: parseFloat(e.target.value) || 0 })}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 input-professional"
                      placeholder="0.00"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingEmployee(null);
                    setNewEmployee({ nombre: '', apellidos: '', dni: '', cargo: '', telefono: '', tipoTrabajo: 'dia', tarifaDia: 0, tarifaKilo: 0 });
                  }}
                  className="flex-1 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 px-6 py-3 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 shadow-lg"
                >
                  Cancelar
                </button>
                <LoadingButton
                  type="submit"
                  loading={false}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
                >
                  <Save className="h-4 w-4" />
                  Actualizar Empleado
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && employeeToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
          <div className="glass-strong rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl animate-scale-in-bounce">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-100 rounded-full p-4 animate-pulse">
                <AlertTriangle className="h-12 w-12 text-red-600" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">
              ¿Eliminar Empleado?
            </h3>

            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 mb-6 border-2 border-gray-200">
              <p className="text-gray-700 text-center mb-2">
                Estás a punto de eliminar a:
              </p>
              <p className="text-lg font-bold text-gray-900 text-center">
                {employeeToDelete.nombre} {employeeToDelete.apellidos}
              </p>
              <p className="text-sm text-gray-600 text-center mt-1">
                DNI: {employeeToDelete.dni}
              </p>
            </div>

            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-red-800 text-center">
                <strong>⚠️ Advertencia:</strong> Esta acción no se puede deshacer.
                Se eliminarán permanentemente todos los datos del empleado.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setEmployeeToDelete(null);
                }}
                className="flex-1 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 px-6 py-3 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 shadow-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteEmployee}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-bold hover-3d hover-shine transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
              >
                <Trash2 className="h-4 w-4" />
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManager;