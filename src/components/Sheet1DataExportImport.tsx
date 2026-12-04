import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Info,
  CheckCircle2,
  Building2,
  Ship,
  Anchor,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react';
import { ReferenceData, TenderMaster } from '../types/pccl';
import { CYLINDER_CAPACITY_MT, CYLINDERS_PER_CONTAINER } from '../lib/calculations';

interface Sheet1Props {
  isAdmin: boolean;
  referenceData: ReferenceData;
  onUpdateReferenceData: (updated: ReferenceData) => void;
  onOpenAddTenderModal: (existing?: TenderMaster) => void;
  onNotify?: (message: string) => void;
}

export const Sheet1DataExportImport: React.FC<Sheet1Props> = ({
  isAdmin,
  referenceData,
  onUpdateReferenceData,
  onOpenAddTenderModal,
  onNotify,
}) => {
  const [activeListTab, setActiveListTab] = useState<'suppliers' | 'shippingLines' | 'vessels' | 'clearanceTypes'>('suppliers');
  const [newListItem, setNewListItem] = useState('');
  const [listError, setListError] = useState('');

  const handleDeleteTender = (tenderNo: string) => {
    if (!isAdmin) return;
    onUpdateReferenceData({
      ...referenceData,
      tenders: referenceData.tenders.filter((t) => t.tenderNo !== tenderNo),
    });
    onNotify?.(`✓ Tender "${tenderNo}" deleted successfully.`);
  };

  const handleAddListItem = (category: 'suppliers' | 'shippingLines' | 'vessels' | 'clearanceTypes') => {
    if (!isAdmin) return;
    const trimmed = newListItem.trim();
    if (!trimmed) return;
    setListError('');
    if (referenceData[category].includes(trimmed)) {
      setListError(`"${trimmed}" already exists in the list.`);
      return;
    }
    onUpdateReferenceData({
      ...referenceData,
      [category]: [...referenceData[category], trimmed],
    });
    setNewListItem('');
    onNotify?.(`✓ "${trimmed}" added to reference list.`);
  };

  const handleDeleteListItem = (category: 'suppliers' | 'shippingLines' | 'vessels' | 'clearanceTypes', item: string) => {
    if (!isAdmin) return;
    onUpdateReferenceData({
      ...referenceData,
      [category]: referenceData[category].filter((x) => x !== item),
    });
    onNotify?.(`✓ "${item}" removed from reference list.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Technical Constants */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                Sheet 3 · Master Reference & Configuration
              </span>
              <span className="text-xs text-slate-500">Paranthan Chemicals Company Limited</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Data for Export Import Data Sheet
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Authoritative tender master registry and reference lists powering dropdown validation across import and export sheets.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => onOpenAddTenderModal()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Tender</span>
            </button>
          )}
        </div>

        {/* Technical Standard Specifications */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 block text-[11px]">Chemical Product</span>
            <span className="font-semibold text-slate-800">Liquid Chlorine (Cl₂)</span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 block text-[11px]">Cylinder Capacity</span>
            <span className="font-semibold text-slate-800">900 kg (0.9 Metric Ton)</span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 block text-[11px]">Container Packing</span>
            <span className="font-semibold text-slate-800">14 Cylinders / Container</span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 block text-[11px]">Standard Container Payload</span>
            <span className="font-semibold text-slate-800">12.6 MT Liquid Chlorine</span>
          </div>
        </div>
      </div>

      {/* Tender Master Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              Tender Master Registry
            </h3>
            <p className="text-xs text-slate-500">
              Mandatory fields: Tender Number, LC Number, Total Tender Quantity MT, Supplier, Tender Type.
            </p>
          </div>
          <div className="text-xs text-slate-500">
            Total Tenders Registered: <strong className="text-slate-800">{referenceData.tenders.length}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/90 text-slate-700 font-semibold border-b border-slate-200">
                <th className="py-3 px-4">Tender Number</th>
                <th className="py-3 px-4">LC Number</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Tender Type</th>
                <th className="py-3 px-4 text-right">Tender MT</th>
                <th className="py-3 px-4 text-right">Equiv. Cylinders</th>
                <th className="py-3 px-4 text-right">Equiv. Containers</th>
                <th className="py-3 px-4">Contract Dates</th>
                {isAdmin && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {referenceData.tenders.map((tender) => {
                const equivCylinders = Math.round((tender.totalQuantityMT / CYLINDER_CAPACITY_MT) * 100) / 100;
                const equivContainers = Math.round((equivCylinders / CYLINDERS_PER_CONTAINER) * 100) / 100;
                const isFractional = equivContainers % 1 !== 0;

                return (
                  <tr key={tender.tenderNo} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {tender.tenderNo}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {tender.lcNo || <span className="text-red-500 italic">Missing LC</span>}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {tender.supplier}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          tender.tenderType === 'Company Cylinders'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {tender.tenderType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                      {tender.totalQuantityMT.toFixed(1)} MT
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      {equivCylinders} cyl
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      <span className={isFractional ? 'text-amber-600 font-semibold' : 'text-slate-800'}>
                        {equivContainers} cont
                      </span>
                      {isFractional && (
                        <span className="block text-[10px] text-amber-600 font-sans">
                          (Fractional: {Math.ceil(equivContainers)} operational)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[11px] font-mono leading-relaxed">
                      <div><span className="text-slate-400 font-sans">LC Open:</span> {tender.lcOpenDate || tender.contractDate || 'N/A'}</div>
                      <div><span className="text-slate-400 font-sans">LC Exp:</span> {tender.lcExpiryDate || 'N/A'}</div>
                      <div><span className="text-slate-400 font-sans">Last Ship:</span> {tender.lastShipmentDate || 'N/A'}</div>
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => onOpenAddTenderModal(tender)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit Tender"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteTender(tender.tenderNo)}
                          className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Delete Tender"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {referenceData.tenders.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 9 : 8} className="py-12 text-center text-slate-500 bg-slate-50/60">
                    <FileSpreadsheet className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="font-semibold text-slate-800">No tender contracts in master registry</p>
                    {isAdmin && (
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        Click <strong className="text-blue-600 font-semibold cursor-pointer" onClick={() => onOpenAddTenderModal()}>"+ Add New Tender"</strong> to register your first contract.
                      </p>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reference Lookup Lists (Suppliers, Shipping Lines, Vessels, Clearance Types) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Reference Lookup Lists (Dropdown Sources)
            </h3>
            <p className="text-xs text-slate-500">
              These lists populate the selectable options when logging import and export shipments.
            </p>
          </div>

          {/* Segmented controls */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium">
            <button
              onClick={() => setActiveListTab('suppliers')}
              className={`px-3 py-1.5 rounded-md transition ${
                activeListTab === 'suppliers' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Suppliers ({referenceData.suppliers.length})
            </button>
            <button
              onClick={() => setActiveListTab('shippingLines')}
              className={`px-3 py-1.5 rounded-md transition ${
                activeListTab === 'shippingLines' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shipping Lines ({referenceData.shippingLines.length})
            </button>
            <button
              onClick={() => setActiveListTab('vessels')}
              className={`px-3 py-1.5 rounded-md transition ${
                activeListTab === 'vessels' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vessels ({referenceData.vessels.length})
            </button>
            <button
              onClick={() => setActiveListTab('clearanceTypes')}
              className={`px-3 py-1.5 rounded-md transition ${
                activeListTab === 'clearanceTypes' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clearance Types ({referenceData.clearanceTypes.length})
            </button>
          </div>
        </div>

        {/* List Content and Add Input */}
        <div className="space-y-4">
          {isAdmin && (
            <>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newListItem}
                  onChange={(e) => {
                    setNewListItem(e.target.value);
                    setListError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddListItem(activeListTab);
                  }}
                  placeholder={`Add new ${activeListTab.replace(/([A-Z])/g, ' $1').toLowerCase()} entry...`}
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => handleAddListItem(activeListTab)}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to List</span>
                </button>
              </div>
              {listError && (
                <p className="text-[11px] text-red-600 font-medium">{listError}</p>
              )}
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {referenceData[activeListTab].map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 group hover:border-slate-300"
              >
                <span className="truncate">{item}</span>
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteListItem(activeListTab, item)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 transition"
                    title="Remove from list"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
