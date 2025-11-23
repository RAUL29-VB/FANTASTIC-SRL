import { BarChart3, Users, Truck, Package, FileText, TrendingUp, Clock, Sparkles } from 'lucide-react';

interface DashboardProps {
  onSectionChange: (section: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onSectionChange }) => {
  const stats = [
    { icon: Users, label: 'Empleados Activos', value: '24', trend: '+2.5%', color: 'from-blue-500 to-cyan-500' },
    { icon: Truck, label: 'Aplicaciones Hoy', value: '8', trend: '+12%', color: 'from-green-500 to-emerald-500' },
    { icon: Package, label: 'Jabas en Stock', value: '1,250', trend: '-3%', color: 'from-purple-500 to-pink-500' },
    { icon: FileText, label: 'Facturas Pendientes', value: '15', trend: '+5%', color: 'from-orange-500 to-red-500' },
  ];

  const recentActivity = [
    { id: 1, type: 'fumigation', message: 'Aplicación completada en Campo A-15', time: '2 horas ago', color: 'bg-green-500' },
    { id: 2, type: 'attendance', message: 'Juan Pérez marcó entrada', time: '3 horas ago', color: 'bg-blue-500' },
    { id: 3, type: 'shipment', message: 'Envío de 200 kg materia prima', time: '4 horas ago', color: 'bg-purple-500' },
    { id: 4, type: 'invoice', message: 'Factura #001234 generada', time: '5 horas ago', color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-8 p-6">
      {/* Header with Animated Gradient */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 p-8 rounded-2xl text-white shadow-2xl animate-fade-in-down">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 grid-pattern"></div>
        </div>
        
        {/* Floating Sparkles */}
        <div className="absolute top-4 right-4 animate-float">
          <Sparkles className="w-8 h-8 text-yellow-300 opacity-70" />
        </div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="animate-fade-in-up">
            <h1 className="text-4xl font-bold mb-2 text-shadow-lg">FANTASTIC SRL</h1>
            <p className="text-blue-100 text-lg">Sistema de Gestión Integral</p>
          </div>
          <div className="text-right animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <p className="text-sm opacity-80">Último acceso</p>
            <p className="text-lg font-semibold">Hoy, 14:30</p>
          </div>
        </div>
      </div>

      {/* Stats Grid with Staggered Animation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="stagger-item glass-card p-6 rounded-xl shadow-lg hover-lift hover-shine cursor-pointer group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-lg shadow-md group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6 text-white animate-pulse" />
                </div>
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                  stat.trend.startsWith('+') 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-red-100 text-red-700 border border-red-200'
                }`}>
                  {stat.trend}
                </span>
              </div>
              <h3 className="text-gray-600 text-sm font-medium">{stat.label}</h3>
              <p className="text-3xl font-bold text-gray-900 mt-1 group-hover:scale-105 transition-transform duration-300">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Area with Shimmer Effect */}
        <div className="lg:col-span-2 glass-card p-6 rounded-xl shadow-lg animate-scale-in hover-lift-subtle">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600 animate-bounce-subtle" />
              Actividad Semanal
            </h2>
            <div className="px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-semibold rounded-full">
              En Vivo
            </div>
          </div>
          <div className="h-64 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-lg flex items-center justify-center relative overflow-hidden group">
            {/* Shimmer Effect */}
            <div className="absolute inset-0 shimmer-bg opacity-30"></div>
            
            {/* Content */}
            <div className="text-center relative z-10">
              <div className="relative inline-block">
                <TrendingUp className="w-16 h-16 text-blue-500 mx-auto mb-3 animate-float" />
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <p className="text-gray-700 font-semibold text-lg">Gráfico de actividades</p>
              <p className="text-sm text-gray-500 mt-1">Datos en tiempo real</p>
            </div>
          </div>
        </div>

        {/* Recent Activity with Animated Items */}
        <div className="glass-card p-6 rounded-xl shadow-lg animate-scale-in hover-lift-subtle" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Clock className="w-6 h-6 text-purple-600 animate-pulse" />
              Actividad Reciente
            </h2>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div 
                key={activity.id} 
                className="flex items-start space-x-3 p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg hover:from-blue-50 hover:to-purple-50 transition-all duration-300 cursor-pointer group border border-gray-100 hover:border-blue-200 hover:shadow-md"
                style={{ 
                  animation: 'fadeInUp 0.5s ease-out forwards',
                  animationDelay: `${0.3 + index * 0.1}s`,
                  opacity: 0
                }}
              >
                <div className={`w-2 h-2 ${activity.color} rounded-full mt-2 flex-shrink-0 animate-pulse`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 group-hover:text-blue-700 transition-colors">
                    {activity.message}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions with 3D Hover Effects */}
      <div className="glass-card p-6 rounded-xl shadow-lg animate-fade-in-up">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
          Acciones Rápidas
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Users, label: 'Registrar Asistencia', gradient: 'from-blue-500 to-blue-600', action: 'attendance' },
            { icon: Truck, label: 'Nueva Fumigación', gradient: 'from-green-500 to-green-600', action: 'fumigation' },
            { icon: Package, label: 'Agregar Material', gradient: 'from-purple-500 to-purple-600', action: 'material' },
            { icon: FileText, label: 'Crear Factura', gradient: 'from-orange-500 to-orange-600', action: 'invoices' },
          ].map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={() => onSectionChange(action.action)}
                className={`bg-gradient-to-br ${action.gradient} text-white p-5 rounded-xl transition-all duration-300 hover-3d hover-shine group relative overflow-hidden shadow-lg`}
                style={{ 
                  animation: 'scaleIn 0.5s ease-out forwards',
                  animationDelay: `${index * 0.1}s`,
                  opacity: 0
                }}
              >
                {/* Glow Effect on Hover */}
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                
                <Icon className="w-7 h-7 mx-auto mb-2 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-sm font-semibold block">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};


export default Dashboard