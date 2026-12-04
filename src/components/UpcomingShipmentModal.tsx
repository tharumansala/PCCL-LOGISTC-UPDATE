import React, { useState, useEffect } from 'react';
import {
  X,
  CalendarClock,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  AlertCircle,
  Clock,
  Ship,
  Info,
  Trash2,
} from 'lucide-react';
import {
  UpcomingShipment,
  ShipmentType,
  TenderPackagingType,
  ShipmentStatus,
  ModApprovalStatus,
  OblSentStatus,
} from '../types/upcomingShipment';
import { TenderMaster } from '../types/pccl';

interface UpcomingShipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (shipment: UpcomingShipment) => void;
  onDelete?: (id: string) => void;
  existingShipment?: UpcomingShipment;
  tenders?: TenderMaster[];
}

export const UpcomingShipmentModal: React.FC<UpcomingShipmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  existingShipment,
  tenders = [],
}) => {
  const [tenderNo, setTenderNo] = useState('');
  const [supplier, setSupplier] = useState('');
  const [tenderType, setTenderType] = useState<TenderPackagingType>('Company Cylinders');
  const [shipmentType, setShipmentType] = useState<ShipmentType>('Import');
  const [quantityMT, setQuantityMT] = useState<string>('50.4');
  const [cylindersCount, setCylindersCount] = useState<string>('56');
  const [containersCount, setContainersCount] = useState<string>('4');
  const [vessel, setVessel] = useState('');
  const [voyage, setVoyage] = useState('');
  const [shipmentDate, setShipmentDate] = useState('');
  const [status, setStatus] = useState<ShipmentStatus>('Upcoming');
  const [notes, setNotes] = useState('');

  // Conditional fields
  const [modApproval, setModApproval] = useState<ModApprovalStatus>('Pending');
  const [oblSent, setOblSent] = useState<OblSentStatus>('No');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingShipment) {
      setTenderNo(existingShipment.tenderNo || '');
      setSupplier(existingShipment.supplier || '');
      setTenderType(existingShipment.tenderType || 'Company Cylinders');
      setShipmentType(existingShipment.shipmentType || 'Import');
      setQuantityMT(existingShipment.quantityMT !== undefined ? String(existingShipment.quantityMT) : '0');
      setCylindersCount(existingShipment.cylindersCount !== undefined ? String(existingShipment.cylindersCount) : '0');
      setContainersCount(existingShipment.containersCount !== undefined ? String(existingShipment.containersCount) : '0');
      setVessel(existingShipment.vessel || '');
      setVoyage(existingShipment.voyage || '');
      setShipmentDate(existingShipment.shipmentDate || '');
      setStatus(existingShipment.status || 'Upcoming');
      setNotes(existingShipment.notes || '');

      if (existingShipment.shipmentType === 'Export') {
        setOblSent(existingShipment.oblSent === 'Yes' ? 'Yes' : 'No');
        setModApproval('N/A');
        setExpectedDeliveryDate('N/A');
      } else {
        setModApproval(existingShipment.modApproval === 'Done' ? 'Done' : 'Pending');
        setExpectedDeliveryDate(
          existingShipment.expectedDeliveryDate && existingShipment.expectedDeliveryDate !== 'N/A'
            ? existingShipment.expectedDeliveryDate
            : ''
        );
        setOblSent('N/A');
      }
    } else {
      // Defaults for brand new record with auto-selection from active tenders
      const defaultTender = tenders && tenders.length > 0 ? tenders[0] : null;
      if (defaultTender) {
        setTenderNo(defaultTender.tenderNo);
        setSupplier(defaultTender.supplier || '');
        setTenderType(defaultTender.tenderType || 'Company Cylinders');
      } else {
        setTenderNo('');
        setSupplier('');
        setTenderType('Company Cylinders');
      }
      setShipmentType('Import');
      setQuantityMT('50.4');
      setCylindersCount('56');
      setContainersCount('4');
      setVessel('');
      setVoyage('');
      setShipmentDate(new Date().toISOString().split('T')[0]);
      setStatus('Upcoming');
      setNotes('');
      setModApproval('Pending');
      setOblSent('N/A');
      setExpectedDeliveryDate('');
    }
    setErrors({});
  }, [existingShipment, isOpen, tenders]);

  // Handle Tender change & auto-populate supplier and tender type
  const handleTenderChange = (selectedNo: string) => {
    setTenderNo(selectedNo);
    const matched = tenders.find((t) => t.tenderNo === selectedNo);
    if (matched) {
      setSupplier(matched.supplier || '');
      setTenderType(matched.tenderType || 'Company Cylinders');
    }
  };

  // Handle shipment type change to automatically toggle conditional defaults
  const handleShipmentTypeChange = (newType: ShipmentType) => {
    setShipmentType(newType);
    if (newType === 'Export') {
      setOblSent('No');
      setModApproval('N/A');
      setExpectedDeliveryDate('N/A');
      if (quantityMT === '50.4') setQuantityMT('0');
    } else {
      setModApproval('Pending');
      setOblSent('N/A');
      if (expectedDeliveryDate === 'N/A') setExpectedDeliveryDate('');
      if (quantityMT === '0') setQuantityMT('50.4');
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!tenderNo.trim()) errs.tenderNo = 'Tender No. is required';
    if (!supplier.trim()) errs.supplier = 'Supplier is required';
    if (!vessel.trim()) errs.vessel = 'Vessel name is required';
    if (!voyage.trim()) errs.voyage = 'Voyage is required';
    if (!shipmentDate) errs.shipmentDate = 'Date is required';

    const q = parseFloat(quantityMT);
    if (isNaN(q) || q < 0) errs.quantityMT = 'Must be a valid positive number';

    const cyl = parseInt(cylindersCount, 10);
    if (isNaN(cyl) || cyl < 0) errs.cylindersCount = 'Must be a valid integer';

    const cont = parseInt(containersCount, 10);
    if (isNaN(cont) || cont < 0) errs.containersCount = 'Must be a valid integer';

    if (shipmentType === 'Import' && !expectedDeliveryDate) {
      errs.expectedDeliveryDate = 'Expected Delivery Date to Stores is required for imports';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const shipmentId = existingShipment?.id || `shipment-up-${Date.now()}`;
    const newRecord: UpcomingShipment = {
      id: shipmentId,
      tenderNo: tenderNo.trim(),
      supplier: supplier.trim(),
      tenderType,
      shipmentType,
      quantityMT: parseFloat(quantityMT) || 0,
      cylindersCount: parseInt(cylindersCount, 10) || 0,
      containersCount: parseInt(containersCount, 10) || 0,
      vessel: vessel.trim(),
      voyage: voyage.trim(),
      shipmentDate,
      modApproval: shipmentType === 'Export' ? 'N/A' : modApproval,
      oblSent: shipmentType === 'Import' ? 'N/A' : oblSent,
      expectedDeliveryDate: shipmentType === 'Export' ? 'N/A' : expectedDeliveryDate,
      status,
      notes: notes.trim(),
      createdAt: existingShipment?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(newRecord);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>{existingShipment ? 'Edit Upcoming Shipment' : 'Add Upcoming Shipment'}</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  Sheet 6
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Independent logistics shipment entry with conditional Import/Export fields
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Shipment Type Selector (Import vs Export) */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              4. Shipment Type (Drives Conditional Rules)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleShipmentTypeChange('Import')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  shipmentType === 'Import'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-xs ring-2 ring-blue-300'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <ArrowDownToLine className="w-4 h-4" />
                <span>Import (Liquid Chlorine)</span>
              </button>

              <button
                type="button"
                onClick={() => handleShipmentTypeChange('Export')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  shipmentType === 'Export'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs ring-2 ring-amber-300'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <ArrowUpFromLine className="w-4 h-4" />
                <span>Export (Empty Cylinders Return)</span>
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>
                {shipmentType === 'Import'
                  ? 'Import mode enables MOD Approval & Expected Delivery Date to Stores; OBL Sent is set to N/A.'
                  : 'Export mode enables OBL Sent tracking; MOD Approval and Expected Delivery Date are set to N/A.'}
              </span>
            </p>
          </div>

          {/* Row 1: Tender No (Dropdown with arrow) & Supplier (Auto-filled) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                1. Tender No. <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={tenderNo}
                  onChange={(e) => handleTenderChange(e.target.value)}
                  className={`w-full px-3 py-2 text-xs border rounded-lg font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white cursor-pointer ${
                    errors.tenderNo ? 'border-red-400 bg-red-50' : 'border-slate-300 text-slate-900'
                  }`}
                >
                  {(!tenders || tenders.length === 0) && (
                    <option value="">-- No Active Tenders Registered --</option>
                  )}
                  {tenders?.map((t) => (
                    <option key={t.tenderNo} value={t.tenderNo}>
                      {t.tenderNo} ({t.tenderType})
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Select from active registered tenders in Sheet 1.
              </p>
              {errors.tenderNo && <p className="text-[11px] text-red-600 mt-1">{errors.tenderNo}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  2. Supplier <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                  Auto-filled
                </span>
              </div>
              <input
                type="text"
                readOnly
                placeholder="Auto-filled from selected tender"
                value={supplier}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-100 text-slate-800 font-medium focus:outline-hidden"
              />
              {errors.supplier && <p className="text-[11px] text-red-600 mt-1">{errors.supplier}</p>}
            </div>
          </div>

          {/* Row 2: Tender Type (Auto-filled) & Initial Shipment Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  3. Tender Type (Packaging)
                </label>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                  Auto-filled
                </span>
              </div>
              <input
                type="text"
                readOnly
                value={tenderType}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-100 text-slate-800 font-semibold focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Shipment Status <span className="text-red-500">*</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ShipmentStatus)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white font-semibold"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="In Transit">In Transit</option>
                <option value="Overdue">Overdue</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Row 3: Quantities */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50/60 p-3 rounded-lg border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                5. Quantity (MT) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={quantityMT}
                onChange={(e) => setQuantityMT(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white ${
                  errors.quantityMT ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              />
              {errors.quantityMT && (
                <p className="text-[10px] text-red-600 mt-0.5">{errors.quantityMT}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                6. No. of Cylinders <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={cylindersCount}
                onChange={(e) => setCylindersCount(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white ${
                  errors.cylindersCount ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              />
              {errors.cylindersCount && (
                <p className="text-[10px] text-red-600 mt-0.5">{errors.cylindersCount}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                7. No. of Containers <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={containersCount}
                onChange={(e) => setContainersCount(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white ${
                  errors.containersCount ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              />
              {errors.containersCount && (
                <p className="text-[10px] text-red-600 mt-0.5">{errors.containersCount}</p>
              )}
            </div>
          </div>

          {/* Row 4: Vessel & Voyage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                8. Vessel <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Ship className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. MSC Lauren"
                  value={vessel}
                  onChange={(e) => setVessel(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden ${
                    errors.vessel ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                />
              </div>
              {errors.vessel && <p className="text-[11px] text-red-600 mt-1">{errors.vessel}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                9. Voyage <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. V.2604A"
                value={voyage}
                onChange={(e) => setVoyage(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-hidden ${
                  errors.voyage ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              />
              {errors.voyage && <p className="text-[11px] text-red-600 mt-1">{errors.voyage}</p>}
            </div>
          </div>

          {/* Row 5: Date (Arrival / Departure) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              10. Date ({shipmentType === 'Import' ? 'Arrival Date' : 'Departure Date'}){' '}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={shipmentDate}
              onChange={(e) => setShipmentDate(e.target.value)}
              className={`w-full px-3 py-2 text-xs border rounded-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-hidden ${
                errors.shipmentDate ? 'border-red-400 bg-red-50' : 'border-slate-300'
              }`}
            />
            {errors.shipmentDate && (
              <p className="text-[11px] text-red-600 mt-1">{errors.shipmentDate}</p>
            )}
          </div>

          {/* Conditional Fields Section */}
          <div className="pt-2 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <span>Conditional Fields ({shipmentType} Specific)</span>
            </h4>

            {shipmentType === 'Import' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-blue-50/50 p-3.5 rounded-lg border border-blue-200">
                <div>
                  <label className="block text-xs font-bold text-blue-900 mb-1">
                    11. MOD Approval (Import only) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={modApproval === 'N/A' ? 'Pending' : modApproval}
                    onChange={(e) => setModApproval(e.target.value as ModApprovalStatus)}
                    className="w-full px-3 py-2 text-xs border border-blue-300 rounded-lg bg-white font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Done">Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-blue-900 mb-1">
                    13. Expected Delivery Date to Stores <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={expectedDeliveryDate === 'N/A' ? '' : expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className={`w-full px-3 py-2 text-xs border rounded-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white ${
                      errors.expectedDeliveryDate ? 'border-red-400 bg-red-50' : 'border-blue-300'
                    }`}
                  />
                  {errors.expectedDeliveryDate && (
                    <p className="text-[10px] text-red-600 mt-1">{errors.expectedDeliveryDate}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50/50 p-3.5 rounded-lg border border-amber-200">
                <label className="block text-xs font-bold text-amber-900 mb-1">
                  12. OBL Sent (Export only) <span className="text-red-500">*</span>
                </label>
                <select
                  value={oblSent === 'N/A' ? 'No' : oblSent}
                  onChange={(e) => setOblSent(e.target.value as OblSentStatus)}
                  className="w-full sm:w-1/2 px-3 py-2 text-xs border border-amber-300 rounded-lg bg-white font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
                <p className="text-[11px] text-amber-700 mt-1">
                  MOD Approval and Expected Delivery Date to Stores are automatically set to N/A for exports.
                </p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Internal Logistics Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Add any customs, LC, port handling, or supplier remarks..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
            <div>
              {existingShipment && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(existingShipment.id);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                  title="Permanently delete this shipment from Sheet 6"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Shipment</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs hover:shadow transition flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{existingShipment ? 'Update Shipment' : 'Save Upcoming Shipment'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
