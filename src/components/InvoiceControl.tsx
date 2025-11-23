import React, { useState } from 'react';
import { FileText, DollarSign, Calendar, TrendingUp, Plus, X, ShoppingCart, ShoppingBag, Edit2, Trash2 } from 'lucide-react';

interface Invoice {
  id: number;
  fechaFactura: string;
  numeroFactura: string;
  tipo: 'venta' | 'compra';
  descripcion: string;
  montoTotal: number;
  moneda: 'soles' | 'dolares';
}

const InvoiceControl = () => {
  const [invoiceData, setInvoiceData] = useState<Invoice[]>([
    {
      id: 1,
      fechaFactura: '2025-07-24',
      numeroFactura: 'V001-00001234',
      tipo: 'venta',
      descripcion: 'Venta holantao premium - 3,480 kg',
      montoTotal: 31320.00,
      moneda: 'soles'
    },
    {
      id: 2,
      fechaFactura: '2025-07-23',
      numeroFactura: 'V001-00001235',
      tipo: 'venta',
      descripcion: 'Venta holantao export - 5,220 kg',
      montoTotal: 52200.00,
      moneda: 'soles'
    },
    {
      id: 3,
      fechaFactura: '2025-07-22',
      numeroFactura: 'C001-00000890',
      tipo: 'compra',
      descripcion: 'Compra fertilizante boro para holantao',
      montoTotal: 2850.00,
      moneda: 'soles'
    },
    {
      id: 4,
      fechaFactura: '2025-07-21',
      numeroFactura: 'V001-00001236',
      tipo: 'venta',
      descripcion: 'Venta holantao orgánico - 6,090 kg',
      montoTotal: 73080.00,
      moneda: 'soles'
    },
    {
      id: 5,
      fechaFactura: '2025-07-20',
      numeroFactura: 'C001-00000891',
      tipo: 'compra',
      descripcion: 'Compra pesticidas orgánicos para holantao',
      montoTotal: 4200.00,
      moneda: 'soles'
    }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const getTodayDate = () => {
    const peruDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Lima' }));
    const year = peruDate.getFullYear();
    const month = String(peruDate.getMonth() + 1).padStart(2, '0');
    const day = String(peruDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const [newInvoice, setNewInvoice] = useState({
    fechaFactura: getTodayDate(),
    numeroFactura: '',
    tipo: 'venta' as 'venta' | 'compra',
    descripcion: '',
    montoTotal: '',
    moneda: 'soles' as 'soles' | 'dolares'
  });



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      setInvoiceData(invoiceData.map(inv => 
        inv.id === editingId ? {
          ...inv,
          fechaFactura: newInvoice.fechaFactura,
          numeroFactura: newInvoice.numeroFactura,
          tipo: newInvoice.tipo,
          descripcion: newInvoice.descripcion,
          montoTotal: parseFloat(newInvoice.montoTotal),
          moneda: newInvoice.moneda
        } : inv
      ));
      setEditingId(null);
    } else {
      const newRecord: Invoice = {
        id: invoiceData.length > 0 ? Math.max(...invoiceData.map(i => i.id)) + 1 : 1,
        fechaFactura: newInvoice.fechaFactura,
        numeroFactura: newInvoice.numeroFactura,
        tipo: newInvoice.tipo,
        descripcion: newInvoice.descripcion,
        montoTotal: parseFloat(newInvoice.montoTotal),
        moneda: newInvoice.moneda
      };
      setInvoiceData([...invoiceData, newRecord]);
    }
    
    setNewInvoice({
      fechaFactura: getTodayDate(),
      numeroFactura: '',
      tipo: 'venta',
      descripcion: '',
      montoTotal: '',
      moneda: 'soles'
    });
    setShowForm(false);
  };

  const handleEdit = (invoice: Invoice) => {
    setNewInvoice({
      fechaFactura: invoice.fechaFactura,
      numeroFactura: invoice.numeroFactura,
      tipo: invoice.tipo,
      descripcion: invoice.descripcion,
      montoTotal: invoice.montoTotal.toString(),
      moneda: invoice.moneda
    });
    setEditingId(invoice.id);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('¿Estás seguro de eliminar esta factura?')) {
      setInvoiceData(invoiceData.filter(inv => inv.id !== id));
    }
  };

  React.useEffect(() => {
    if (showForm) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      if (!showForm && editingId) {
        setEditingId(null);
        setNewInvoice({
          fechaFactura: getTodayDate(),
          numeroFactura: '',
          tipo: 'venta',
          descripcion: '',
          montoTotal: '',
          moneda: 'soles'
        });
      }
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showForm]);

  const stats = {
    totalFacturas: invoiceData.length,
    montoTotalVentas: invoiceData.filter(f => f.tipo === 'venta').reduce((sum, f) => sum + f.montoTotal, 0),
    montoTotalCompras: invoiceData.filter(f => f.tipo === 'compra').reduce((sum, f) => sum + f.montoTotal, 0),
    promedioVenta: invoiceData.filter(f => f.tipo === 'venta').length > 0 ? 
      invoiceData.filter(f => f.tipo === 'venta').reduce((sum, f) => sum + f.montoTotal, 0) / 
      invoiceData.filter(f => f.tipo === 'venta').length : 0
  };

  const getTypeColor = (tipo: 'venta' | 'compra') => {
    return tipo === 'venta' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-blue-100 text-blue-700 border-blue-200';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">Control de Facturas</h1>
              <p className="text-purple-100">Facturas de holantao - FANTASTIC SRL</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-colors duration-200 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nueva Factura</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Facturas</p>
              <p className="text-3xl font-bold text-purple-600">{stats.totalFacturas}</p>
            </div>
            <FileText className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Ventas Total</p>
              <p className="text-3xl font-bold text-green-600">S/ {stats.montoTotalVentas.toLocaleString()}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Compras Total</p>
              <p className="text-3xl font-bold text-blue-600">S/ {stats.montoTotalCompras.toLocaleString()}</p>
            </div>
            <DollarSign className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Promedio Venta</p>
              <p className="text-3xl font-bold text-yellow-600">S/ {Math.round(stats.promedioVenta).toLocaleString()}</p>
            </div>
            <DollarSign className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="space-y-6">
        {invoiceData.map((invoice) => {
          const isVenta = invoice.tipo === 'venta';
          
          return (
            <div key={invoice.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-lg ${isVenta ? 'bg-green-500' : 'bg-blue-500'}`}>
                      {isVenta ? <ShoppingBag className="w-6 h-6 text-white" /> : <ShoppingCart className="w-6 h-6 text-white" />}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{invoice.descripcion}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{invoice.fechaFactura}</span>
                        </span>
                        <span>N° Factura: {invoice.numeroFactura}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(invoice.tipo)}`}>
                      {isVenta ? 'VENTA' : 'COMPRA'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Fecha Factura</p>
                    <p className="text-lg font-semibold text-gray-900">{invoice.fechaFactura}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">N° Factura</p>
                    <p className="text-lg font-semibold text-gray-900">{invoice.numeroFactura}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Monto Total</p>
                    <p className={`text-lg font-semibold ${invoice.tipo === 'venta' ? 'text-green-600' : 'text-blue-600'}`}>
                      {invoice.moneda === 'soles' ? 'S/' : '$'} {invoice.montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => handleEdit(invoice)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(invoice.id)}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[9999] animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <div 
            className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-4 shadow-2xl transform transition-all duration-300 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
                {editingId ? 'Editar Factura' : 'Nueva Factura'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                aria-label="Cerrar formulario de factura"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 relative z-[10001]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Factura</label>
                  <input
                    type="date"
                    required
                    value={newInvoice.fechaFactura}
                    onChange={(e) => setNewInvoice({...newInvoice, fechaFactura: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    aria-label="Fecha de la factura"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Factura</label>
                  <select
                    value={newInvoice.tipo}
                    onChange={(e) => setNewInvoice({...newInvoice, tipo: e.target.value as 'venta' | 'compra'})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    aria-label="Tipo de factura"
                  >
                    <option value="venta">🛒 Venta</option>
                    <option value="compra">🏪 Compra</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número de Factura</label>
                  <input
                    type="text"
                    required
                    value={newInvoice.numeroFactura}
                    onChange={(e) => setNewInvoice({...newInvoice, numeroFactura: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Ej: V001-00001234"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
                  <select
                    value={newInvoice.moneda}
                    onChange={(e) => setNewInvoice({...newInvoice, moneda: e.target.value as 'soles' | 'dolares'})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    aria-label="Tipo de moneda"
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
                  value={newInvoice.descripcion}
                  onChange={(e) => setNewInvoice({...newInvoice, descripcion: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={3}
                  placeholder="Ej: Venta holantao premium - 2,500 kg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monto Total ({newInvoice.moneda === 'soles' ? 'S/' : '$'})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newInvoice.montoTotal}
                  onChange={(e) => setNewInvoice({...newInvoice, montoTotal: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="25000.00"
                />
              </div>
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
                  className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <FileText className="w-5 h-5" />
                  {editingId ? 'Actualizar Factura' : 'Crear Factura'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceControl;
