import React, { useState, useEffect } from 'react';
import { X, Save, ArrowUpFromLine, AlertTriangle } from 'lucide-react';
import { ExportShipment, ReferenceData, TenderType } from '../types/pccl';

interface AddExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (shipment: ExportShipment) => void;
  referenceData: ReferenceData;
  existingShipment?: ExportShipment;
}

export const AddExportModal: React.FC<AddExportModalProps> = ({
  isOpen,
  onClose,
  onSave,
  referenceData,
  existingShipment,
}) => {
  const [tenderNo, setTenderNo] = useState('');
  const [lcNo, setLcNo] = useState('');
  const [supplier, setSupplier] = useState('');
  const [tenderType, setTenderType] = useState<TenderType>('Company Cylinders');
  const [movementDescription, setMovementDescription] = useState('');
  const [vessel, setVessel] = useState('');
  const [voyage, setVoyage] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [containersQuantity, setContainersQuantity] = useState<number>(10);
  const [containerNumbers, setContainerNumbers] = useState('');
  const [blNo, setBlNo] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [shippingLine, setShippingLine] = useState('');
  const [clearingBillReceivedDate, setClearingBillReceivedDate] = useState('');
  const [clearingBillSubmitDate, setClearingBillSubmitDate] = useState('');
  const [pcclLorryTrips, setPcclLorryTrips] = useState<number>(10);
  const [fricStatus, setFricStatus] = useState<'Completed' | 'Pending' | 'Under Review'>('Completed');
  const [clearancePayment, setClearancePayment] = useState<'Done' | 'Pending'>('Done');
  const [remarks, setRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleTenderChange = (selectedNo: string) => {
    setTenderNo(selectedNo);
    const matched = referenceData.tenders.find((t) => t.tenderNo === selectedNo);
    if (matched) {
      setLcNo(matched.lcNo);
      setSupplier(matched.supplier);
      setTenderType(matched.tenderType);
      if (matched.tenderType === 'Company Cylinders') {
        setMovementDescription(`Dispatch of PCCL-owned empty cylinders to ${matched.supplier} for filling`);
      } else {
        setMovementDescription(`Return of empty supplier-owned cylinders back to ${matched.supplier}`);
      }
    }
  };

  useEffect(() => {
    if (existingShipment) {
      setTenderNo(existingShipment.tenderNo);
      setLcNo(existingShipment.lcNo);
      setSupplier(existingShipment.supplier);
      setTenderType(existingShipment.tenderType);
      setMovementDescription(existingShipment.movementDescription);
      setVessel(existingShipment.vessel);
      setVoyage(existingShipment.voyage);
      setDepartureDate(existingShipment.departureDate);
      setContainersQuantity(existingShipment.containersQuantity);
      setContainerNumbers(existingShipment.containerNumbers);
      setBlNo(existingShipment.blNo);
      setInvoiceNo(existingShipment.invoiceNo);
      setShippingLine(existingShipment.shippingLine);
      setClearingBillReceivedDate(existingShipment.clearingBillReceivedDate);
      setClearingBillSubmitDate(existingShipment.clearingBillSubmitDate);
      setPcclLorryTrips(existingShipment.pcclLorryTrips);
      setFricStatus(existingShipment.fricStatus);
      setClearancePayment(existingShipment.clearancePayment || 'Done');
      setRemarks(existingShipment.remarks || '');
    } else {
      const firstTender = referenceData.tenders[0];
      if (firstTender) {
        setTenderNo(firstTender.tenderNo);
        setLcNo(firstTender.lcNo);
        setSupplier(firstTender.supplier);
        setTenderType(firstTender.tenderType);
        setMovementDescription(
          firstTender.tenderType === 'Company Cylinders'
            ? `Dispatch of PCCL-owned empty cylinders to ${firstTender.supplier} for filling`
            : `Return of empty supplier-owned cylinders back to ${firstTender.supplier}`
        );
      }
      setVessel(referenceData.vessels[0] || 'MV SSL Brahmaputra');
      setVoyage('V.039W');
      setDepartureDate(new Date().toISOString().slice(0, 10));
      setContainersQuantity(10);
      setContainerNumbers('');
      setBlNo('');
      setInvoiceNo('');
      setShippingLine(referenceData.shippingLines[0] || 'Maersk Line');
      setClearingBillReceivedDate('');
      setClearingBillSubmitDate('');
      setPcclLorryTrips(10);
      setFricStatus('Completed');
      setClearancePayment('Done');
      setRemarks('');
    }
    setErrorMsg('');
  }, [existingShipment, referenceData, isOpen]);

  if (!isOpen) return null;

  const cylindersQuantity = containersQuantity * 14;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!tenderNo) {
      setErrorMsg('Please select a tender.');
      return;
    }
    if (containersQuantity <= 0) {
      setErrorMsg('Please specify at least 1 container.');
      return;
    }

    const payload: ExportShipment = {
      id: existingShipment ? existingShipment.id : `EXP-${Date.now()}`,
      tenderNo,
      lcNo,
      supplier,
      tenderType,
      movementDescription,
      vessel,
      voyage,
      departureDate,
      containersQuantity: Number(containersQuantity),
      cylindersQuantity,
      containerNumbers,
      blNo: blNo.trim(),
      invoiceNo: invoiceNo.trim(),
      shippingLine,
      clearingBillReceivedDate,
      clearingBillSubmitDate,
      pcclLorryTrips: Number(pcclLorryTrips),
      fricStatus,
      clearancePayment,
      remarks,
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ArrowUpFromLine className="w-4 h-4 text-emerald-600" />
              {existingShipment ? 'Edit Export Shipment' : 'Log Empty Cylinder Export Shipment'}
            </h3>
            <p className="text-xs text-slate-500">
              Tracks PCCL empty dispatch (Company Cylinders) or supplier return (Suppliers Cylinders).
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {referenceData.tenders.length === 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Notice:</strong> No tender contracts are registered yet. Please register a tender in Sheet 1 (Data for Export Import) before submitting export shipments.
              </span>
            </div>
          )}

          {/* Section 1: Tender Details */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
              1. Tender Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tender No *</label>
                <select
                  value={tenderNo}
                  onChange={(e) => handleTenderChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-mono font-bold"
                >
                  {referenceData.tenders.length === 0 && (
                    <option value="">-- No Tenders Registered --</option>
                  )}
                  {referenceData.tenders.map((t) => (
                    <option key={t.tenderNo} value={t.tenderNo}>
                      {t.tenderNo} ({t.tenderType})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">LC No</label>
                <input
                  type="text"
                  readOnly
                  value={lcNo}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 font-mono text-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Supplier</label>
                <input
                  type="text"
                  readOnly
                  value={supplier}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Movement Purpose</label>
              <input
                type="text"
                value={movementDescription}
                onChange={(e) => setMovementDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Containers & Cylinders */}
          <div className="bg-emerald-50/50 p-3.5 rounded-lg border border-emerald-200 space-y-3">
            <span className="font-bold text-emerald-900 uppercase tracking-wider text-[10px] block">
              2. Container & Cylinder Quantification
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Containers Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={containersQuantity}
                  onChange={(e) => setContainersQuantity(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono font-bold text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Calculated Cylinders (14 × Cont)
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${cylindersQuantity} Cylinders (Empty)`}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg bg-emerald-100/60 font-mono font-bold text-emerald-950 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Container Numbers <span className="font-normal text-slate-400">(Comma-separated)</span>
              </label>
              <input
                type="text"
                value={containerNumbers}
                onChange={(e) => setContainerNumbers(e.target.value)}
                placeholder="e.g. TGHU4928172, CAIU8819203, FCIU2918340..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Section 3: Vessel & Departure */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vessel</label>
              <select
                value={vessel}
                onChange={(e) => setVessel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                {referenceData.vessels.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Voyage</label>
              <input
                type="text"
                value={voyage}
                onChange={(e) => setVoyage(e.target.value)}
                placeholder="e.g. V.039W"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Departure Date</label>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 4: Shipping Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">BL Number</label>
              <input
                type="text"
                value={blNo}
                onChange={(e) => setBlNo(e.target.value)}
                placeholder="e.g. MAEU-EXP-2023-01"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Invoice / Proforma No</label>
              <input
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                placeholder="e.g. PCCL/EXP/2023/01"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Shipping Line</label>
              <select
                value={shippingLine}
                onChange={(e) => setShippingLine(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                {referenceData.shippingLines.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">PCCL Lorry Trips</label>
              <input
                type="number"
                value={pcclLorryTrips}
                onChange={(e) => setPcclLorryTrips(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">FRIC Status</label>
              <select
                value={fricStatus}
                onChange={(e) => setFricStatus(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Clearence payment *</label>
              <select
                value={clearancePayment}
                onChange={(e) => setClearancePayment(e.target.value as 'Done' | 'Pending')}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold ${
                  clearancePayment === 'Done'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-800'
                }`}
              >
                <option value="Done">Done</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. First batch of empty cylinders dispatched to supplier..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
              <span>Saves immediately to export records and updates empty cylinder balances</span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{existingShipment ? 'Update & Save' : 'Save & Store Export Record'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
