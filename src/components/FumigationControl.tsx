import React, { useState } from 'react';
import { Plus, Clock, Droplets, Calendar, Truck, CheckCircle, AlertCircle } from 'lucide-react';

interface FumigationRecord {
  id: number;
  fecha: string;
  horaInicio: string;
  horaFin?: string;
  totalHoras?: number;
  detalleFumigacion: string;
  descripcionInsumos: string;
  areaFumigar: string;
  estado: 'en_progreso' | 'pausada' | 'completada';
  fechaCreacion: string;
  horaPausa?: string;
}

const FumigationControl = () => {
  const campos = ['Campo-A23', 'Campo-B15', 'Campo-C08', 'Campo-D12', 'Campo-E19', 'Campo-F05'];

  const [fumigationData, setFumigationData] = useState<FumigationRecord[]>([
    {
      id: 1,
      fecha: '2025-07-24',
      horaInicio: '06:00',
      horaFin: '14:30',
      totalHoras: 8.5,
      detalleFumigacion: 'Aplicación de fungicida preventivo para control de mildiú velloso en holantao',
      descripcionInsumos: 'Metalaxil + Mancozeb 2.5kg, Adherente silicónico 300ml, Agua 500L',
      areaFumigar: 'Campo-A23',
      estado: 'completada',
      fechaCreacion: '2025-07-24'
    },
    {
      id: 2,
      fecha: '2025-07-23',
      horaInicio: '07:00',
      horaFin: '15:00',
      totalHoras: 8,
      detalleFumigacion: 'Control de pulgones y trips en plantaciones de brócoli',
      descripcionInsumos: 'Imidacloprid 200ml, Aceite agrícola 500ml, Agua 400L',
      areaFumigar: 'Campo-B15',
      estado: 'completada',
      fechaCreacion: '2025-07-23'
    },
    {
      id: 3,
      fecha: '2025-07-22',
      horaInicio: '06:30',
      horaFin: '13:30',
      totalHoras: 7,
      detalleFumigacion: 'Aplicación herbicida selectivo para control de malezas en holantao',
      descripcionInsumos: 'Pendimetalina 1.5L, Surfactante 200ml, Agua 300L',
      areaFumigar: 'Campo-C08',
      estado: 'completada',
      fechaCreacion: '2025-07-22'
    },
    {
      id: 4,
      fecha: '2025-07-21',
      horaInicio: '06:00',
      horaFin: '12:00',
      totalHoras: 6,
      detalleFumigacion: 'Aplicación de fertilizante foliar rico en boro para formación de inflorescencias',
      descripcionInsumos: 'Ácido bórico 300g, Quelato de calcio 500ml, Agua 250L',
      areaFumigar: 'Campo-D12',
      estado: 'completada',
      fechaCreacion: '2025-07-21'
    },
    {
      id: 5,
      fecha: (() => {
        const now = new Date();
        const peruOffset = -5 * 60;
        const peruTime = new Date(now.getTime() + (now.getTimezoneOffset() + peruOffset) * 60000);
        const year = peruTime.getFullYear();
        const month = String(peruTime.getMonth() + 1).padStart(2, '0');
        const day = String(peruTime.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      })(),
      horaInicio: '06:30',
      detalleFumigacion: 'Aplicación de insecticida para control de mosca blanca',
      descripcionInsumos: 'Thiamethoxam 150ml, Aceite vegetal 300ml, Agua 400L',
      areaFumigar: 'Campo-A23',
      estado: 'en_progreso',
      fechaCreacion: (() => {
        const now = new Date();
        const peruOffset = -5 * 60;
        const peruTime = new Date(now.getTime() + (now.getTimezoneOffset() + peruOffset) * 60000);
        const year = peruTime.getFullYear();
        const month = String(peruTime.getMonth() + 1).padStart(2, '0');
        const day = String(peruTime.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      })()
    }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingFumigation, setEditingFumigation] = useState<FumigationRecord | null>(null);
  const [newFumigation, setNewFumigation] = useState({
    fecha: '',
    detalle: '',
    descripcion: '',
    area: ''
  });

  // Función para obtener hora actual
  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  };

  // Función para obtener fecha actual en Perú
  const getCurrentDate = () => {
    const now = new Date();
    const peruOffset = -5 * 60; // Perú es UTC-5
    const peruTime = new Date(now.getTime() + (now.getTimezoneOffset() + peruOffset) * 60000);
    const year = peruTime.getFullYear();
    const month = String(peruTime.getMonth() + 1).padStart(2, '0');
    const day = String(peruTime.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const calculateHours = (inicio: string, fin: string): number => {
    if (!inicio || !fin) return 0;
    const [inicioHour, inicioMin] = inicio.split(':').map(Number);
    const [finHour, finMin] = fin.split(':').map(Number);
    const inicioMinutes = inicioHour * 60 + inicioMin;
    const finMinutes = finHour * 60 + finMin;
    return Math.round((finMinutes - inicioMinutes) / 60 * 10) / 10;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);
    const currentDate = now.toISOString().split('T')[0];
    
    if (editingFumigation) {
      setFumigationData(prev => prev.map(record => 
        record.id === editingFumigation.id 
          ? { ...record, detalleFumigacion: newFumigation.detalle, descripcionInsumos: newFumigation.descripcion, areaFumigar: newFumigation.area, fecha: newFumigation.fecha || record.fecha }
          : record
      ));
      setEditingFumigation(null);
    } else {
      const newRecord: FumigationRecord = {
        id: fumigationData.length + 1,
        fecha: newFumigation.fecha || currentDate,
        horaInicio: currentTime,
        detalleFumigacion: newFumigation.detalle,
        descripcionInsumos: newFumigation.descripcion,
        areaFumigar: newFumigation.area,
        estado: 'en_progreso',
        fechaCreacion: currentDate
      };
      setFumigationData([...fumigationData, newRecord]);
    }
    
    setNewFumigation({ fecha: '', detalle: '', descripcion: '', area: '' });
    setShowForm(false);
  };

  const pauseFumigation = (fumigationId: number) => {
    setFumigationData(prev => prev.map(record => 
      record.id === fumigationId ? { ...record, estado: 'pausada', horaPausa: getCurrentTime() } : record
    ));
  };

  const resumeFumigation = (fumigationId: number) => {
    setFumigationData(prev => prev.map(record => 
      record.id === fumigationId ? { ...record, estado: 'en_progreso', horaPausa: undefined } : record
    ));
  };

  const finalizeFumigation = (fumigationId: number) => {
    const currentTime = getCurrentTime();
    setFumigationData(prev => prev.map(record => {
      if (record.id === fumigationId) {
        const totalHoras = calculateHours(record.horaInicio, currentTime);
        return { ...record, horaFin: currentTime, totalHoras, estado: 'completada' };
      }
      return record;
    }));
  };

  const editFumigation = (record: FumigationRecord) => {
    setEditingFumigation(record);
    setNewFumigation({ fecha: record.fecha, detalle: record.detalleFumigacion, descripcion: record.descripcionInsumos, area: record.areaFumigar });
    setShowForm(true);
  };

  const deleteFumigation = (fumigationId: number) => {
    if (confirm('¿Estás seguro de eliminar esta fumigación?')) {
      setFumigationData(prev => prev.filter(record => record.id !== fumigationId));
    }
  };

  const stats = {
    totalAplicaciones: fumigationData.length,
    horasTotal: fumigationData.reduce((sum, r) => sum + (r.totalHoras || 0), 0),
    promedioHoras: fumigationData.length > 0 ? Math.round((fumigationData.reduce((sum, r) => sum + (r.totalHoras || 0), 0) / fumigationData.filter(r => r.totalHoras).length) * 10) / 10 : 0,
    esteMes: fumigationData.filter(r => r.fecha.startsWith('2025-07')).length,
    enProgreso: fumigationData.filter(r => r.estado === 'en_progreso' || r.estado === 'pausada').length
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Truck className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">Control de Fumigación</h1>
              <p className="text-green-100">Aplicaciones en cultivo de holantao - FANTASTIC SRL</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors duration-200 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nueva Fumigación</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Aplicaciones</p>
              <p className="text-3xl font-bold text-green-600">{stats.totalAplicaciones}</p>
            </div>
            <Droplets className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Horas Total</p>
              <p className="text-3xl font-bold text-blue-600">{stats.horasTotal}h</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Promedio Horas</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.promedioHoras}h</p>
            </div>
            <Calendar className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Este Mes</p>
              <p className="text-3xl font-bold text-purple-600">{stats.esteMes}</p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">En Progreso</p>
              <p className="text-3xl font-bold text-orange-600">{stats.enProgreso}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-6">
        {fumigationData.map((record) => (
          <div key={record.id} className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 ${
            record.estado === 'en_progreso' ? 'border-l-4 border-orange-500' : record.estado === 'pausada' ? 'border-l-4 border-yellow-500' : 'border-l-4 border-green-500'
          }`}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-lg ${
                    record.estado === 'en_progreso' ? 'bg-gradient-to-br from-orange-500 to-red-600' : 
                    record.estado === 'pausada' ? 'bg-gradient-to-br from-yellow-500 to-orange-600' :
                    'bg-gradient-to-br from-green-500 to-blue-600'
                  }`}>
                    <Droplets className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-gray-900">{record.detalleFumigacion}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        record.estado === 'en_progreso' ? 'bg-orange-100 text-orange-800 animate-pulse' : 
                        record.estado === 'pausada' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {record.estado === 'en_progreso' ? '🔄 En Progreso' : record.estado === 'pausada' ? '⏸️ Pausada' : '✅ Completada'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{record.fecha}</span>
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {record.estado === 'en_progreso' && (
                    <>
                      <button onClick={() => pauseFumigation(record.id)} className="bg-yellow-500 text-white px-3 py-2 rounded-lg font-semibold hover:bg-yellow-600 transition-all flex items-center gap-1 text-sm">
                        ⏸️ Pausar
                      </button>
                      <button onClick={() => finalizeFumigation(record.id)} className="bg-green-500 text-white px-3 py-2 rounded-lg font-semibold hover:bg-green-600 transition-all flex items-center gap-1 text-sm">
                        <CheckCircle className="w-4 h-4" /> Terminar
                      </button>
                    </>
                  )}
                  {record.estado === 'pausada' && (
                    <>
                      <button onClick={() => resumeFumigation(record.id)} className="bg-orange-500 text-white px-3 py-2 rounded-lg font-semibold hover:bg-orange-600 transition-all flex items-center gap-1 text-sm">
                        ▶️ Reanudar
                      </button>
                      <button onClick={() => finalizeFumigation(record.id)} className="bg-green-500 text-white px-3 py-2 rounded-lg font-semibold hover:bg-green-600 transition-all flex items-center gap-1 text-sm">
                        <CheckCircle className="w-4 h-4" /> Terminar
                      </button>
                    </>
                  )}
                  {record.estado === 'completada' && (
                    <>
                      <button onClick={() => editFumigation(record)} className="bg-blue-500 text-white px-3 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-all flex items-center gap-1 text-sm">
                        ✏️ Editar
                      </button>
                      <button onClick={() => deleteFumigation(record.id)} className="bg-red-500 text-white px-3 py-2 rounded-lg font-semibold hover:bg-red-600 transition-all flex items-center gap-1 text-sm">
                        🗑️ Eliminar
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Campo</p>
                  <p className="text-lg font-semibold text-gray-900">{record.areaFumigar}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Hora Inicio</p>
                  <p className="text-lg font-semibold text-gray-900">{record.horaInicio}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Hora Fin</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {record.horaFin || (
                      <span className="text-orange-500 animate-pulse">En progreso...</span>
                    )}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Total Horas</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {record.totalHoras ? `${record.totalHoras}h` : (
                      <span className="text-orange-500 animate-pulse">Calculando...</span>
                    )}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">ID Aplicación</p>
                  <p className="text-lg font-semibold text-gray-900">#{record.id.toString().padStart(3, '0')}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-semibold text-gray-900 mb-2">Descripción de Insumos:</h4>
                <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{record.descripcionInsumos}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-4 shadow-2xl transform transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Droplets className="w-6 h-6 text-green-600" />
                </div>
                {editingFumigation ? 'Editar Fumigación' : 'Nueva Fumigación'}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            {/* Información automática */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-xl mb-6 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-green-800">Inicio Automático</span>
              </div>
              <p className="text-green-700 text-sm">
                ✅ La fecha y hora de inicio se registrarán automáticamente cuando inicies la fumigación
              </p>
              <p className="text-green-700 text-sm mt-1">
                🕐 Hora actual: <strong>{getCurrentTime()}</strong> | Fecha: <strong>{getCurrentDate()}</strong>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Fecha opcional */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 Fecha de Fumigación (opcional - por defecto hoy)
                </label>
                <input
                  type="date"
                  value={newFumigation.fecha}
                  onChange={(e) => setNewFumigation({...newFumigation, fecha: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300"
                  placeholder="Dejar vacío para usar fecha actual"
                />
              </div>
              {/* Campo a fumigar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌾 Campo a Fumigar *
                </label>
                <select
                  required
                  value={newFumigation.area}
                  onChange={(e) => setNewFumigation({...newFumigation, area: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300"
                  aria-label="Campo a Fumigar"
                >
                  <option value="">Seleccionar campo...</option>
                  {campos.map(campo => (
                    <option key={campo} value={campo}>{campo}</option>
                  ))}
                </select>
              </div>

              {/* Detalle de fumigación */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🎯 Detalle de Fumigación *
                </label>
                <textarea
                  required
                  value={newFumigation.detalle}
                  onChange={(e) => setNewFumigation({...newFumigation, detalle: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 h-24 resize-none"
                  placeholder="Ej: Aplicación de insecticida contra pulgones en cultivo de brócoli"
                />
              </div>

              {/* Descripción adicional */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📝 Descripción Adicional
                </label>
                <textarea
                  value={newFumigation.descripcion}
                  onChange={(e) => setNewFumigation({...newFumigation, descripcion: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 h-20 resize-none"
                  placeholder="Productos utilizados, dosis, condiciones climáticas, etc."
                />
              </div>

              {/* Botones */}
              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-300 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <Droplets className="w-5 h-5" />
                  {editingFumigation ? 'Guardar Cambios' : 'Iniciar Fumigación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FumigationControl;