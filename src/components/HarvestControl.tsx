import { useState, FormEvent } from 'react';
import { Scale, Users, Calendar, Plus, X, Trash2, Sparkles, AlertTriangle } from 'lucide-react';
import { useToast } from './Toast';
import { LoadingButton } from './LoadingSpinner';

interface Employee {
  id: number;
  nombre: string;
  apellidos: string;
  dni: string;
  cargo: string;
  activo: boolean;
  tipoTrabajo: 'dia' | 'kilo';
  tarifaDia?: number;
  tarifaKilo?: number;
}

interface HarvestRecord {
  id: number;
  empleadoId: number;
  empleadoNombre: string;
  fecha: string;
  kilosBrutos: number;
  jabas: number;
  kilosNetos: number;
  campo: string;
  tarifaKilo: number;
  total: number;
  observaciones?: string;
  pagado: boolean;
  fechaPago?: string;
  montoPagado?: number;
  saldoPendiente?: number;
}

const HarvestControl = () => {
  const { showToast, ToastContainer } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [employees] = useState<Employee[]>([
    { id: 2, nombre: 'María Elena', apellidos: 'González López', dni: '23456789', cargo: 'Cosechador', activo: true, tipoTrabajo: 'kilo', tarifaKilo: 1.0 },
    { id: 4, nombre: 'Ana Lucía', apellidos: 'Torres Vega', dni: '45678901', cargo: 'Cosechador', activo: true, tipoTrabajo: 'kilo', tarifaKilo: 1.0 },
    { id: 8, nombre: 'Rosa María', apellidos: 'Huamán Salinas', dni: '89012345', cargo: 'Cosechador', activo: true, tipoTrabajo: 'kilo', tarifaKilo: 1.0 },
  ]);

  const [harvestRecords, setHarvestRecords] = useState<HarvestRecord[]>([
    {
      id: 1,
      empleadoId: 2,
      empleadoNombre: 'María Elena González López',
      fecha: new Date().toISOString().split('T')[0],
      kilosBrutos: 50,
      jabas: 5,
      kilosNetos: 40,
      campo: 'Campo 1',
      tarifaKilo: 1.0,
      total: 40,
      observaciones: 'Primera cosecha',
      pagado: false,
      saldoPendiente: 40
    },
    {
      id: 2,
      empleadoId: 2,
      empleadoNombre: 'María Elena González López',
      fecha: new Date().toISOString().split('T')[0],
      kilosBrutos: 30,
      jabas: 3,
      kilosNetos: 24,
      campo: 'Campo 2',
      tarifaKilo: 1.0,
      total: 24,
      observaciones: 'Segunda cosecha',
      pagado: false,
      saldoPendiente: 24
    }
  ]);

  const [harvestKilos, setHarvestKilos] = useState<string>('');
  const [harvestJabas, setHarvestJabas] = useState<string>('');
  const [harvestCampo, setHarvestCampo] = useState<string>('');
  const [selectedHarvestEmployee, setSelectedHarvestEmployee] = useState<Employee | null>(null);
  const [customHarvestRate, setCustomHarvestRate] = useState<string>('1.0');
  const [showModal, setShowModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [searchEmployee, setSearchEmployee] = useState<string>('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<HarvestRecord | null>(null);

  const handleHarvestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedHarvestEmployee || !harvestKilos) return;

    setIsSubmitting(true);

    try {
      const today = new Date().toISOString().split('T')[0];
      const kilosBrutos = parseFloat(harvestKilos);
      const jabas = parseFloat(harvestJabas) || 0;
      const pesoJabas = jabas * 2;
      const kilosNetos = kilosBrutos - pesoJabas;
      const tarifa = parseFloat(customHarvestRate);
      const total = kilosNetos * tarifa;

      const newHarvestRecord: HarvestRecord = {
        id: Date.now(),
        empleadoId: selectedHarvestEmployee.id,
        empleadoNombre: `${selectedHarvestEmployee.nombre} ${selectedHarvestEmployee.apellidos}`,
        fecha: today,
        kilosBrutos: kilosBrutos,
        jabas: jabas,
        kilosNetos: kilosNetos,
        campo: harvestCampo,
        tarifaKilo: tarifa,
        total: total,
        pagado: false,
        saldoPendiente: total
      };

      setHarvestRecords(prev => [...prev, newHarvestRecord]);

      setHarvestKilos('');
      setHarvestJabas('');
      setHarvestCampo('');
      setShowModal(false);

      showToast(`✅ Cosecha registrada: ${kilosNetos}kg netos (${kilosBrutos}kg - ${pesoJabas}kg jabas) - S/.${total.toFixed(2)}`, 'success');
    } catch (error) {
      showToast('❌ Error al registrar cosecha', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRecord = (recordId: number) => {
    const record = harvestRecords.find(r => r.id === recordId);
    if (record) {
      setRecordToDelete(record);
      setShowDeleteModal(true);
    }
  };

  const confirmDelete = () => {
    if (recordToDelete) {
      setHarvestRecords(prev => prev.filter(r => r.id !== recordToDelete.id));
      showToast('✅ Registro de cosecha eliminado', 'success');
      setShowDeleteModal(false);
      setRecordToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setRecordToDelete(null);
  };

  const getTodayHarvestTotal = () => {
    const today = new Date().toISOString().split('T')[0];
    return harvestRecords
      .filter(record => record.fecha === today)
      .reduce((sum, record) => sum + record.kilosNetos, 0);
  };

  const getTodayJabasTotal = () => {
    const today = new Date().toISOString().split('T')[0];
    return harvestRecords
      .filter(record => record.fecha === today)
      .reduce((sum, record) => sum + record.jabas, 0);
  };

  const getTodayKilosBrutosTotal = () => {
    const today = new Date().toISOString().split('T')[0];
    return harvestRecords
      .filter(record => record.fecha === today)
      .reduce((sum, record) => sum + record.kilosBrutos, 0);
  };

  const getEmployeeDailyTotal = (empleadoId: number) => {
    const today = new Date().toISOString().split('T')[0];
    const records = harvestRecords.filter(r => r.empleadoId === empleadoId && r.fecha === today);
    return {
      kilosNetos: records.reduce((sum, r) => sum + r.kilosNetos, 0),
      jabas: records.reduce((sum, r) => sum + r.jabas, 0),
      total: records.reduce((sum, r) => sum + r.total, 0),
      registros: records.length
    };
  };

  const getFieldDailyTotal = (campo: string) => {
    const today = new Date().toISOString().split('T')[0];
    const records = harvestRecords.filter(r => r.campo === campo && r.fecha === today);
    return {
      kilosBrutos: records.reduce((sum, r) => sum + r.kilosBrutos, 0),
      jabas: records.reduce((sum, r) => sum + r.jabas, 0),
      kilosNetos: records.reduce((sum, r) => sum + r.kilosNetos, 0),
      registros: records.length
    };
  };

  const getFilteredRecords = () => {
    let filtered = [...harvestRecords];

    if (filterStartDate) {
      filtered = filtered.filter(r => r.fecha >= filterStartDate);
    }
    if (filterEndDate) {
      filtered = filtered.filter(r => r.fecha <= filterEndDate);
    }

    if (searchEmployee.trim()) {
      filtered = filtered.filter(r =>
        r.empleadoNombre.toLowerCase().includes(searchEmployee.toLowerCase())
      );
    }

    return filtered.sort((a, b) => b.fecha.localeCompare(a.fecha));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 relative overflow-hidden">
      <ToastContainer />

      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute inset-0 dot-pattern"></div>
      </div>

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-green-600 via-emerald-600 to-cyan-500 text-white shadow-2xl animate-fade-in-down">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 grid-pattern"></div>
        </div>
        <div className="absolute top-4 right-20 opacity-20">
          <Scale className="h-32 w-32 animate-float" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm animate-pulse">
                <Scale className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Control de Cosecha</h1>
                <p className="text-green-100">Registro de cosecha por kilos - FANTASTIC SRL</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowHistory(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 shadow-lg hover-3d hover-shine"
              >
                <Calendar className="h-5 w-5" />
                Ver Historial
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="bg-white text-green-600 px-6 py-3 rounded-xl font-semibold hover:bg-green-50 transition-all duration-300 flex items-center gap-2 shadow-lg hover-3d hover-shine"
              >
                <Plus className="h-5 w-5" />
                Registrar Cosecha
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Kg Brutos Totales', value: `${getTodayKilosBrutosTotal().toFixed(1)} kg`, gradient: 'from-orange-500 to-red-500', icon: Scale },
            { label: 'Total Jabas', value: getTodayJabasTotal(), subtitle: `${getTodayJabasTotal() * 2} kg peso jabas`, gradient: 'from-purple-500 to-pink-500', icon: Calendar },
            { label: 'Kg Netos Totales', value: `${getTodayHarvestTotal().toFixed(1)} kg`, gradient: 'from-green-500 to-emerald-500', icon: Scale },
            { label: 'Cosechadores Activos', value: employees.filter(emp => emp.tipoTrabajo === 'kilo' && emp.activo).length, gradient: 'from-blue-500 to-cyan-500', icon: Users },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="glass-card p-6 rounded-xl shadow-xl hover-lift transition-all duration-300 stagger-item"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    {stat.subtitle && <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>}
                  </div>
                  <div className={`p-4 bg-gradient-to-br ${stat.gradient} rounded-xl shadow-lg`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Field Summary */}
        {harvestRecords.filter(r => r.fecha === new Date().toISOString().split('T')[0]).length > 0 && (
          <>
            <div className="mb-6">
              <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">🌾</span> Resumen por Campo - Hoy
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from(new Set(harvestRecords
                  .filter(r => r.fecha === new Date().toISOString().split('T')[0])
                  .map(r => r.campo)))
                  .map((campo, index) => {
                    const fieldTotal = getFieldDailyTotal(campo);
                    return (
                      <div
                        key={campo}
                        className="glass-card p-6 rounded-xl shadow-xl hover-lift transition-all duration-300 animate-fade-in-up"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm font-medium">{campo}</p>
                            <p className="text-2xl font-bold text-gray-900">{fieldTotal.kilosBrutos} kg</p>
                            <p className="text-xs text-gray-500 mt-1">brutos</p>
                          </div>
                          <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-lg">
                            <Scale className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </div>

            {/* Employee Summary */}
            <div className="mb-8">
              <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">📊</span> Resumen por Cosechador - Hoy
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from(new Set(harvestRecords
                  .filter(r => r.fecha === new Date().toISOString().split('T')[0])
                  .map(r => r.empleadoId)))
                  .map((empId, index) => {
                    const dailyTotal = getEmployeeDailyTotal(empId);
                    const empName = harvestRecords.find(r => r.empleadoId === empId)?.empleadoNombre || '';
                    return (
                      <div
                        key={empId}
                        className="glass-card p-6 rounded-xl shadow-xl hover-lift transition-all duration-300 animate-fade-in-up"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <h5 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">{empName}</h5>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Scale className="h-4 w-4 text-green-500" />
                              <span className="text-sm text-gray-600">Kg Netos</span>
                            </div>
                            <span className="text-lg font-bold text-green-600">{dailyTotal.kilosNetos} kg</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-purple-500" />
                              <span className="text-sm text-gray-600">Jabas</span>
                            </div>
                            <div className="text-right">
                              <span className="text-lg font-bold text-purple-600">{dailyTotal.jabas}</span>
                              <p className="text-xs text-gray-500">({dailyTotal.jabas * 2} kg)</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-blue-500" />
                              <span className="text-sm text-gray-600">Registros</span>
                            </div>
                            <span className="text-sm font-medium text-gray-700">{dailyTotal.registros} cosecha{dailyTotal.registros > 1 ? 's' : ''}</span>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">💰</span>
                              <span className="text-sm text-gray-600">Total</span>
                            </div>
                            <span className="text-xl font-bold text-blue-600">S/.{dailyTotal.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </div>
          </>
        )}

        {/* Register Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="glass-strong rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in-bounce">
              <div className="relative overflow-hidden bg-gradient-to-r from-green-600 via-emerald-600 to-cyan-500 px-6 py-4 text-white sticky top-0 z-10">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 grid-pattern"></div>
                </div>
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm animate-pulse">
                      <Scale className="h-6 w-6" />
                    </div>
                    <h2 className="text-xl font-semibold">Registrar Cosecha por Kilos</h2>
                  </div>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-white hover:bg-white/20 transition-all duration-300 p-2 rounded-xl hover-scale"
                    aria-label="Cerrar modal"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <form onSubmit={handleHarvestSubmit} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Seleccionar Cosechador
                  </label>
                  <select
                    value={selectedHarvestEmployee?.id || ''}
                    onChange={(e) => {
                      const empId = parseInt(e.target.value);
                      const emp = employees.find(e => e.id === empId);
                      setSelectedHarvestEmployee(emp || null);
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional"
                    required
                    aria-label="Seleccionar cosechador"
                  >
                    <option value="">Seleccione un cosechador...</option>
                    {employees
                      .filter(emp => emp.tipoTrabajo === 'kilo' && emp.activo)
                      .map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.nombre} {emp.apellidos} - Cosechador
                        </option>
                      ))
                    }
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Kilos Brutos
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={harvestKilos}
                      onChange={(e) => setHarvestKilos(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional"
                      placeholder="Ej: 50"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Peso total con jabas</p>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Jabas
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={harvestJabas}
                      onChange={(e) => setHarvestJabas(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional"
                      placeholder="Ej: 5"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Campo/Chacra
                    </label>
                    <input
                      type="text"
                      value={harvestCampo}
                      onChange={(e) => setHarvestCampo(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional"
                      placeholder="Ej: Campo 1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Tarifa por Kilo (S/.)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={customHarvestRate}
                    onChange={(e) => setCustomHarvestRate(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl input-professional"
                    placeholder="1.00"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    💡 Puede modificar la tarifa según las condiciones del día
                  </p>
                </div>

                {selectedHarvestEmployee && harvestKilos && harvestJabas && customHarvestRate && (() => {
                  const kilosBrutos = parseFloat(harvestKilos);
                  const jabas = parseFloat(harvestJabas);
                  const pesoJabas = jabas * 2;
                  const kilosNetos = kilosBrutos - pesoJabas;
                  const tarifa = parseFloat(customHarvestRate);
                  const totalCosecha = kilosNetos * tarifa;

                  return (
                    <div className="glass-card p-4 rounded-xl border-2 border-green-200">
                      <div className="text-sm text-gray-700">
                        <p><strong>Empleado:</strong> {selectedHarvestEmployee.nombre} {selectedHarvestEmployee.apellidos}</p>
                        <p><strong>Tarifa aplicada:</strong> S/.{customHarvestRate}/kg</p>
                        <div className="mt-2 bg-white p-3 rounded-xl border border-green-300">
                          <p><strong>📦 Esta cosecha:</strong></p>
                          <p>• Kilos brutos: {kilosBrutos} kg</p>
                          <p>• Jabas: {jabas} ({pesoJabas} kg)</p>
                          <p className="font-bold text-green-800">• Kilos netos: {kilosNetos} kg</p>
                        </div>
                        <p className="text-lg font-bold mt-2">
                          <strong>Total esta cosecha:</strong> S/.{totalCosecha.toFixed(2)}
                        </p>
                        {(() => {
                          const dailyTotal = getEmployeeDailyTotal(selectedHarvestEmployee.id);
                          if (dailyTotal.registros > 0) {
                            return (
                              <div className="mt-3 pt-3 border-t border-green-300">
                                <p className="font-semibold">📊 Acumulado del día ({dailyTotal.registros} registro{dailyTotal.registros > 1 ? 's' : ''}):</p>
                                <p><strong>Total kilos netos:</strong> {dailyTotal.kilosNetos} kg + {kilosNetos} kg = {(dailyTotal.kilosNetos + kilosNetos).toFixed(1)} kg</p>
                                <p><strong>Total jabas:</strong> {dailyTotal.jabas} + {jabas} = {dailyTotal.jabas + jabas}</p>
                                <p className="text-lg font-bold">
                                  <strong>Total a pagar hoy:</strong> S/.{(dailyTotal.total + totalCosecha).toFixed(2)}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    </div>
                  );
                })()}

                <LoadingButton
                  type="submit"
                  loading={isSubmitting}
                  disabled={!selectedHarvestEmployee || !harvestKilos || !harvestJabas || !harvestCampo || !customHarvestRate}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-6 rounded-xl font-semibold hover-3d hover-shine transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
                >
                  <Scale className="h-5 w-5" />
                  Registrar Cosecha
                </LoadingButton>
              </form>
            </div>
          </div>
        )}

        {/* Today's Records Table */}
        {harvestRecords.length > 0 && (
          <div className="glass-card rounded-xl shadow-xl overflow-hidden animate-scale-in">
            <div className="bg-gradient-to-r from-gray-50 to-green-50 px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-green-600" />
                Registros de Cosecha - {new Date().toLocaleDateString('es-PE')}
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-green-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Cosechador</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Campo</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Kg Brutos</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Jabas</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Kg Netos</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Tarifa</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Total</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-600 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {harvestRecords
                    .filter(record => record.fecha === new Date().toISOString().split('T')[0])
                    .map((record, index) => (
                      <tr
                        key={record.id}
                        className="hover:bg-gradient-to-r hover:from-green-50 hover:to-blue-50 transition-all duration-300"
                        style={{
                          animation: 'fadeInUp 0.5s ease-out forwards',
                          animationDelay: `${index * 0.05}s`,
                          opacity: 0
                        }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-semibold text-sm shadow-md hover:scale-110 transition-transform duration-300">
                              {record.empleadoNombre.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{record.empleadoNombre}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.campo}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {record.kilosBrutos} kg
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {record.jabas}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.kilosNetos} kg
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          S/.{record.tarifaKilo.toFixed(2)}/kg
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                          S/.{record.total.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-all duration-200 hover-scale"
                            title="Eliminar registro"
                            aria-label="Eliminar registro de cosecha"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* History Modal */}
        {showHistory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="glass-card rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col animate-scale-in">
              <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 px-6 py-4 text-white sticky top-0 z-10">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 grid-pattern"></div>
                </div>
                <div className="relative z-10 flex items-center justify-between">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <Calendar className="h-6 w-6" />
                    📋 Historial Completo de Cosechas
                  </h3>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="text-white hover:bg-white/20 transition-all duration-300 p-2 rounded-xl hover-scale"
                    aria-label="Cerrar historial"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Fecha Inicio
                    </label>
                    <input
                      type="date"
                      value={filterStartDate}
                      onChange={(e) => setFilterStartDate(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl input-professional"
                      aria-label="Fecha de inicio"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Fecha Fin
                    </label>
                    <input
                      type="date"
                      value={filterEndDate}
                      onChange={(e) => setFilterEndDate(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl input-professional"
                      aria-label="Fecha de fin"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Buscar Empleado
                    </label>
                    <input
                      type="text"
                      value={searchEmployee}
                      onChange={(e) => setSearchEmployee(e.target.value)}
                      placeholder="Nombre del empleado..."
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl input-professional"
                    />
                  </div>
                </div>

                {(filterStartDate || filterEndDate || searchEmployee) && (
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600 font-medium">
                      Mostrando {getFilteredRecords().length} registro{getFilteredRecords().length !== 1 ? 's' : ''}
                    </p>
                    <button
                      onClick={() => {
                        setFilterStartDate('');
                        setFilterEndDate('');
                        setSearchEmployee('');
                      }}
                      className="text-sm bg-gradient-to-r from-gray-500 to-gray-600 text-white px-4 py-2 rounded-xl hover-3d hover-shine transition-all duration-300 font-semibold shadow-lg"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-green-50 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Cosechador</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Campo</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Kg Brutos</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Jabas</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Kg Netos</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Tarifa</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Total</th>
                      <th className="px-6 py-3 text-center text-xs font-bold text-gray-600 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {getFilteredRecords().length > 0 ? (
                      getFilteredRecords().map((record, index) => (
                        <tr
                          key={record.id}
                          className="hover:bg-gradient-to-r hover:from-green-50 hover:to-blue-50 transition-all duration-300"
                          style={{
                            animation: 'fadeInUp 0.5s ease-out forwards',
                            animationDelay: `${index * 0.03}s`,
                            opacity: 0
                          }}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {new Date(record.fecha).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-semibold text-sm shadow-md hover:scale-110 transition-transform duration-300">
                                {record.empleadoNombre.split(' ').map(n => n[0]).join('').substring(0, 2)}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{record.empleadoNombre}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.campo}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {record.kilosBrutos} kg
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.jabas}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.kilosNetos} kg
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            S/.{record.tarifaKilo.toFixed(2)}/kg
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                            S/.{record.total.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <button
                              onClick={() => handleDeleteRecord(record.id)}
                              className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-all duration-200 hover-scale"
                              title="Eliminar registro"
                              aria-label="Eliminar registro de cosecha"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="px-6 py-8 text-center text-gray-500">
                          <div className="text-6xl mb-4">📋</div>
                          No se encontraron registros con los filtros aplicados
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {getFilteredRecords().length > 0 && (
                <div className="bg-gradient-to-r from-gray-50 to-green-50 px-6 py-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Kg Brutos', value: `${getFilteredRecords().reduce((sum, r) => sum + r.kilosBrutos, 0).toFixed(1)} kg`, gradient: 'from-orange-500 to-red-500' },
                      { label: 'Total Jabas', value: getFilteredRecords().reduce((sum, r) => sum + r.jabas, 0), gradient: 'from-purple-500 to-pink-500' },
                      { label: 'Total Kg Netos', value: `${getFilteredRecords().reduce((sum, r) => sum + r.kilosNetos, 0).toFixed(1)} kg`, gradient: 'from-green-500 to-emerald-500' },
                      { label: 'Total a Pagar', value: `S/. ${getFilteredRecords().reduce((sum, r) => sum + r.total, 0).toFixed(2)}`, gradient: 'from-blue-500 to-cyan-500' },
                    ].map((stat, index) => (
                      <div
                        key={index}
                        className="glass-card p-4 rounded-xl hover-lift transition-all duration-300"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <p className="text-sm text-gray-600 mb-1 font-medium">{stat.label}</p>
                        <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && recordToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-fade-in">
            <div className="glass-strong rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-scale-in-bounce">
              <div className="relative overflow-hidden bg-gradient-to-r from-red-600 via-orange-600 to-red-500 px-6 py-4 text-white rounded-t-2xl">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 grid-pattern"></div>
                </div>
                <div className="relative z-10 flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-full animate-pulse">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">Confirmar Eliminación</h3>
                </div>
              </div>

              <div className="p-6">
                <p className="text-gray-700 mb-4 font-medium">
                  ¿Estás seguro de eliminar este registro de cosecha?
                </p>

                <div className="glass-card rounded-xl p-4 space-y-2 mb-6 border-2 border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Empleado:</span>
                    <span className="font-semibold text-gray-900">{recordToDelete.empleadoNombre}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Campo:</span>
                    <span className="font-semibold text-gray-900">{recordToDelete.campo}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Fecha:</span>
                    <span className="font-semibold text-gray-900">
                      {new Date(recordToDelete.fecha).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-gray-200 pt-2 mt-2">
                    <span className="text-sm text-gray-600">Kilos Netos:</span>
                    <span className="font-bold text-green-700">{recordToDelete.kilosNetos} kg</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total:</span>
                    <span className="font-bold text-blue-700">S/. {recordToDelete.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 mb-6">
                  <p className="text-sm text-red-800 font-medium">
                    ⚠️ Esta acción no se puede deshacer. El registro será eliminado permanentemente.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={cancelDelete}
                    className="flex-1 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover-3d hover-shine transition-all duration-300 shadow-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold hover-3d hover-shine transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Trash2 className="h-5 w-5" />
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HarvestControl;