import { useState } from 'react';
import { Filter, Users, Briefcase, Calendar, MapPin, X } from 'lucide-react';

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

const WorkReportPage = () => {
  const [campos] = useState<Campo[]>([
    { id: 1, codigo: 'HOL-A15', nombre: 'Campo Norte A15', ubicacion: 'Sector Norte', area: '2.5 ha', fechaCreacion: '2024-01-15', activo: true },
    { id: 2, codigo: 'HOL-B08', nombre: 'Campo Central B08', ubicacion: 'Sector Central', area: '3.2 ha', fechaCreacion: '2024-02-10', activo: true },
    { id: 3, codigo: 'HOL-C12', nombre: 'Campo Sur C12', ubicacion: 'Sector Sur', area: '1.8 ha', fechaCreacion: '2024-03-05', activo: true },
    { id: 4, codigo: 'HOL-D05', nombre: 'Campo Este D05', ubicacion: 'Sector Este', area: '4.1 ha', fechaCreacion: '2024-04-20', activo: false }
  ]);

  const [attendanceData] = useState<AttendanceRecord[]>([
    { id: 1, empleadoId: 1, nombre: 'Juan Carlos Pérez González', dni: '12345678', fecha: '2025-01-25', horaEntrada: '08:00', horaSalida: '17:30', estado: 'presente', firma: true, tipoTrabajoDia: 'dia', campoTrabajo: 'HOL-A15', laborDia: 'Amarar rafia' },
    { id: 2, empleadoId: 2, nombre: 'María Elena González López', dni: '23456789', fecha: '2025-01-25', horaEntrada: '08:15', estado: 'tardanza', firma: true, tipoTrabajoDia: 'kilo', campoTrabajo: 'HOL-A15', laborDia: 'Amarar rafia' },
    { id: 3, empleadoId: 3, nombre: 'Roberto Silva Martín', dni: '34567890', fecha: '2025-01-25', horaEntrada: '08:00', horaSalida: '17:00', estado: 'presente', firma: true, tipoTrabajoDia: 'dia', campoTrabajo: 'HOL-B08', laborDia: 'Llevar palos' },
    { id: 5, empleadoId: 5, nombre: 'Carlos Eduardo Ruiz Morales', dni: '56789012', fecha: '2025-01-25', horaEntrada: '07:45', estado: 'presente', firma: true, tipoTrabajoDia: 'dia', campoTrabajo: 'HOL-A15', laborDia: 'Desatar rafia' },
  ]);

  const [filterCampo, setFilterCampo] = useState('');
  const [filterLabor, setFilterLabor] = useState('');
  const [filterFecha, setFilterFecha] = useState('');

  const filtered = attendanceData.filter(record => {
    if (filterCampo && record.campoTrabajo !== filterCampo) return false;
    if (filterLabor && record.laborDia !== filterLabor) return false;
    if (filterFecha && record.fecha !== filterFecha) return false;
    return record.campoTrabajo && record.laborDia;
  });

  const laboresUnicas = [...new Set(attendanceData.map(r => r.laborDia).filter(Boolean))];

  const groupedByLabor = filtered.reduce((acc, record) => {
    const labor = record.laborDia || 'Sin especificar';
    if (!acc[labor]) acc[labor] = [];
    acc[labor].push(record);
    return acc;
  }, {} as Record<string, AttendanceRecord[]>);

  const clearFilters = () => {
    setFilterCampo('');
    setFilterLabor('');
    setFilterFecha('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute inset-0 dot-pattern"></div>
      </div>
      <div className="fixed inset-0 particles-bg pointer-events-none"></div>

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 text-white shadow-2xl animate-fade-in-down">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 grid-pattern"></div>
        </div>
        <div className="absolute top-4 right-20 opacity-20">
          <Briefcase className="h-32 w-32 animate-float" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm animate-pulse">
              <Briefcase className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Reporte de Trabajos por Campo</h1>
              <p className="text-blue-100">Visualiza las labores realizadas en cada campo</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="glass-card rounded-xl shadow-xl p-6 mb-8 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-blue-600 animate-pulse" />
            <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-600" />
                Campo
              </label>
              <select
                value={filterCampo}
                onChange={(e) => setFilterCampo(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl input-professional"
                title='filtrar por campo'
              >
                <option value="">Todos los campos</option>
                {campos.filter(c => c.activo).map((campo) => (
                  <option key={campo.id} value={campo.codigo}>
                    {campo.codigo} - {campo.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-purple-600" />
                Labor
              </label>
              <select
                value={filterLabor}
                onChange={(e) => setFilterLabor(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl input-professional"
                title="Filtrar por labor"
              >
                <option value="">Todas las labores</option>
                {laboresUnicas.map((labor) => (
                  <option key={labor} value={labor}>
                    {labor}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-600" />
                Fecha
              </label>
              <input
                type="date"
                value={filterFecha}
                onChange={(e) => setFilterFecha(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl input-professional"
                title='filtrar por fecha'
              />
            </div>
          </div>

          {(filterCampo || filterLabor || filterFecha) && (
            <div className="mt-4 flex justify-between items-center">
              <p className="text-sm text-gray-600 font-medium">
                Mostrando {filtered.length} registro(s)
              </p>
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover-3d hover-shine transition-all duration-300 text-sm font-semibold shadow-lg flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Limpiar Filtros
              </button>
            </div>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: 'Total Trabajadores', value: filtered.length, gradient: 'from-blue-500 to-cyan-500', icon: Users },
            { label: 'Labores Diferentes', value: Object.keys(groupedByLabor).length, gradient: 'from-purple-500 to-pink-500', icon: Briefcase },
            { label: 'Campos Trabajados', value: [...new Set(filtered.map(r => r.campoTrabajo))].length, gradient: 'from-green-500 to-emerald-500', icon: MapPin },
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
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-4 bg-gradient-to-br ${stat.gradient} rounded-xl shadow-lg`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Labor Cards */}
        {filtered.length === 0 ? (
          <div className="glass-card rounded-xl shadow-xl p-12 text-center animate-scale-in">
            <div className="text-6xl mb-4 animate-bounce">📋</div>
            <p className="text-gray-500 text-lg font-medium">No hay registros de trabajo con los filtros seleccionados</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByLabor).map(([labor, records], groupIndex) => (
              <div
                key={labor}
                className="glass-card rounded-xl shadow-xl overflow-hidden animate-fade-in-up"
                style={{
                  animation: 'fadeInUp 0.5s ease-out forwards',
                  animationDelay: `${groupIndex * 0.1}s`,
                  opacity: 0
                }}
              >
                <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-cyan-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-blue-600 animate-pulse" />
                      {labor}
                    </h3>
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg animate-pulse">
                      {records.length} trabajador{records.length !== 1 ? 'es' : ''}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Empleado</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Campo</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Fecha</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Entrada</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Salida</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Tipo</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {records.map((record, index) => (
                        <tr
                          key={record.id}
                          className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300"
                          style={{
                            animation: 'fadeInUp 0.5s ease-out forwards',
                            animationDelay: `${index * 0.05}s`,
                            opacity: 0
                          }}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-md hover:scale-110 transition-transform duration-300">
                                {record.nombre.split(' ').map(n => n[0]).join('').substring(0, 2)}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{record.nombre}</div>
                                <div className="text-sm text-gray-500">DNI: {record.dni}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                              {record.campoTrabajo}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.fecha}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.horaEntrada}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.horaSalida || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${record.tipoTrabajoDia === 'dia'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : 'bg-purple-100 text-purple-800 border-purple-200'
                              }`}>
                              {record.tipoTrabajoDia === 'dia' ? 'Por Día' : 'Por Kilo'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkReportPage;
