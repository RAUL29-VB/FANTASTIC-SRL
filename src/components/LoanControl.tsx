import React, { useState } from 'react';
import { HandCoins, TrendingUp, TrendingDown, Plus, X, Calendar, DollarSign, User, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Payment {
  id: number;
  fecha: string;
  monto: number;
  nota?: string;
}

interface Loan {
  id: number;
  fecha: string;
  tipo: 'prestado' | 'recibido';
  persona: string;
  monto: number;
  montoRestante: number;
  moneda: 'soles' | 'dolares';
  descripcion: string;
  estado: 'pendiente' | 'en_progreso' | 'pagado';
  pagos: Payment[];
}

const LoanControl = () => {
  const [loans, setLoans] = useState<Loan[]>([
    {
      id: 1,
      fecha: '2025-01-15',
      tipo: 'recibido',
      persona: 'Juan Pérez',
      monto: 5000,
      montoRestante: 2000,
      moneda: 'soles',
      descripcion: 'Préstamo para capital de trabajo',
      estado: 'en_progreso',
      pagos: [
        { id: 1, fecha: '2025-02-01', monto: 1500, nota: 'Primer pago' },
        { id: 2, fecha: '2025-02-15', monto: 1500, nota: 'Segundo pago' }
      ]
    },
    {
      id: 2,
      fecha: '2025-01-20',
      tipo: 'prestado',
      persona: 'María García',
      monto: 3000,
      montoRestante: 3000,
      moneda: 'soles',
      descripcion: 'Préstamo personal',
      estado: 'pendiente',
      pagos: []
    }
  ]);

  const [showLoanForm, setShowLoanForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<number | null>(null);

  const getTodayDate = () => {
    const peruDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Lima' }));
    return `${peruDate.getFullYear()}-${String(peruDate.getMonth() + 1).padStart(2, '0')}-${String(peruDate.getDate()).padStart(2, '0')}`;
  };

  const [newLoan, setNewLoan] = useState({
    fecha: getTodayDate(),
    tipo: 'recibido' as 'prestado' | 'recibido',
    persona: '',
    monto: '',
    moneda: 'soles' as 'soles' | 'dolares',
    descripcion: ''
  });

  const [newPayment, setNewPayment] = useState({
    fecha: getTodayDate(),
    monto: '',
    nota: ''
  });

  const handleLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const monto = parseFloat(newLoan.monto);
    const newRecord: Loan = {
      id: loans.length > 0 ? Math.max(...loans.map(l => l.id)) + 1 : 1,
      fecha: newLoan.fecha,
      tipo: newLoan.tipo,
      persona: newLoan.persona,
      monto,
      montoRestante: monto,
      moneda: newLoan.moneda,
      descripcion: newLoan.descripcion,
      estado: 'pendiente',
      pagos: []
    };
    setLoans([...loans, newRecord]);
    setNewLoan({
      fecha: getTodayDate(),
      tipo: 'recibido',
      persona: '',
      monto: '',
      moneda: 'soles',
      descripcion: ''
    });
    setShowLoanForm(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoanId) return;

    const paymentAmount = parseFloat(newPayment.monto);
    const paymentData: Payment = {
      id: 0,
      fecha: newPayment.fecha,
      monto: paymentAmount,
      nota: newPayment.nota
    };

    setLoans(loans.map(loan => {
      if (loan.id === selectedLoanId) {
        const newMontoRestante = loan.montoRestante - paymentAmount;
        const payment: Payment = {
          ...paymentData,
          id: loan.pagos.length > 0 ? Math.max(...loan.pagos.map(p => p.id)) + 1 : 1
        };
        return {
          ...loan,
          montoRestante: Math.max(0, newMontoRestante),
          estado: newMontoRestante <= 0 ? 'pagado' : 'en_progreso',
          pagos: [...loan.pagos, payment]
        };
      }
      return loan;
    }));

    setNewPayment({ fecha: getTodayDate(), monto: '', nota: '' });
    setShowPaymentForm(false);
    setSelectedLoanId(null);
  };

  const stats = {
    totalPrestado: loans.filter(l => l.tipo === 'prestado').reduce((sum, l) => sum + l.montoRestante, 0),
    totalRecibido: loans.filter(l => l.tipo === 'recibido').reduce((sum, l) => sum + l.montoRestante, 0),
    totalPrestamos: loans.length,
    prestamosActivos: loans.filter(l => l.estado !== 'pagado').length
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 border border-yellow-200 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Pendiente
        </span>;
      case 'en_progreso':
        return <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> En Progreso
        </span>;
      case 'pagado':
        return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" /> Pagado
        </span>;
    }
  };

  React.useEffect(() => {
    if (showLoanForm || showPaymentForm) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showLoanForm, showPaymentForm]);

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <HandCoins className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">Control de Préstamos</h1>
              <p className="text-indigo-100">Gestión de préstamos y pagos</p>
            </div>
          </div>
          <button
            onClick={() => setShowLoanForm(true)}
            className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors duration-200 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nuevo Préstamo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Prestado (Por Cobrar)</p>
              <p className="text-3xl font-bold text-red-600">S/ {stats.totalPrestado.toLocaleString()}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Recibido (Por Pagar)</p>
              <p className="text-3xl font-bold text-green-600">S/ {stats.totalRecibido.toLocaleString()}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-indigo-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Préstamos</p>
              <p className="text-3xl font-bold text-indigo-600">{stats.totalPrestamos}</p>
            </div>
            <HandCoins className="w-8 h-8 text-indigo-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Préstamos Activos</p>
              <p className="text-3xl font-bold text-blue-600">{stats.prestamosActivos}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-blue-500" />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {loans.map((loan) => (
          <div key={loan.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-lg ${loan.tipo === 'prestado' ? 'bg-red-500' : 'bg-green-500'}`}>
                    {loan.tipo === 'prestado' ? <TrendingDown className="w-6 h-6 text-white" /> : <TrendingUp className="w-6 h-6 text-white" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{loan.descripcion}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{loan.persona}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{loan.fecha}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${loan.tipo === 'prestado' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                    {loan.tipo === 'prestado' ? 'PRESTADO' : 'RECIBIDO'}
                  </span>
                  {getEstadoBadge(loan.estado)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Monto Original</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {loan.moneda === 'soles' ? 'S/' : '$'} {loan.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Monto Restante</p>
                  <p className={`text-lg font-semibold ${loan.montoRestante === 0 ? 'text-green-600' : 'text-orange-600'}`}>
                    {loan.moneda === 'soles' ? 'S/' : '$'} {loan.montoRestante.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Pagos Realizados</p>
                  <p className="text-lg font-semibold text-blue-600">{loan.pagos.length}</p>
                </div>
              </div>

              {loan.pagos.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Historial de Pagos</h4>
                  <div className="space-y-2">
                    {loan.pagos.map((pago) => (
                      <div key={pago.id} className="bg-blue-50 p-3 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {loan.moneda === 'soles' ? 'S/' : '$'} {pago.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                          </p>
                          {pago.nota && <p className="text-xs text-gray-600">{pago.nota}</p>}
                        </div>
                        <span className="text-xs text-gray-500">{pago.fecha}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {loan.estado !== 'pagado' && (
                <button
                  onClick={() => {
                    setSelectedLoanId(loan.id);
                    setShowPaymentForm(true);
                  }}
                  className="w-full px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Registrar Pago
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showLoanForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[9999]" onClick={(e) => e.target === e.currentTarget && setShowLoanForm(false)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <HandCoins className="w-6 h-6 text-indigo-600" />
                </div>
                Nuevo Préstamo
              </h3>
              <button type="button" onClick={() => setShowLoanForm(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100" title="Cerrar formulario">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleLoanSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={newLoan.fecha}
                    onChange={(e) => setNewLoan({...newLoan, fecha: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Seleccionar fecha del préstamo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <select
                    value={newLoan.tipo}
                    onChange={(e) => setNewLoan({...newLoan, tipo: e.target.value as 'prestado' | 'recibido'})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Seleccionar tipo de préstamo"
                  >
                    <option value="recibido">💰 Recibido (Me prestaron)</option>
                    <option value="prestado">📤 Prestado (Yo presté)</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Persona</label>
                <input
                  type="text"
                  required
                  value={newLoan.persona}
                  onChange={(e) => setNewLoan({...newLoan, persona: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Nombre de la persona"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newLoan.monto}
                    onChange={(e) => setNewLoan({...newLoan, monto: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="5000.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
                  <select
                    value={newLoan.moneda}
                    onChange={(e) => setNewLoan({...newLoan, moneda: e.target.value as 'soles' | 'dolares'})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Seleccionar moneda"
                  >
                    <option value="soles">S/ Soles</option>
                    <option value="dolares">$ Dólares</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  required
                  value={newLoan.descripcion}
                  onChange={(e) => setNewLoan({...newLoan, descripcion: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows={3}
                  placeholder="Motivo del préstamo"
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowLoanForm(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-300 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  Crear Préstamo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPaymentForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[9999]" onClick={(e) => e.target === e.currentTarget && setShowPaymentForm(false)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                Registrar Pago
              </h3>
              <button type="button" onClick={() => setShowPaymentForm(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100" title="Cerrar formulario">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Pago</label>
                <input
                  type="date"
                  required
                  value={newPayment.fecha}
                  onChange={(e) => setNewPayment({...newPayment, fecha: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  title="Seleccionar fecha de pago"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto del Pago</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newPayment.monto}
                  onChange={(e) => setNewPayment({...newPayment, monto: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="1000.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nota (Opcional)</label>
                <textarea
                  value={newPayment.nota}
                  onChange={(e) => setNewPayment({...newPayment, nota: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={2}
                  placeholder="Información adicional del pago"
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowPaymentForm(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-300 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  Registrar Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanControl;
