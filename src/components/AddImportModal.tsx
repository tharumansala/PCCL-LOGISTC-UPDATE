import React, { useState, useEffect } from 'react';
import { X, Save, AlertTriangle, ArrowDownToLine } from 'lucide-react';
import { ImportShipment, ReferenceData, TenderType } from '../types/pccl';
import { MT_PER_CONTAINER } from '../lib/calculations';

interface AddImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (shipment: ImportShipment) => void;
  referenceData: ReferenceData;
  existingShipment?: ImportShipment;
}

export const AddImportModal: React.FC<AddImportModalProps> = ({
  isOpen,
  onClose,
  onSave,
  referenceData,
  existingShipment,
}) => {
  const [tenderNo, setTenderNo] = useState('');
  const [lcNo, setLcNo] = useState('');
  const [lcDate, setLcDate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [tenderType, setTenderType] = useState<TenderType>('Company Cylinders');
  const [vessel, setVessel] = useState('');
  const [voyage, setVoyage] = useState('');
  const [arrivalDate, setArrivalDate] = useState('');
  const [quantityMT, setQuantityMT] = useState<number>(126.0);
  const [containersQuantity, setContainersQuantity] = useState<number>(10);
  const [containerNumbers, setContainerNumbers] = useState('');
  const [blNo, setBlNo] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceValueUSD, setInvoiceValueUSD] = useState<number>(90720);
  const [invoiceDate, setInvoiceDate] = useState('');
  const [cusdecNo, setCusdecNo] = useState('');
  const [cusdecDate, setCusdecDate] = useState('');
  const [customsDutyLKR, setCustomsDutyLKR] = useState<number>(1850000);
  const [doChargesLKR, setDoChargesLKR] = useState<number>(150000);
  const [shippingLine, setShippingLine] = useState('');
  const [clearanceType, setClearanceType] = useState('');
  const [grrNo, setGrrNo] = useState('');
  const [grrDate, setGrrDate] = useState('');
  const [clearingBillReceivedDate, setClearingBillReceivedDate] = useState('');
  const [clearingBillSubmitDate, setClearingBillSubmitDate] = useState('');
  const [pcclLorryTrips, setPcclLorryTrips] = useState<number>(10);
  const [originalDocsStatus, setOriginalDocsStatus] = useState<'Received' | 'Pending'>('Received');
  const [clearancePayment, setClearancePayment] = useState<'Done' | 'Pending'>('Pending');
  const [shippingGuarantee, setShippingGuarantee] = useState<'Cancelled' | 'Pending'>('Pending');
  const [containerDepositAmountLKR, setContainerDepositAmountLKR] = useState<number>(500000);
  const [containerDepositRefundDocsHandedOverDate, setContainerDepositRefundDocsHandedOverDate] = useState('');
  const [containerDepositRefundAmountLKR, setContainerDepositRefundAmountLKR] = useState<number>(500000);
  const [remarks, setRemarks] = useState('');
  const [unitPriceUSD, setUnitPriceUSD] = useState<number>(720);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle Tender change & auto-population
  const handleTenderChange = (selectedNo: string) => {
    setTenderNo(selectedNo);
    const matched = referenceData.tenders.find((t) => t.tenderNo === selectedNo);
    if (matched) {
      setLcNo(matched.lcNo);
      setSupplier(matched.supplier);
      setTenderType(matched.tenderType);
      const price = matched.unitPriceUSD || 0;
      setUnitPriceUSD(price);
      if (price > 0 && quantityMT > 0) {
        setInvoiceValueUSD(Math.round(quantityMT * price * 100) / 100);
      }
    }
  };

  // Handle MT change & auto-calculate containers + invoice value
  const handleQuantityMTChange = (val: number) => {
    setQuantityMT(val);
    if (val > 0) {
      const computedCont = Math.round((val / MT_PER_CONTAINER) * 10) / 10;
      setContainersQuantity(Math.round(computedCont));
      if (unitPriceUSD > 0) {
        setInvoiceValueUSD(Math.round(val * unitPriceUSD * 100) / 100);
      }
    }
  };

  useEffect(() => {
    if (existingShipment) {
      setTenderNo(existingShipment.tenderNo);
      setLcNo(existingShipment.lcNo);
      setLcDate(existingShipment.lcDate);
      setSupplier(existingShipment.supplier);
      setTenderType(existingShipment.tenderType);
      setVessel(existingShipment.vessel);
      setVoyage(existingShipment.voyage);
      setArrivalDate(existingShipment.arrivalDate);
      setQuantityMT(existingShipment.quantityMT);
      setContainersQuantity(existingShipment.containersQuantity);
      setContainerNumbers(existingShipment.containerNumbers);
      setBlNo(existingShipment.blNo);
      setInvoiceNo(existingShipment.invoiceNo);
      setInvoiceValueUSD(existingShipment.invoiceValueUSD);
      setInvoiceDate(existingShipment.invoiceDate);
      setCusdecNo(existingShipment.cusdecNo);
      setCusdecDate(existingShipment.cusdecDate);
      setCustomsDutyLKR(existingShipment.customsDutyLKR);
      setDoChargesLKR(existingShipment.doChargesLKR);
      setShippingLine(existingShipment.shippingLine);
      setClearanceType(existingShipment.clearanceType);
      setGrrNo(existingShipment.grrNo);
      setGrrDate(existingShipment.grrDate);
      setClearingBillReceivedDate(existingShipment.clearingBillReceivedDate);
      setClearingBillSubmitDate(existingShipment.clearingBillSubmitDate);
      setPcclLorryTrips(existingShipment.pcclLorryTrips);
      setOriginalDocsStatus(existingShipment.originalDocsStatus === 'Pending' ? 'Pending' : 'Received');
      setClearancePayment(existingShipment.clearancePayment || 'Pending');
      setShippingGuarantee(existingShipment.shippingGuarantee || 'Pending');
      setContainerDepositAmountLKR(existingShipment.containerDepositAmountLKR);
      setContainerDepositRefundDocsHandedOverDate(existingShipment.containerDepositRefundDocsHandedOverDate);
      setContainerDepositRefundAmountLKR(existingShipment.containerDepositRefundAmountLKR);
      setRemarks(existingShipment.remarks || '');
      const matched = referenceData.tenders.find((t) => t.tenderNo === existingShipment.tenderNo);
      setUnitPriceUSD(matched?.unitPriceUSD || 0);
    } else {
      const firstTender = referenceData.tenders[0];
      const initialPrice = firstTender?.unitPriceUSD || 720;
      const initialMT = 126.0;
      if (firstTender) {
        setTenderNo(firstTender.tenderNo);
        setLcNo(firstTender.lcNo);
        setSupplier(firstTender.supplier);
        setTenderType(firstTender.tenderType);
      }
      setUnitPriceUSD(initialPrice);
      setVessel(referenceData.vessels[0] || 'MV SSL Brahmaputra');
      setVoyage('V.042E');
      setArrivalDate(new Date().toISOString().slice(0, 10));
      setQuantityMT(initialMT);
      setContainersQuantity(10);
      setContainerNumbers('');
      setBlNo('');
      setInvoiceNo('');
      setInvoiceValueUSD(Math.round(initialMT * initialPrice * 100) / 100);
      setInvoiceDate(new Date().toISOString().slice(0, 10));
      setCusdecNo('');
      setCusdecDate(new Date().toISOString().slice(0, 10));
      setCustomsDutyLKR(1850000);
      setDoChargesLKR(150000);
      setShippingLine(referenceData.shippingLines[0] || 'Maersk Line');
      setClearanceType(referenceData.clearanceTypes[0] || 'Colombo Sea Port / Normal Customs Clearance');
      setGrrNo('');
      setGrrDate('');
      setClearingBillReceivedDate('');
      setClearingBillSubmitDate('');
      setPcclLorryTrips(10);
      setOriginalDocsStatus('Received');
      setClearancePayment('Pending');
      setShippingGuarantee('Pending');
      setContainerDepositAmountLKR(500000);
      setContainerDepositRefundDocsHandedOverDate('');
      setContainerDepositRefundAmountLKR(0);
      setRemarks('');
    }
    setErrorMsg('');
  }, [existingShipment, referenceData, isOpen]);

  if (!isOpen) return null;

  const expectedMT = Math.round(containersQuantity * MT_PER_CONTAINER * 100) / 100;
  const hasMismatch = Math.abs(expectedMT - quantityMT) > 0.05 && containersQuantity > 0;
  const cylindersQuantity = containersQuantity * 14;

  const daysSinceArrival = arrivalDate
    ? Math.floor((Date.now() - new Date(arrivalDate).getTime()) / (1000 * 60 * 60 * 24))
    : 0;
  const isOriginalDocsOverdue = originalDocsStatus === 'Pending' && !!arrivalDate && daysSinceArrival >= 30;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!tenderNo) {
      setErrorMsg('Please select a valid tender.');
      return;
    }
    if (quantityMT <= 0) {
      setErrorMsg('Please enter a valid positive quantity in MT.');
      return;
    }

    const payload: ImportShipment = {
      id: existingShipment ? existingShipment.id : `IMP-${Date.now()}`,
      tenderNo,
      lcNo,
      lcDate,
      supplier,
      tenderType,
      vessel,
      voyage,
      arrivalDate,
      quantityMT: Number(quantityMT),
      containersQuantity: Number(containersQuantity),
      cylindersQuantity,
      containerNumbers,
      blNo: blNo.trim(),
      invoiceNo: invoiceNo.trim(),
      invoiceValueUSD: Number(invoiceValueUSD),
      invoiceDate,
      cusdecNo: cusdecNo.trim(),
      cusdecDate,
      customsDutyLKR: Number(customsDutyLKR),
      doChargesLKR: Number(doChargesLKR),
      shippingLine,
      clearanceType,
      grrNo: grrNo.trim(),
      grrDate,
      clearancePayment,
      shippingGuarantee,
      clearingBillReceivedDate,
      clearingBillSubmitDate,
      pcclLorryTrips: Number(pcclLorryTrips),
      originalDocsStatus,
      containerDepositAmountLKR: Number(containerDepositAmountLKR),
      containerDepositRefundDocsHandedOverDate,
      containerDepositRefundAmountLKR: Number(containerDepositRefundAmountLKR),
      remarks,
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ArrowDownToLine className="w-4 h-4 text-blue-600" />
              {existingShipment ? 'Edit Import Shipment' : 'Log New Liquid Chlorine Import Shipment'}
            </h3>
            <p className="text-xs text-slate-500">
              Auto-computes containers & cylinders, verifies against tender parameters, and auto-computes Invoice Value (USD) using the one metric ton price from the Tender Register.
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
                <strong>Notice:</strong> No tender contracts are registered yet. Please register a tender in Sheet 1 (Data for Export Import) before submitting import shipments.
              </span>
            </div>
          )}

          {/* Section 1: Tender & Supplier Information */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
              1. Tender & Supplier Details (Auto-Lookups)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tender No *</label>
                <select
                  value={tenderNo}
                  onChange={(e) => handleTenderChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-mono font-bold"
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
                <label className="block font-semibold text-slate-700 mb-1">LC Number</label>
                <input
                  type="text"
                  readOnly
                  value={lcNo}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 font-mono text-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Foreign Supplier</label>
                <input
                  type="text"
                  readOnly
                  value={supplier}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Price per MT (Register)</label>
                <input
                  type="text"
                  readOnly
                  value={unitPriceUSD > 0 ? `$${unitPriceUSD.toLocaleString()} / MT` : 'Not specified'}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg bg-blue-50/80 font-mono font-bold text-blue-900"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Quantity & Container Calculations */}
          <div className="bg-blue-50/50 p-3.5 rounded-lg border border-blue-200 space-y-3">
            <span className="font-bold text-blue-900 uppercase tracking-wider text-[10px] block">
              2. Chemical Cargo & Containerized Quantity
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Quantity in Metric Tons (MT) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={quantityMT}
                  onChange={(e) => handleQuantityMTChange(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Containers Quantity (12.6 MT/Cont)
                </label>
                <input
                  type="number"
                  required
                  value={containersQuantity}
                  onChange={(e) => setContainersQuantity(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Calculated Cylinders (14 × Cont)
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${cylindersQuantity} Cylinders (900 kg)`}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg bg-blue-100/60 font-mono font-bold text-blue-950"
                />
              </div>
            </div>

            {hasMismatch && (
              <div className="p-2 bg-red-50 border border-red-200 rounded text-red-800 text-[11px] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  Discrepancy Warning: {quantityMT} MT does not match {containersQuantity} containers ({expectedMT} MT). This will be flagged on the audit dashboard.
                </span>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Container Numbers <span className="font-normal text-slate-400">(Comma-separated)</span>
              </label>
              <input
                type="text"
                value={containerNumbers}
                onChange={(e) => setContainerNumbers(e.target.value)}
                placeholder="e.g. TGHU4928172, CAIU8819203, FCIU2918340, MEDU9018274..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Section 3: Shipping & Logistics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vessel</label>
              <select
                value={vessel}
                onChange={(e) => setVessel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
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
                placeholder="e.g. V.042E"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Arrival Date</label>
              <input
                type="date"
                value={arrivalDate}
                onChange={(e) => setArrivalDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Shipping Line</label>
              <select
                value={shippingLine}
                onChange={(e) => setShippingLine(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                {referenceData.shippingLines.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Section 4: Customs, Documents, Finances */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">BL Number *</label>
              <input
                type="text"
                required
                value={blNo}
                onChange={(e) => setBlNo(e.target.value)}
                placeholder="e.g. MAEU98217340"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Invoice Number</label>
              <input
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                placeholder="e.g. CF/EXP/2023/048"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-slate-700">Invoice Value (USD) *</label>
                {unitPriceUSD > 0 && (
                  <span className="text-[10px] text-blue-600 font-medium">
                    (Auto-computed)
                  </span>
                )}
              </div>
              <input
                type="number"
                step="0.01"
                required
                value={invoiceValueUSD}
                onChange={(e) => setInvoiceValueUSD(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold text-blue-950 bg-blue-50/30"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                = {quantityMT} MT × ${unitPriceUSD.toLocaleString()} / MT (from Tender Register)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Customs Cusdec No.</label>
              <input
                type="text"
                value={cusdecNo}
                onChange={(e) => setCusdecNo(e.target.value)}
                placeholder="e.g. CUS-2023-14920"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Customs Duty (LKR)</label>
              <input
                type="number"
                value={customsDutyLKR}
                onChange={(e) => setCustomsDutyLKR(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">DO Charges (LKR)</label>
              <input
                type="number"
                value={doChargesLKR}
                onChange={(e) => setDoChargesLKR(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Section 5: Statutory Clearance, Guarantees & Document Status */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
              5. Statutory Clearance, Guarantees & Document Status
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">GRR Number</label>
                <input
                  type="text"
                  value={grrNo}
                  onChange={(e) => setGrrNo(e.target.value)}
                  placeholder="e.g. GRR/2023/889"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">GRR Date</label>
                <input
                  type="date"
                  value={grrDate}
                  onChange={(e) => setGrrDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clearence payment *</label>
                <select
                  value={clearancePayment}
                  onChange={(e) => setClearancePayment(e.target.value as 'Done' | 'Pending')}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold ${
                    clearancePayment === 'Done'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }`}
                >
                  <option value="Done">Done</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">shipping gurantee *</label>
                <select
                  value={shippingGuarantee}
                  onChange={(e) => setShippingGuarantee(e.target.value as 'Cancelled' | 'Pending')}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold ${
                    shippingGuarantee === 'Cancelled'
                      ? 'border-slate-300 bg-slate-100 text-slate-700'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }`}
                >
                  <option value="Cancelled">Cancelled</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Original Document *
                </label>
                <select
                  value={originalDocsStatus}
                  onChange={(e) => setOriginalDocsStatus(e.target.value as 'Received' | 'Pending')}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold ${
                    originalDocsStatus === 'Received'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }`}
                >
                  <option value="Received">Received</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clearing Bill Received</label>
                <input
                  type="date"
                  value={clearingBillReceivedDate}
                  onChange={(e) => setClearingBillReceivedDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clearing Bill Submit</label>
                <input
                  type="date"
                  value={clearingBillSubmitDate}
                  onChange={(e) => setClearingBillSubmitDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">PCCL Lorry Trips</label>
                <input
                  type="number"
                  value={pcclLorryTrips}
                  onChange={(e) => setPcclLorryTrips(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* 30-Day Alert Banner */}
            {isOriginalDocsOverdue && (
              <div className="p-3 bg-red-100 border-2 border-red-400 rounded-lg text-red-900 text-xs font-semibold flex items-center gap-2 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                <div>
                  <strong className="block text-red-800">ALERT: Original Document Pending ≥ 30 Days!</strong>
                  <span>
                    Shipment arrived on {arrivalDate} ({daysSinceArrival} days elapsed). Original documents are still Pending. Urgent clearance action required!
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Section 6: Warehouse Clearance & Deposit Refund */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Clearance Type</label>
              <select
                value={clearanceType}
                onChange={(e) => setClearanceType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-[11px]"
              >
                {referenceData.clearanceTypes.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Container Deposit (LKR)</label>
              <input
                type="number"
                value={containerDepositAmountLKR}
                onChange={(e) => setContainerDepositAmountLKR(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Deposit Refund (LKR)</label>
              <input
                type="number"
                value={containerDepositRefundAmountLKR}
                onChange={(e) => setContainerDepositRefundAmountLKR(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Remarks / Plant Delivery Notes</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Delivered to Paranthan Depot, sound condition..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
              <span>Saves immediately to import records and re-aggregates dashboard</span>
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
                <span>{existingShipment ? 'Update & Save' : 'Save & Store Import Shipment'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
