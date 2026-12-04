import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { TenderMaster, TenderType, ReferenceData } from '../types/pccl';
import { CYLINDER_CAPACITY_MT, CYLINDERS_PER_CONTAINER } from '../lib/calculations';

interface AddTenderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tender: TenderMaster) => void;
  referenceData: ReferenceData;
  existingTender?: TenderMaster;
}

export const AddTenderModal: React.FC<AddTenderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  referenceData,
  existingTender,
}) => {
  const [tenderNo, setTenderNo] = useState('');
  const [lcNo, setLcNo] = useState('');
  const [totalQuantityMT, setTotalQuantityMT] = useState<number>(504);
  const [supplier, setSupplier] = useState('');
  const [tenderType, setTenderType] = useState<TenderType>('Company Cylinders');
  const [contractDate, setContractDate] = useState('');
  const [lcOpenDate, setLcOpenDate] = useState('');
  const [lcExpiryDate, setLcExpiryDate] = useState('');
  const [lastShipmentDate, setLastShipmentDate] = useState('');
  const [unitPriceUSD, setUnitPriceUSD] = useState<number>(720);
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (existingTender) {
      setTenderNo(existingTender.tenderNo);
      setLcNo(existingTender.lcNo);
      setTotalQuantityMT(existingTender.totalQuantityMT);
      setSupplier(existingTender.supplier);
      setTenderType(existingTender.tenderType);
      setContractDate(existingTender.contractDate);
      setLcOpenDate(existingTender.lcOpenDate || '');
      setLcExpiryDate(existingTender.lcExpiryDate || '');
      setLastShipmentDate(existingTender.lastShipmentDate || '');
      setUnitPriceUSD(existingTender.unitPriceUSD || 720);
      setDescription(existingTender.description || '');
    } else {
      setTenderNo('');
      setLcNo('');
      setTotalQuantityMT(504);
      setSupplier(referenceData.suppliers[0] || '');
      setTenderType('Company Cylinders');
      setContractDate(new Date().toISOString().slice(0, 10));
      setLcOpenDate(new Date().toISOString().slice(0, 10));
      setLcExpiryDate(new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10));
      setLastShipmentDate(new Date(Date.now() + 150 * 86400000).toISOString().slice(0, 10));
      setUnitPriceUSD(720);
      setDescription('');
    }
    setErrorMsg('');
  }, [existingTender, referenceData, isOpen]);

  if (!isOpen) return null;

  const equivCylinders = Math.round((totalQuantityMT / CYLINDER_CAPACITY_MT) * 100) / 100;
  const equivContainers = Math.round((equivCylinders / CYLINDERS_PER_CONTAINER) * 100) / 100;
  const isFractional = equivContainers % 1 !== 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!tenderNo.trim()) {
      setErrorMsg('Please enter a Tender Number.');
      return;
    }
    if (!lcNo.trim()) {
      setErrorMsg('Please enter an LC Number.');
      return;
    }
    if (totalQuantityMT <= 0) {
      setErrorMsg('Please enter a valid positive quantity in MT.');
      return;
    }

    onSave({
      tenderNo: tenderNo.trim(),
      lcNo: lcNo.trim(),
      totalQuantityMT: Number(totalQuantityMT),
      supplier,
      tenderType,
      contractDate,
      lcOpenDate,
      lcExpiryDate,
      lastShipmentDate,
      unitPriceUSD: Number(unitPriceUSD),
      description,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {existingTender ? 'Edit Tender Master' : 'Add New Tender to Master Registry'}
            </h3>
            <p className="text-xs text-slate-500">
              Paranthan Chemicals Company Limited (Supplies Department)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium">
              {errorMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tender Number * <span className="font-normal text-slate-400">(Identifier)</span>
              </label>
              <input
                type="text"
                required
                value={tenderNo}
                onChange={(e) => setTenderNo(e.target.value)}
                placeholder="e.g. PCCL/PROC/2024/CL-04"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                LC Number * <span className="font-normal text-slate-400">(Letter of Credit)</span>
              </label>
              <input
                type="text"
                required
                value={lcNo}
                onChange={(e) => setLcNo(e.target.value)}
                placeholder="e.g. LC/BOC/2024/5520"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Total Tender Quantity (Metric Tons) *
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={totalQuantityMT}
                onChange={(e) => setTotalQuantityMT(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 504.0"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tender Type *
              </label>
              <select
                value={tenderType}
                onChange={(e) => setTenderType(e.target.value as TenderType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-semibold"
              >
                <option value="Company Cylinders">Company Cylinders (PCCL-Owned)</option>
                <option value="Suppliers Cylinders">Suppliers Cylinders (Supplier-Owned)</option>
              </select>
            </div>
          </div>

          {/* Real-time calculated equivalent */}
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg text-slate-800">
            <span className="font-semibold block text-[11px] text-blue-900 mb-1">
              Automatic Standard Packaging Equivalents:
            </span>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div>
                Cylinders Equivalent (900 kg): <strong className="text-blue-950">{equivCylinders} Cyl</strong>
              </div>
              <div>
                Containers Equivalent (14 cyl): <strong className="text-blue-950">{equivContainers} Cont</strong>
              </div>
            </div>
            {isFractional && (
              <p className="mt-1 text-[10px] text-amber-700">
                Note: Non-integer container count requires {Math.ceil(equivContainers)} operational containers.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Supplier</label>
              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                {referenceData.suppliers.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unit Price (USD / MT)
              </label>
              <input
                type="number"
                step="0.01"
                value={unitPriceUSD}
                onChange={(e) => setUnitPriceUSD(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Contract Signed Date</label>
              <input
                type="date"
                value={contractDate}
                onChange={(e) => setContractDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">LC Open Date</label>
              <input
                type="date"
                value={lcOpenDate}
                onChange={(e) => setLcOpenDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">LC Expiry Date</label>
              <input
                type="date"
                value={lcExpiryDate}
                onChange={(e) => setLcExpiryDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Last Shipment Date</label>
              <input
                type="date"
                value={lastShipmentDate}
                onChange={(e) => setLastShipmentDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Remarks / Contract Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Contract for National Water Supply board requirements..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
              <span>Saves immediately to local storage and updates all 5 sheets</span>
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
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{existingTender ? 'Update & Save' : 'Save & Store Tender'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
