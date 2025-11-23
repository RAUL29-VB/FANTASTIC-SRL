import { useState } from 'react';
import { useToast } from './Toast';
import jsPDF from 'jspdf';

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
  kilos: number;
  tarifaKilo: number;
  total: number;
  observaciones?: string;
  pagado: boolean;
  fechaPago?: string;
  montoPagado?: number;
  saldoPendiente?: number;
  metodoPago?: 'efectivo' | 'yape' | 'plin' | 'transferencia';
  codigoOperacion?: string;
}

const PaymentSummary = () => {
  const { showToast, ToastContainer } = useToast();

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
      kilos: 45.5,
      tarifaKilo: 1.0,
      total: 45.5,
      observaciones: 'Cosecha de la mañana',
      pagado: true,
      fechaPago: new Date().toISOString().split('T')[0],
      montoPagado: 45.5,
      saldoPendiente: 0
    },
    {
      id: 2,
      empleadoId: 4,
      empleadoNombre: 'Ana Lucía Torres Vega',
      fecha: new Date().toISOString().split('T')[0],
      kilos: 38.2,
      tarifaKilo: 1.0,
      total: 38.2,
      observaciones: '',
      pagado: false,
      saldoPendiente: 38.2
    },
    {
      id: 3,
      empleadoId: 2,
      empleadoNombre: 'María Elena González López',
      fecha: '2025-07-24',
      kilos: 52.0,
      tarifaKilo: 1.0,
      total: 52.0,
      observaciones: 'Día muy productivo',
      pagado: false,
      saldoPendiente: 52.0
    }
  ]);

  const [selectedEmployeeForPayment, setSelectedEmployeeForPayment] = useState<Employee | null>(null);
  const [harvestDateFrom] = useState<string>('');
  const [harvestDateTo] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'withDebts'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [globalDateFrom, setGlobalDateFrom] = useState<string>('');
  const [globalDateTo, setGlobalDateTo] = useState<string>('');
  const [customPaymentAmount, setCustomPaymentAmount] = useState<string>('');
  const [customPaymentObs, setCustomPaymentObs] = useState<string>('');
  const [showCustomPayment, setShowCustomPayment] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'yape' | 'plin' | 'transferencia'>('efectivo');
  const [operationCode, setOperationCode] = useState<string>('');

  const getEmployeeHarvestSummary = (employeeId: number, dateFrom?: string, dateTo?: string) => {
    let records = harvestRecords.filter(record => record.empleadoId === employeeId);
    
    if (dateFrom) {
      records = records.filter(record => record.fecha >= dateFrom);
    }
    if (dateTo) {
      records = records.filter(record => record.fecha <= dateTo);
    }

    const totalKilos = records.reduce((sum, record) => sum + record.kilos, 0);
    const totalAmount = records.reduce((sum, record) => sum + record.total, 0);
    const totalPaid = records.reduce((sum, record) => sum + (record.montoPagado || 0), 0);
    const totalPending = records.reduce((sum, record) => sum + (record.saldoPendiente || 0), 0);

    return {
      records: records.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()),
      totalDays: records.length,
      totalKilos,
      totalAmount,
      totalPaid,
      totalPending,
      hasUnpaidRecords: records.some(r => !r.pagado)
    };
  };

  const payEmployeeComplete = (employeeId: number, dateFrom?: string, dateTo?: string) => {
    const today = new Date().toISOString().split('T')[0];
    
    setHarvestRecords(prev => prev.map(record => {
      const shouldUpdate = record.empleadoId === employeeId && 
                          (!dateFrom || record.fecha >= dateFrom) &&
                          (!dateTo || record.fecha <= dateTo) &&
                          !record.pagado;
      
      if (shouldUpdate) {
        return {
          ...record,
          pagado: true,
          fechaPago: today,
          montoPagado: record.total,
          saldoPendiente: 0,
          metodoPago: paymentMethod,
          codigoOperacion: paymentMethod !== 'efectivo' ? operationCode : undefined
        };
      }
      return record;
    }));

    showToast('✅ Pago completado exitosamente', 'success');
    setOperationCode('');
  };

  const payCustomAmount = () => {
    const amount = parseFloat(customPaymentAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('❌ Ingrese un monto válido', 'error');
      return;
    }

    if (paymentMethod !== 'efectivo' && !operationCode.trim()) {
      showToast('❌ Ingrese el código de operación', 'error');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    let remaining = amount;
    
    setHarvestRecords(prev => prev.map(record => {
      if (record.empleadoId === selectedEmployeeForPayment?.id && !record.pagado && remaining > 0) {
        const pendiente = record.saldoPendiente || record.total;
        
        if (remaining >= pendiente) {
          remaining -= pendiente;
          return {
            ...record,
            pagado: true,
            fechaPago: today,
            montoPagado: record.total,
            saldoPendiente: 0,
            observaciones: customPaymentObs || record.observaciones,
            metodoPago: paymentMethod,
            codigoOperacion: paymentMethod !== 'efectivo' ? operationCode : undefined
          };
        } else {
          const newPagado = (record.montoPagado || 0) + remaining;
          const newPendiente = record.total - newPagado;
          remaining = 0;
          return {
            ...record,
            montoPagado: newPagado,
            saldoPendiente: newPendiente,
            observaciones: customPaymentObs || record.observaciones,
            metodoPago: paymentMethod,
            codigoOperacion: paymentMethod !== 'efectivo' ? operationCode : undefined
          };
        }
      }
      return record;
    }));

    showToast(`✅ Pago de S/.${amount.toFixed(2)} registrado exitosamente`, 'success');
    setCustomPaymentAmount('');
    setCustomPaymentObs('');
    setOperationCode('');
    setShowCustomPayment(false);
  };

  const downloadPDF = () => {
    if (!selectedEmployeeForPayment) return;

    const doc = new jsPDF();
    const summary = getEmployeeHarvestSummary(selectedEmployeeForPayment.id, harvestDateFrom, harvestDateTo);
    
    // Header con degradado naranja
    doc.setFillColor(255, 140, 0);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('FANTASTIC SRL', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('Resumen de Pagos - Cosecha', 105, 25, { align: 'center' });
    
    doc.setFontSize(9);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-PE')} ${new Date().toLocaleTimeString('es-PE')}`, 105, 33, { align: 'center' });
    
    // Información del empleado
    doc.setTextColor(0, 0, 0);
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(15, 45, 180, 25, 3, 3, 'F');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL EMPLEADO', 20, 53);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nombre: ${selectedEmployeeForPayment.nombre} ${selectedEmployeeForPayment.apellidos}`, 20, 60);
    doc.text(`DNI: ${selectedEmployeeForPayment.dni}`, 20, 66);
    
    // Resumen financiero con cajas de colores
    const boxY = 78;
    const boxWidth = 35;
    const boxHeight = 20;
    
    // Total Deuda - Azul
    doc.setFillColor(59, 130, 246);
    doc.roundedRect(15, boxY, boxWidth, boxHeight, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('Total Deuda', 17, boxY + 5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`S/.${summary.totalAmount.toFixed(2)}`, 17, boxY + 12);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(`${summary.totalDays} días`, 17, boxY + 17);
    
    // Total Pagado - Verde
    doc.setFillColor(34, 197, 94);
    doc.roundedRect(53, boxY, boxWidth, boxHeight, 2, 2, 'F');
    doc.setFontSize(8);
    doc.text('Total Pagado', 55, boxY + 5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`S/.${summary.totalPaid.toFixed(2)}`, 55, boxY + 12);
    
    // Total Pendiente - Rojo
    doc.setFillColor(239, 68, 68);
    doc.roundedRect(91, boxY, boxWidth, boxHeight, 2, 2, 'F');
    doc.setFontSize(8);
    doc.text('Total Pendiente', 93, boxY + 5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`S/.${summary.totalPending.toFixed(2)}`, 93, boxY + 12);
    
    // Total Kilos - Naranja
    doc.setFillColor(249, 115, 22);
    doc.roundedRect(129, boxY, boxWidth, boxHeight, 2, 2, 'F');
    doc.setFontSize(8);
    doc.text('Total Kilos', 131, boxY + 5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${summary.totalKilos.toFixed(1)} kg`, 131, boxY + 12);
    
    // Tarifa - Morado
    doc.setFillColor(168, 85, 247);
    doc.roundedRect(167, boxY, boxWidth, boxHeight, 2, 2, 'F');
    doc.setFontSize(8);
    doc.text('Tarifa/Kilo', 169, boxY + 5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`S/.${(selectedEmployeeForPayment.tarifaKilo || 0).toFixed(2)}`, 169, boxY + 12);
    
    // Tabla de registros
    let y = 108;
    doc.setTextColor(0, 0, 0);
    doc.setFillColor(255, 140, 0);
    doc.rect(15, y, 180, 8, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Fecha', 18, y + 5.5);
    doc.text('Kilos', 45, y + 5.5);
    doc.text('Pagado', 68, y + 5.5);
    doc.text('Pendiente', 95, y + 5.5);
    doc.text('Estado', 128, y + 5.5);
    doc.text('Observaciones', 155, y + 5.5);
    
    y += 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    
    summary.records.forEach((record, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      // Fila alternada
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(15, y - 4, 180, 7, 'F');
      }
      
      doc.setTextColor(0, 0, 0);
      doc.text(new Date(record.fecha).toLocaleDateString('es-PE'), 18, y);
      doc.text(`${record.kilos} kg`, 45, y);
      doc.text(`S/.${(record.montoPagado || 0).toFixed(2)}`, 68, y);
      doc.text(`S/.${(record.saldoPendiente || 0).toFixed(2)}`, 95, y);
      
      // Estado con color
      if (record.pagado) {
        doc.setTextColor(34, 197, 94);
        doc.text('Pagado', 128, y);
      } else {
        doc.setTextColor(239, 68, 68);
        doc.text('Pendiente', 128, y);
      }
      
      doc.setTextColor(100, 100, 100);
      const obs = record.observaciones || '-';
      doc.text(obs.substring(0, 30), 155, y);
      
      y += 7;
    });
    
    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFillColor(245, 245, 245);
      doc.rect(0, 285, 210, 12, 'F');
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(8);
      doc.text('FANTASTIC SRL - Sistema de Gestión de Cosecha', 105, 291, { align: 'center' });
      doc.text(`Página ${i} de ${pageCount}`, 190, 291, { align: 'right' });
    }
    
    doc.save(`Resumen_${selectedEmployeeForPayment.nombre}_${selectedEmployeeForPayment.apellidos}_${new Date().toISOString().split('T')[0]}.pdf`);
    showToast('✅ PDF descargado exitosamente', 'success');
  };

  const getGlobalSummary = (dateFrom?: string, dateTo?: string) => {
    let records = harvestRecords;
    
    if (dateFrom) {
      records = records.filter(record => record.fecha >= dateFrom);
    }
    if (dateTo) {
      records = records.filter(record => record.fecha <= dateTo);
    }

    const totalDebts = records.reduce((sum, record) => sum + record.total, 0);
    const totalPaid = records.reduce((sum, record) => sum + (record.montoPagado || 0), 0);
    const totalPending = records.reduce((sum, record) => sum + (record.saldoPendiente || 0), 0);

    return { totalDebts, totalPaid, totalPending };
  };

  const getFilteredEmployees = () => {
    let filtered = employees.filter(emp => emp.tipoTrabajo === 'kilo' && emp.activo);

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(emp => 
        emp.nombre.toLowerCase().includes(search) ||
        emp.apellidos.toLowerCase().includes(search) ||
        emp.dni.includes(search)
      );
    }

    if (filterType === 'withDebts') {
      filtered = filtered.filter(emp => {
        const summary = getEmployeeHarvestSummary(emp.id, globalDateFrom, globalDateTo);
        return summary.totalPending > 0;
      });
    }

    return filtered;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      <ToastContainer />
      
      <div className="bg-gradient-to-r from-orange-600 to-yellow-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Resumen de Pagos</h1>
              <p className="text-orange-100">Control de pagos por empleado - FANTASTIC SRL</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {!selectedEmployeeForPayment ? (
          <div>
            {(() => {
              const globalSummary = getGlobalSummary(globalDateFrom, globalDateTo);
              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium opacity-90">💰 Total de Deudas</h4>
                    </div>
                    <p className="text-3xl font-bold">S/.{globalSummary.totalDebts.toFixed(2)}</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium opacity-90">✅ Total Pagado</h4>
                    </div>
                    <p className="text-3xl font-bold">S/.{globalSummary.totalPaid.toFixed(2)}</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-xl shadow-lg text-white">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium opacity-90">⏳ Total Pendiente</h4>
                    </div>
                    <p className="text-3xl font-bold">S/.{globalSummary.totalPending.toFixed(2)}</p>
                  </div>
                </div>
              );
            })()}

            <div className="bg-white p-6 rounded-xl shadow-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">🔍 Buscar</label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Nombre, apellido o DNI"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📊 Filtrar por</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as 'all' | 'withDebts')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    title="Filtrar empleados"
                  >
                    <option value="all">Todos los empleados</option>
                    <option value="withDebts">Solo con deudas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📅 Desde</label>
                  <input
                    type="date"
                    value={globalDateFrom}
                    onChange={(e) => setGlobalDateFrom(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    title="Seleccionar fecha desde"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📅 Hasta</label>
                  <input
                    type="date"
                    value={globalDateTo}
                    onChange={(e) => setGlobalDateTo(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    title="Seleccionar fecha hasta"
                  />
                </div>
              </div>
              {(searchTerm || globalDateFrom || globalDateTo || filterType === 'withDebts') && (
                <div className="mt-4">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setGlobalDateFrom('');
                      setGlobalDateTo('');
                      setFilterType('all');
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                  >
                    🗑️ Limpiar Filtros
                  </button>
                </div>
              )}
            </div>

            <h3 className="text-lg font-semibold text-gray-700 mb-4">Seleccionar Empleado Cosechador</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getFilteredEmployees().map(employee => {
                  const summary = getEmployeeHarvestSummary(employee.id, globalDateFrom, globalDateTo);
                  return (
                    <div
                      key={employee.id}
                      onClick={() => setSelectedEmployeeForPayment(employee)}
                      className="bg-gradient-to-r from-orange-50 to-yellow-50 p-6 rounded-xl border border-orange-200 cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-r from-orange-500 to-yellow-600 flex items-center justify-center text-white font-bold text-lg">
                          {employee.nombre.charAt(0)}{employee.apellidos.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{employee.nombre} {employee.apellidos}</h4>
                          <p className="text-sm text-gray-600">DNI: {employee.dni}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Total Registros:</span>
                          <span className="font-medium">{summary.totalDays}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Total Kilos:</span>
                          <span className="font-medium">{summary.totalKilos.toFixed(1)} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Saldo Pendiente:</span>
                          <span className={`font-bold ${summary.totalPending > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            S/.{summary.totalPending.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      {summary.hasUnpaidRecords && (
                        <div className="mt-3 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium text-center">
                          Tiene pagos pendientes
                        </div>
                      )}
                    </div>
                  );
                })
              }
            </div>
            {getFilteredEmployees().length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg">No se encontraron empleados con los filtros aplicados</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedEmployeeForPayment(null)}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  ← Volver
                </button>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-r from-orange-500 to-yellow-600 flex items-center justify-center text-white font-bold text-lg">
                    {selectedEmployeeForPayment.nombre.charAt(0)}{selectedEmployeeForPayment.apellidos.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {selectedEmployeeForPayment.nombre} {selectedEmployeeForPayment.apellidos}
                    </h3>
                    <p className="text-gray-600">DNI: {selectedEmployeeForPayment.dni}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={downloadPDF}
                className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all duration-300 flex items-center gap-2"
              >
                📄 Descargar PDF
              </button>
            </div>



            {(() => {
              const summary = getEmployeeHarvestSummary(selectedEmployeeForPayment.id, harvestDateFrom, harvestDateTo);
              return (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                      <h4 className="text-sm font-medium text-blue-700">Días Trabajados</h4>
                      <p className="text-2xl font-bold text-blue-900">{summary.totalDays}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                      <h4 className="text-sm font-medium text-green-700">Total Kilos</h4>
                      <p className="text-2xl font-bold text-green-900">{summary.totalKilos.toFixed(1)} kg</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
                      <h4 className="text-sm font-medium text-orange-700">Total a Pagar</h4>
                      <p className="text-2xl font-bold text-orange-900">S/.{summary.totalAmount.toFixed(2)}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                      <h4 className="text-sm font-medium text-red-700">Saldo Pendiente</h4>
                      <p className="text-2xl font-bold text-red-900">S/.{summary.totalPending.toFixed(2)}</p>
                    </div>
                  </div>

                  {summary.hasUnpaidRecords && (
                    <>
                      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-semibold text-yellow-800">💰 Opciones de Pago</h4>
                            <p className="text-yellow-700 mt-1">
                              <strong>Total pendiente:</strong> S/.{summary.totalPending.toFixed(2)}
                            </p>
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setShowCustomPayment(!showCustomPayment)}
                              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-all duration-300"
                            >
                              💵 Pago Personalizado
                            </button>
                            <button
                              onClick={() => {
                                if (paymentMethod !== 'efectivo' && !operationCode.trim()) {
                                  showToast('❌ Ingrese el código de operación', 'error');
                                  return;
                                }
                                if (confirm(`¿Confirmar pago completo de S/.${summary.totalPending.toFixed(2)} a ${selectedEmployeeForPayment.nombre}?`)) {
                                  payEmployeeComplete(selectedEmployeeForPayment.id, harvestDateFrom, harvestDateTo);
                                }
                              }}
                              className="bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-all duration-300"
                            >
                              💰 Pagar Todo
                            </button>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-lg">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">💳 Método de Pago</label>
                            <select
                              value={paymentMethod}
                              onChange={(e) => setPaymentMethod(e.target.value as 'efectivo' | 'yape' | 'plin' | 'transferencia')}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              title="Seleccionar método de pago"
                            >
                              <option value="efectivo">💵 Efectivo</option>
                              <option value="yape">📱 Yape</option>
                              <option value="plin">📲 Plin</option>
                              <option value="transferencia">🏦 Transferencia</option>
                            </select>
                          </div>
                          {paymentMethod !== 'efectivo' && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">🔢 Código de Operación</label>
                              <input
                                type="text"
                                value={operationCode}
                                onChange={(e) => setOperationCode(e.target.value)}
                                placeholder="Ingrese código"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {showCustomPayment && (
                        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 mb-6">
                          <h4 className="text-lg font-semibold text-purple-800 mb-4">💵 Pago Personalizado (Adelanto)</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Monto a Pagar</label>
                              <input
                                type="number"
                                step="0.01"
                                value={customPaymentAmount}
                                onChange={(e) => setCustomPaymentAmount(e.target.value)}
                                placeholder="0.00"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Observaciones</label>
                              <input
                                type="text"
                                value={customPaymentObs}
                                onChange={(e) => setCustomPaymentObs(e.target.value)}
                                placeholder="Adelanto, pago parcial, etc."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                              />
                            </div>
                          </div>
                          <div className="flex gap-3 mt-4">
                            <button
                              onClick={payCustomAmount}
                              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-all duration-300"
                            >
                              ✅ Confirmar Pago
                            </button>
                            <button
                              onClick={() => {
                                setShowCustomPayment(false);
                                setCustomPaymentAmount('');
                                setCustomPaymentObs('');
                              }}
                              className="bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-all duration-300"
                            >
                              ❌ Cancelar
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse bg-white rounded-xl overflow-hidden shadow-lg">
                      <thead>
                        <tr className="bg-gradient-to-r from-gray-100 to-gray-200">
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">📅 Fecha</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">👷 Tipo</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">⚖️ Kilos</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">💵 Tarifa</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">💰 Total</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">💵 Pagado</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">⏳ Pendiente</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">📊 Estado</th>
                          <th className="border border-gray-300 px-4 py-4 text-left text-sm font-bold text-gray-700">💳 Método</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.records.map((record) => (
                          <tr 
                            key={record.id} 
                            className={`transition-all duration-300 ${
                              record.pagado 
                                ? 'bg-green-50 hover:bg-green-100' 
                                : 'bg-white hover:bg-gray-50'
                            }`}
                          >
                            <td className="border border-gray-300 px-4 py-4 text-sm font-bold text-gray-800">
                              {new Date(record.fecha).toLocaleDateString('es-PE')}
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                selectedEmployeeForPayment.tipoTrabajo === 'kilo' 
                                  ? 'bg-orange-100 text-orange-800' 
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {selectedEmployeeForPayment.tipoTrabajo === 'kilo' ? '⚖️ Kilo' : '📅 Día'}
                              </span>
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              <span className="font-semibold">{record.kilos} kg</span>
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm text-gray-700">
                              S/.{record.tarifaKilo.toFixed(2)}/kg
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              <span className="font-bold text-lg text-green-700">S/.{record.total.toFixed(2)}</span>
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              <span className="font-semibold text-green-600">S/.{(record.montoPagado || 0).toFixed(2)}</span>
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              <span className="font-semibold text-red-600">S/.{(record.saldoPendiente || 0).toFixed(2)}</span>
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              <span className={`px-3 py-2 rounded-full text-xs font-bold ${
                                record.pagado 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {record.pagado ? '✅ Pagado' : '❌ Pendiente'}
                              </span>
                            </td>
                            <td className="border border-gray-300 px-4 py-4 text-sm">
                              {record.metodoPago ? (
                                <div>
                                  <span className="font-medium">
                                    {record.metodoPago === 'efectivo' ? '💵 Efectivo' : 
                                     record.metodoPago === 'yape' ? '📱 Yape' : 
                                     record.metodoPago === 'plin' ? '📲 Plin' : '🏦 Transferencia'}
                                  </span>
                                  {record.codigoOperacion && (
                                    <div className="text-xs text-gray-500">Op: {record.codigoOperacion}</div>
                                  )}
                                  {record.observaciones && (
                                    <div className="text-xs text-gray-600 mt-1 italic">📝 {record.observaciones}</div>
                                  )}
                                </div>
                              ) : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {summary.records.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No se encontraron registros para este empleado en el período seleccionado.
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSummary;