import { useState } from 'react';
import { X, Users, Briefcase, Calendar, MapPin, Sparkles, TrendingUp } from 'lucide-react';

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

interface WorkReportProps {
  isOpen: boolean;
  onClose: () => void;
  attendanceData: AttendanceRecord[];
  campos: Campo[];
}

const WorkReport = ({ isOpen, onClose, attendanceData, campos }: WorkReportProps) => {
  const [filterCampo, setFilterCampo] = useState('');
  const [filterLabor, setFilterLabor] = useState('');
  const [filterFecha, setFilterFecha] = useState('');

  if (!isOpen) return null;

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
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-card rounded-2xl w-full max-w-7xl mx-4 shadow-2xl max-h-[90vh] overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 px-6 py-4 text-white">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 grid-pattern"></div>
          </div>
          <div className="absolute top-4 right-20 opacity-20">
            <Briefcase className="h-32 w-32 animate-float" />
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm animate-pulse">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Reporte de Trabajos por Campo</h2>
                <p className="text-blue-100 text-sm">Visualiza las labores realizadas en cada campo</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-white hover:bg-white/20 transition-all duration-300 p-2 rounded-xl hover-scale"
              title="Cerrar"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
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
                title="Filtrar por campo"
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
            <div className="mt-3 flex justify-between items-center">
              <p className="text-sm text-gray-600 font-medium">
                Mostrando {filtered.length} registro(s)
              </p>
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover-3d hover-shine transition-all duration-300 text-sm font-semibold shadow-lg"
              >
                Limpiar Filtros
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 animate-bounce">📋</div>
              <p className="text-gray-500 text-lg font-medium">No hay registros de trabajo con los filtros seleccionados</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedByLabor).map(([labor, records], groupIndex) => (
                <div
                  key={labor}
                  className="glass-card rounded-xl shadow-xl border-2 border-gray-200 overflow-hidden animate-fade-in-up"
                  style={{
                    animationDelay: `${groupIndex * 0.1}s`,
                    opacity: 0,
                    animation: 'fadeInUp 0.5s ease-out forwards',
                    animationDelay: `${groupIndex * 0.1}s`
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

        {/* Footer Stats */}
        <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Total Trabajadores', value: filtered.length, gradient: 'from-blue-500 to-cyan-500', icon: Users },
              { label: 'Labores Diferentes', value: Object.keys(groupedByLabor).length, gradient: 'from-purple-500 to-pink-500', icon: Briefcase },
              { label: 'Campos Trabajados', value: [...new Set(filtered.map(r => r.campoTrabajo))].length, gradient: 'from-green-500 to-emerald-500', icon: MapPin },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="glass-card p-4 rounded-xl hover-lift transition-all duration-300 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1 font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div className={`p-3 bg-gradient-to-br ${stat.gradient} rounded-lg shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkReport;
