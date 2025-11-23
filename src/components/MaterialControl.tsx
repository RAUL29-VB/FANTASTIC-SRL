import React, { useState } from 'react';
import { Package, Calendar, Truck, Scale, BarChart3, Plus, MapPin, Edit2, Save, X, Settings, Eye, Filter, Trash2 } from 'lucide-react';

interface Campo {
  id: number;
  codigo: string;
  nombre: string;
  ubicacion?: string;
  area?: string;
  fechaCreacion: string;
  activo: boolean;
}

interface MaterialRecord {
  id: number;
  fechaEnvio: string;
  numJabas: number;
  codigoCampo: string;
  variedad: string;
  kgBrutos: number;
  kgEmpacados: number;
  kgNetos: number;
  kgDescarte: number;
}

const MaterialControl = () => {
  // Estado para campos
  const [campos, setCampos] = useState<Campo[]>([
    { id: 1, codigo: 'HOL-A15', nombre: 'Campo Norte A15', ubicacion: 'Sector Norte', area: '2.5 ha', fechaCreacion: '2024-01-15', activo: true },
    { id: 2, codigo: 'HOL-B08', nombre: 'Campo Central B08', ubicacion: 'Sector Central', area: '3.2 ha', fechaCreacion: '2024-02-10', activo: true },
    { id: 3, codigo: 'HOL-C12', nombre: 'Campo Sur C12', ubicacion: 'Sector Sur', area: '1.8 ha', fechaCreacion: '2024-03-05', activo: true },
    { id: 4, codigo: 'HOL-D05', nombre: 'Campo Este D05', ubicacion: 'Sector Este', area: '4.1 ha', fechaCreacion: '2024-04-20', activo: false }
  ]);

  const [showFieldForm, setShowFieldForm] = useState(false);
  const [showFieldManager, setShowFieldManager] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [filterCampo, setFilterCampo] = useState<string>('');
  const [filterFecha, setFilterFecha] = useState<string>('');
  const [newField, setNewField] = useState({
    codigo: '',
    nombre: '',
    ubicacion: '',
    area: ''
  });

  const [materialData, setMaterialData] = useState<MaterialRecord[]>([
    {
      id: 1,
      fechaEnvio: '2025-01-24',
      numJabas: 120,
      codigoCampo: 'HOL-A15',
      variedad: 'Sugar',
      kgBrutos: 3600,
      kgEmpacados: 3480,
      kgNetos: 3240,
      kgDescarte: 240
    },
    {
      id: 2,
      fechaEnvio: '2025-01-23',
      numJabas: 180,
      codigoCampo: 'HOL-B08',
      variedad: 'Plana',
      kgBrutos: 5400,
      kgEmpacados: 5220,
      kgNetos: 5040,
      kgDescarte: 180
    },
    {
      id: 3,
      fechaEnvio: '2025-01-22',
      numJabas: 95,
      codigoCampo: 'HOL-C12',
      variedad: 'Sugar',
      kgBrutos: 2850,
      kgEmpacados: 2755,
      kgNetos: 2660,
      kgDescarte: 95
    },
    {
      id: 4,
      fechaEnvio: '2025-01-21',
      numJabas: 210,
      codigoCampo: 'HOL-D05',
      variedad: 'Plana',
      kgBrutos: 6300,
      kgEmpacados: 6090,
      kgNetos: 5880,
      kgDescarte: 210
    }
  ]);

  const getPeruDate = () => {
    const now = new Date();
    const peruOffset = -5 * 60; // Perú es UTC-5
    const peruTime = new Date(now.getTime() + (now.getTimezoneOffset() + peruOffset) * 60000);
    const year = peruTime.getFullYear();
    const month = String(peruTime.getMonth() + 1).padStart(2, '0');
    const day = String(peruTime.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [showForm, setShowForm] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    fechaEnvio: getPeruDate(),
    numJabas: '',
    codigoCampo: '',
    variedad: '',
    kgBrutos: '',
    kgEmpacados: ''
  });

  const [editingRecord, setEditingRecord] = useState<MaterialRecord | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const jabas = parseInt(newMaterial.numJabas);
    const kgBrutos = parseFloat(newMaterial.kgBrutos);
    const kgEmpacados = newMaterial.kgEmpacados ? parseFloat(newMaterial.kgEmpacados) : 0;
    const pesoJabas = jabas * 2;
    const kgNetos = kgBrutos - pesoJabas;
    const kgDescarte = kgEmpacados > 0 ? kgEmpacados - kgNetos : 0;
    
    if (editingRecord) {
      setMaterialData(materialData.map(r => r.id === editingRecord.id ? {
        ...r,
        fechaEnvio: newMaterial.fechaEnvio,
        numJabas: jabas,
        codigoCampo: newMaterial.codigoCampo,
        variedad: newMaterial.variedad,
        kgBrutos: kgBrutos,
        kgEmpacados: kgEmpacados,
        kgNetos: kgNetos,
        kgDescarte: kgDescarte
      } : r));
      setEditingRecord(null);
    } else {
      const newRecord: MaterialRecord = {
        id: Date.now(),
        fechaEnvio: newMaterial.fechaEnvio,
        numJabas: jabas,
        codigoCampo: newMaterial.codigoCampo,
        variedad: newMaterial.variedad,
        kgBrutos: kgBrutos,
        kgEmpacados: kgEmpacados,
        kgNetos: kgNetos,
        kgDescarte: kgDescarte
      };
      setMaterialData([...materialData, newRecord]);
    }
    setNewMaterial({
      fechaEnvio: getPeruDate(),
      numJabas: '',
      codigoCampo: '',
      variedad: '',
      kgBrutos: '',
      kgEmpacados: ''
    });
    setShowForm(false);
  };

  const handleEdit = (record: MaterialRecord) => {
    setNewMaterial({
      fechaEnvio: record.fechaEnvio,
      numJabas: record.numJabas.toString(),
      codigoCampo: record.codigoCampo,
      variedad: record.variedad,
      kgBrutos: record.kgBrutos.toString(),
      kgEmpacados: record.kgEmpacados > 0 ? record.kgEmpacados.toString() : ''
    });
    setEditingRecord(record);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('¿Estás seguro de eliminar este envío?')) {
      setMaterialData(materialData.filter(r => r.id !== id));
    }
  };

  // Función para agregar nuevo campo
  const handleFieldSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCampo: Campo = {
      id: campos.length + 1,
      codigo: newField.codigo.toUpperCase(),
      nombre: newField.nombre,
      ubicacion: newField.ubicacion,
      area: newField.area,
      fechaCreacion: getPeruDate(),
      activo: true
    };
    setCampos([...campos, newCampo]);
    
    // Seleccionar automáticamente el nuevo campo creado
    setNewMaterial({...newMaterial, codigoCampo: newCampo.codigo});
    
    setNewField({
      codigo: '',
      nombre: '',
      ubicacion: '',
      area: ''
    });
    setShowFieldForm(false);
  };

  const toggleCampoActivo = (campoId: number) => {
    setCampos(campos.map(c => c.id === campoId ? {...c, activo: !c.activo} : c));
  };

  const today = getPeruDate();
  const todayData = materialData.filter(r => r.fechaEnvio === today);
  
  const stats = {
    totalEnvios: todayData.length,
    totalJabas: todayData.reduce((sum, r) => sum + r.numJabas, 0),
    totalKgBrutos: todayData.reduce((sum, r) => sum + r.kgBrutos, 0),
    totalKgNetos: todayData.reduce((sum, r) => sum + r.kgNetos, 0),
    promedioKgPorJaba: todayData.length > 0 ? Math.round((todayData.reduce((sum, r) => sum + r.kgNetos, 0) / todayData.reduce((sum, r) => sum + r.numJabas, 0)) * 100) / 100 : 0
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Truck className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">Control de Envío de Materia Prima</h1>
              <p className="text-green-100">Envíos de holantao - FANTASTIC SRL</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors duration-200 flex items-center space-x-2 shadow-lg"
            >
              <Eye className="w-5 h-5" />
              <span>Ver Historial</span>
            </button>
            <button
              onClick={() => setShowFieldManager(true)}
              className="bg-purple-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-600 transition-colors duration-200 flex items-center space-x-2 shadow-lg"
            >
              <Settings className="w-5 h-5" />
              <span>Gestionar Campos</span>
            </button>
            <button
              onClick={() => setShowFieldForm(true)}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors duration-200 flex items-center space-x-2 shadow-lg"
            >
              <MapPin className="w-5 h-5" />
              <span>Crear Campo</span>
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors duration-200 flex items-center space-x-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Nuevo Envío</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Envíos</p>
              <p className="text-3xl font-bold text-green-600">{stats.totalEnvios}</p>
            </div>
            <Package className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Jabas</p>
              <p className="text-3xl font-bold text-blue-600">{stats.totalJabas}</p>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">KG Brutos Total</p>
              <p className="text-3xl font-bold text-orange-600">{stats.totalKgBrutos.toLocaleString()}</p>
            </div>
            <Scale className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">KG Netos Total</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.totalKgNetos.toLocaleString()}</p>
            </div>
            <Scale className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Promedio KG/Jaba</p>
              <p className="text-3xl font-bold text-purple-600">{stats.promedioKgPorJaba}</p>
            </div>
            <Scale className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Material List - Solo del día de hoy */}
      <div className="space-y-6">
        {todayData.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <p className="text-gray-500">No hay envíos registrados hoy.</p>
          </div>
        ) : (
          todayData.map((record) => (
          <div key={record.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{record.variedad}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{record.fechaEnvio}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Package className="w-4 h-4" />
                        <span>Campo: {record.codigoCampo}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">N° Jabas</p>
                  <p className="text-lg font-semibold text-gray-900">{record.numJabas}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">KG Brutos</p>
                  <p className="text-lg font-semibold text-gray-900">{record.kgBrutos.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">KG Empacados</p>
                  <p className="text-lg font-semibold text-blue-700">{record.kgEmpacados.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">KG Netos</p>
                  <p className="text-lg font-semibold text-green-700">{record.kgNetos.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">KG Descarte</p>
                  <p className="text-lg font-semibold text-red-700">{record.kgDescarte.toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(record)}
                    className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(record.id)}
                    className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4">
            <h3 className="text-xl font-bold mb-4">{editingRecord ? 'Editar Envío' : 'Nuevo Envío de Materia Prima'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Envío</label>
                  <input
                    type="date"
                    required
                    value={newMaterial.fechaEnvio}
                    onChange={(e) => setNewMaterial({...newMaterial, fechaEnvio: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    aria-label="Fecha de envío"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">N° de Jabas</label>
                  <input
                    type="number"
                    required
                    value={newMaterial.numJabas}
                    onChange={(e) => setNewMaterial({...newMaterial, numJabas: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="120"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Variedad</label>
                  <select
                    required
                    value={newMaterial.variedad}
                    onChange={(e) => setNewMaterial({...newMaterial, variedad: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    aria-label="Variedad de holantao"
                  >
                    <option value="">Seleccionar</option>
                    <option value="Sugar">Sugar</option>
                    <option value="Plana">Plana</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Campo de Cosecha</label>
                <select
                  value={newMaterial.codigoCampo}
                  onChange={(e) => setNewMaterial({...newMaterial, codigoCampo: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                  aria-label="Código de campo"
                >
                  <option value="">Seleccionar campo</option>
                  {campos.filter(c => c.activo).map((campo) => (
                    <option key={campo.id} value={campo.codigo}>
                      {campo.codigo} - {campo.nombre}
                    </option>
                  ))}
                </select>
                {newMaterial.codigoCampo && (() => {
                  const campoSelected = campos.find(c => c.codigo === newMaterial.codigoCampo);
                  return campoSelected ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-2 mt-2 text-sm text-green-800">
                      📍 {campoSelected.nombre} {campoSelected.ubicacion && `- ${campoSelected.ubicacion}`}
                    </div>
                  ) : null;
                })()}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">KG Brutos</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newMaterial.kgBrutos}
                    onChange={(e) => setNewMaterial({...newMaterial, kgBrutos: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="3600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">KG Empacados (Opcional)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newMaterial.kgEmpacados}
                    onChange={(e) => setNewMaterial({...newMaterial, kgEmpacados: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="3480"
                  />
                </div>
              </div>
              {newMaterial.numJabas && newMaterial.kgBrutos && (() => {
                const jabas = parseInt(newMaterial.numJabas);
                const kgBrutos = parseFloat(newMaterial.kgBrutos);
                const kgEmpacados = newMaterial.kgEmpacados ? parseFloat(newMaterial.kgEmpacados) : 0;
                const pesoJabas = jabas * 2;
                const kgNetos = kgBrutos - pesoJabas;
                const kgDescarte = kgEmpacados > 0 ? kgEmpacados - kgNetos : 0;
                return (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="font-semibold text-blue-900 mb-2">📊 Cálculos Automáticos:</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600">Peso Jabas ({jabas} x 2kg):</p>
                        <p className="font-bold text-gray-900">{pesoJabas} kg</p>
                      </div>
                      <div>
                        <p className="text-gray-600">KG Netos:</p>
                        <p className="font-bold text-green-700">{kgNetos} kg</p>
                      </div>
                      {kgEmpacados > 0 && (
                        <div>
                          <p className="text-gray-600">KG Descarte:</p>
                          <p className="font-bold text-red-700">{kgDescarte} kg</p>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-600">KG/Jaba:</p>
                        <p className="font-bold text-purple-700">{(kgNetos / jabas).toFixed(2)} kg</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors duration-200"
                >
                  {editingRecord ? 'Actualizar' : 'Registrar Envío'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingRecord(null);
                    setNewMaterial({
                      fechaEnvio: getPeruDate(),
                      numJabas: '',
                      codigoCampo: '',
                      variedad: '',
                      kgBrutos: '',
                      kgEmpacados: ''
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

      {/* Modal para crear nuevo campo */}
      {showFieldForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-60 animate-fade-in">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl transform transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                Crear Nuevo Campo
              </h3>
              <button
                type="button"
                onClick={() => setShowFieldForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                aria-label="Cerrar formulario de campo"
                title="Cerrar"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-blue-800">
                ✨ <strong>Tip:</strong> El campo se agregará automáticamente a la lista y podrás usarlo de inmediato en tus envíos.
              </p>
            </div>

            <form onSubmit={handleFieldSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🏷️ Código de Campo *
                </label>
                <input
                  type="text"
                  required
                  value={newField.codigo}
                  onChange={(e) => setNewField({...newField, codigo: e.target.value.toUpperCase()})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 font-mono"
                  placeholder="HOL-E16"
                  maxLength={10}
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 Formato sugerido: HOL-[SECTOR][NÚMERO] (ej: HOL-A15, HOL-B08)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📍 Nombre del Campo *
                </label>
                <input
                  type="text"
                  required
                  value={newField.nombre}
                  onChange={(e) => setNewField({...newField, nombre: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300"
                  placeholder="Campo Oeste E16"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🗺️ Ubicación
                </label>
                <input
                  type="text"
                  value={newField.ubicacion}
                  onChange={(e) => setNewField({...newField, ubicacion: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300"
                  placeholder="Sector Oeste"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📏 Área
                </label>
                <input
                  type="text"
                  value={newField.area}
                  onChange={(e) => setNewField({...newField, area: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300"
                  placeholder="2.8 ha"
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowFieldForm(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-300 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Crear Campo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Gestionar Campos */}
      {showFieldManager && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-60">
          <div className="bg-white rounded-2xl p-8 w-full max-w-4xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <Settings className="w-6 h-6 text-purple-600" />
                Gestionar Campos
              </h3>
              <button
                type="button"
                onClick={() => setShowFieldManager(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Cerrar gestión de campos"
                title="Cerrar"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {campos.map((campo) => (
                <div key={campo.id} className={`p-4 rounded-lg border-2 transition-all ${
                  campo.activo ? 'bg-green-50 border-green-200' : 'bg-gray-100 border-gray-300'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="text-lg font-bold text-gray-900">{campo.codigo}</h4>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          campo.activo ? 'bg-green-200 text-green-800' : 'bg-gray-300 text-gray-700'
                        }`}>
                          {campo.activo ? '✓ Activo' : '✗ Deshabilitado'}
                        </span>
                      </div>
                      <p className="text-gray-700 mt-1">{campo.nombre}</p>
                      {campo.ubicacion && <p className="text-sm text-gray-600">📍 {campo.ubicacion}</p>}
                      {campo.area && <p className="text-sm text-gray-600">📏 {campo.area}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCampoActivo(campo.id)}
                      className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                        campo.activo
                          ? 'bg-red-500 text-white hover:bg-red-600'
                          : 'bg-green-500 text-white hover:bg-green-600'
                      }`}
                    >
                      {campo.activo ? 'Deshabilitar' : 'Habilitar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowFieldManager(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Historial Completo */}
      {showHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-60">
          <div className="bg-white rounded-2xl w-full max-w-7xl mx-4 shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  Historial Completo de Envíos
                </h3>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Cerrar historial"
                  title="Cerrar"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-4">
                  <Filter className="w-5 h-5 text-gray-600" />
                  <label htmlFor="filter-campo" className="text-sm font-medium text-gray-700">Campo:</label>
                  <select
                    id="filter-campo"
                    value={filterCampo}
                    onChange={(e) => setFilterCampo(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    aria-label="Filtrar por campo"
                    title="Seleccionar campo para filtrar"
                  >
                    <option value="">Todos los campos</option>
                    {campos.map((campo) => (
                      <option key={campo.id} value={campo.codigo}>
                        {campo.codigo} - {campo.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-4">
                  <Calendar className="w-5 h-5 text-gray-600" />
                  <label htmlFor="filter-fecha" className="text-sm font-medium text-gray-700">Fecha:</label>
                  <input
                    id="filter-fecha"
                    type="date"
                    value={filterFecha}
                    onChange={(e) => setFilterFecha(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    aria-label="Filtrar por fecha"
                    title="Seleccionar fecha para filtrar"
                  />
                </div>
              </div>
              {(filterCampo || filterFecha) && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterCampo('');
                      setFilterFecha('');
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Limpiar Filtros
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {(() => {
                  let filtered = materialData;
                  if (filterCampo) filtered = filtered.filter(m => m.codigoCampo === filterCampo);
                  if (filterFecha) filtered = filtered.filter(m => m.fechaEnvio === filterFecha);
                  return filtered.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 text-lg">No hay envíos registrados{filterCampo ? ' para este campo' : ''}</p>
                    </div>
                  ) : (
                    filtered.map((record) => (
                    <div key={record.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="p-3 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg">
                              <Package className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">{record.variedad}</h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>{record.fechaEnvio}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <Package className="w-4 h-4" />
                                  <span>Campo: {record.codigoCampo}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">N° Jabas</p>
                            <p className="text-lg font-semibold text-gray-900">{record.numJabas}</p>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">KG Brutos</p>
                            <p className="text-lg font-semibold text-gray-900">{record.kgBrutos.toLocaleString()}</p>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">KG Empacados</p>
                            <p className="text-lg font-semibold text-blue-700">{record.kgEmpacados.toLocaleString()}</p>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">KG Netos</p>
                            <p className="text-lg font-semibold text-green-700">{record.kgNetos.toLocaleString()}</p>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">KG Descarte</p>
                            <p className="text-lg font-semibold text-red-700">{record.kgDescarte.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowHistory(false);
                              handleEdit(record);
                            }}
                            className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                          >
                            <Edit2 className="w-4 h-4" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(record.id)}
                            className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                    ))
                  );
                })()}
              </div>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-t border-gray-200">
              {(() => {
                let filtered = materialData;
                if (filterCampo) filtered = filtered.filter(m => m.codigoCampo === filterCampo);
                if (filterFecha) filtered = filtered.filter(m => m.fechaEnvio === filterFecha);
                return (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow">
                      <p className="text-sm text-gray-600 mb-1">Total Envíos</p>
                      <p className="text-xl font-bold text-green-600">{filtered.length}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <p className="text-sm text-gray-600 mb-1">Total Jabas</p>
                      <p className="text-xl font-bold text-blue-600">{filtered.reduce((sum, r) => sum + r.numJabas, 0)}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <p className="text-sm text-gray-600 mb-1">Total KG Brutos</p>
                      <p className="text-xl font-bold text-orange-600">{filtered.reduce((sum, r) => sum + r.kgBrutos, 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <p className="text-sm text-gray-600 mb-1">Total KG Netos</p>
                      <p className="text-xl font-bold text-yellow-600">{filtered.reduce((sum, r) => sum + r.kgNetos, 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <p className="text-sm text-gray-600 mb-1">Promedio KG/Jaba</p>
                      <p className="text-xl font-bold text-purple-600">
                        {filtered.length > 0 ? Math.round((filtered.reduce((sum, r) => sum + r.kgNetos, 0) / filtered.reduce((sum, r) => sum + r.numJabas, 0)) * 100) / 100 : 0}
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaterialControl;
