import React from 'react';
import { Home, Users, Truck, Package, Box, FileText, Menu, Scale, DollarSign, HandCoins, Briefcase, Sparkles } from 'lucide-react';

interface NavigationProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Navigation: React.FC<NavigationProps> = ({
  activeSection,
  onSectionChange,
  sidebarOpen,
  setSidebarOpen
}) => {
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'attendance', label: 'Asistencia', icon: Users },
    { id: 'workreport', label: 'Reporte Trabajos', icon: Briefcase },
    { id: 'harvest', label: 'Control Cosecha', icon: Scale },
    { id: 'payments', label: 'Resumen Pagos', icon: DollarSign },
    { id: 'fumigation', label: 'Fumigación', icon: Truck },
    { id: 'material', label: 'Materia Prima', icon: Package },
    { id: 'boxes', label: 'Control Jabas', icon: Box },
    { id: 'invoices', label: 'Facturas', icon: FileText },
    { id: 'loans', label: 'Préstamos', icon: HandCoins },
  ];

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="glass-strong p-3 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 hover-scale group"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="w-6 h-6 text-gray-700 group-hover:text-blue-600 transition-colors" />
        </button>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 animate-fade-in backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full glass-strong shadow-2xl z-50 transition-all duration-500 ease-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static
        w-64 flex flex-col
        ${sidebarOpen ? 'animate-slide-in-left' : ''}
      `}>
        {/* Header with Animated Logo */}
        <div className="p-6 border-b border-gray-200 border-opacity-50 flex-shrink-0 bg-gradient-to-br from-white/50 to-blue-50/50">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-purple-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 animate-gradient-shift group-hover:scale-110">
                <span className="text-white font-bold text-xl">F</span>
              </div>
              {/* Pulse Ring */}
              <div className="absolute inset-0 rounded-xl bg-blue-500 opacity-0 group-hover:opacity-20 animate-pulse"></div>
              {/* Sparkle Icon */}
              <div className="absolute -top-1 -right-1">
                <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">FANTASTIC</h1>
              <p className="text-sm text-gray-500 font-medium">SRL</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSectionChange(item.id);
                  setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden
                  ${isActive
                    ? 'bg-gradient-to-r from-blue-500 via-purple-600 to-blue-500 text-white shadow-lg scale-105 animate-gradient-shift'
                    : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-gray-900 hover:shadow-md hover-lift-subtle'
                  }
                `}
                style={{
                  animation: `fadeInUp 0.5s ease-out forwards`,
                  animationDelay: `${index * 0.05}s`,
                  opacity: 0
                }}
              >
                {/* Shine Effect */}
                {!isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                )}

                {/* Icon with Animation */}
                <div className={`relative ${isActive ? 'animate-pulse' : 'group-hover:scale-110 transition-transform duration-300'}`}>
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-blue-600'} transition-colors`} />
                  {isActive && (
                    <div className="absolute inset-0 bg-white rounded-full opacity-30 animate-ping"></div>
                  )}
                </div>

                {/* Label */}
                <span className="font-medium relative z-10">{item.label}</span>

                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute right-2 w-2 h-2 bg-white rounded-full animate-pulse"></div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 flex-shrink-0">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border border-gray-200 border-opacity-50 shadow-inner hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-center mb-2">
              <div className="w-8 h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
            </div>
            <p className="text-xs text-gray-600 text-center font-medium">
              Sistema de Gestión v1.0
            </p>
            <p className="text-xs text-gray-400 text-center mt-1">
              © 2025 FANTASTIC SRL
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;