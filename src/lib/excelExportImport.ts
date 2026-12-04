import * as XLSX from 'xlsx';
import {
  ReferenceData,
  ImportShipment,
  ExportShipment,
  TenderMaster,
} from '../types/pccl';
import { calculateTenderSummary, generateSystemAlerts } from './calculations';

/**
 * Generates and downloads a complete 5-worksheet Excel (.xlsx) workbook
 * fully compatible with Google Sheets and Microsoft Excel.
 */
export function exportToExcel(
  referenceData: ReferenceData,
  imports: ImportShipment[],
  exports: ExportShipment[]
) {
  const wb = XLSX.utils.book_new();

  const summaries = referenceData.tenders.map((t) =>
    calculateTenderSummary(t, imports, exports)
  );

  // ==========================================
  // SHEET 1: Main Dashboard
  // ==========================================
  const ws1Data: (string | number)[][] = [
    ['PARANTHAN CHEMICALS COMPANY LIMITED (PCCL) - LIQUID CHLORINE LOGISTICS DASHBOARD'],
    ['Generated at:', new Date().toLocaleString('en-GB')],
    [],
    ['TENDER EXECUTIVE SUMMARY OVERVIEW'],
    [
      'Tender Number',
      'Tender Type',
      'Supplier',
      'Tender MT',
      'Tender Cylinders',
      'Imported MT',
      'Imported Cylinders',
      'Imported Containers',
      'Pending Containers',
      'Remaining MT',
      'Import Completion %',
      'Company Empty Export Req (Containers)',
      'Exported Containers',
      'Outstanding Empty Export (Containers)',
      'Supplier Return Containers',
      'Status'
    ],
    ...summaries.map((s) => [
      s.tenderNo,
      s.tenderType,
      s.supplier,
      s.tenderMT,
      s.tenderCylinders,
      s.importedMT,
      s.importedCylinders,
      s.importedContainers,
      s.pendingContainers,
      s.remainingImportMT,
      `${s.importCompletionPct}%`,
      s.tenderType === 'Company Cylinders' ? s.requiredEmptyExportContainers || 0 : 'N/A',
      s.exportedContainers,
      s.tenderType === 'Company Cylinders' ? s.outstandingEmptyExportContainers || 0 : 'N/A',
      s.tenderType === 'Suppliers Cylinders' ? s.supplierReturnedContainers || 0 : 'N/A',
      s.overallStatus
    ])
  ];

  const ws1 = XLSX.utils.aoa_to_sheet(ws1Data);
  XLSX.utils.book_append_sheet(wb, ws1, 'Main Dashboard');

  // ==========================================
  // SHEET 2: All Tender Summary
  // ==========================================
  const ws2Data: (string | number)[][] = [
    ['PCCL SUPPLIES DEPARTMENT - ALL TENDER SUMMARY & CONTAINER FULFILLMENT MATRIX'],
    ['Generated at:', new Date().toLocaleString('en-GB')],
    [],
    [
      'Tender Number',
      'LC Number',
      'Supplier',
      'Tender Type',
      'Contracted Quantity (MT)',
      'Contracted Cylinders',
      'Contracted Containers',
      'Imported Quantity (MT)',
      'Total Import in Containers',
      'Pending to Import in Containers',
      'Import Completion %',
      'Validation Status',
      'Audit Flags'
    ],
    ...summaries.map((s) => [
      s.tenderNo,
      s.lcNo,
      s.supplier,
      s.tenderType,
      s.tenderMT,
      s.tenderCylinders,
      s.tenderContainers,
      s.importedMT,
      s.importedContainers,
      s.pendingContainers,
      `${s.importCompletionPct}%`,
      s.validationStatus,
      s.alerts.join(' | ') || 'Reconciled'
    ])
  ];

  const ws2 = XLSX.utils.aoa_to_sheet(ws2Data);
  XLSX.utils.book_append_sheet(wb, ws2, 'All Tender Summary');

  // ==========================================
  // SHEET 3: Data for Export Import
  // ==========================================
  const sheet3Data: (string | number)[][] = [
    ['PCCL LIQUID CHLORINE IMPORT & EXPORT DATABASE - REFERENCE DATA & TENDER MASTER'],
    ['Product Description:', referenceData.product],
    ['Standard Cylinder Capacity:', '900 kg (0.9 MT)'],
    ['Standard Packaging:', '14 Cylinders / Container (12.6 MT Liquid Chlorine)'],
    [],
    ['--- TENDER MASTER TABLE ---'],
    [
      'Tender Number',
      'LC Number',
      'Total Tender Quantity in MT',
      'Supplier',
      'Tender Type',
      'Contract Date',
      'LC Open Date',
      'LC Expiry Date',
      'Last Shipment Date',
      'Unit Price (USD/MT)',
      'Description'
    ],
    ...referenceData.tenders.map((t) => [
      t.tenderNo,
      t.lcNo,
      t.totalQuantityMT,
      t.supplier,
      t.tenderType,
      t.contractDate,
      t.lcOpenDate || '',
      t.lcExpiryDate || '',
      t.lastShipmentDate || '',
      t.unitPriceUSD || 0,
      t.description || ''
    ]),
    [],
    ['--- REFERENCE LOOKUP LISTS ---'],
    ['Suppliers List', 'Shipping Lines', 'Vessel Names', 'Clearance Types'],
  ];

  const maxListLen = Math.max(
    referenceData.suppliers.length,
    referenceData.shippingLines.length,
    referenceData.vessels.length,
    referenceData.clearanceTypes.length
  );

  for (let i = 0; i < maxListLen; i++) {
    sheet3Data.push([
      referenceData.suppliers[i] || '',
      referenceData.shippingLines[i] || '',
      referenceData.vessels[i] || '',
      referenceData.clearanceTypes[i] || ''
    ]);
  }

  const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data);
  XLSX.utils.book_append_sheet(wb, ws3, 'Data for Export Import');

  // ==========================================
  // SHEET 4: Export Data sheet
  // ==========================================
  const ws4Headers = [
    'Tender No',
    'LC No',
    'Supplier',
    'Tender Type',
    'Movement Purpose',
    'Vessel',
    'Voyage',
    'Departure Date',
    'Containers Quantity',
    'Cylinders Quantity',
    'Container Numbers',
    'BL No',
    'Invoice No',
    'Shipping Line',
    'Clearing Bill Received Date',
    'Clearing Bill Submit Date',
    'PCCL Lorry Trips',
    'FRIC Status',
    'Clearence payment',
    'Remarks'
  ];

  const ws4Rows = exports.map((exp) => [
    exp.tenderNo,
    exp.lcNo,
    exp.supplier,
    exp.tenderType,
    exp.movementDescription,
    exp.vessel,
    exp.voyage,
    exp.departureDate,
    exp.containersQuantity,
    exp.cylindersQuantity,
    exp.containerNumbers,
    exp.blNo,
    exp.invoiceNo,
    exp.shippingLine,
    exp.clearingBillReceivedDate,
    exp.clearingBillSubmitDate,
    exp.pcclLorryTrips,
    exp.fricStatus,
    exp.clearancePayment || 'Done',
    exp.remarks || ''
  ]);

  const ws4 = XLSX.utils.aoa_to_sheet([ws4Headers, ...ws4Rows]);
  XLSX.utils.book_append_sheet(wb, ws4, 'Export Data sheet');

  // ==========================================
  // SHEET 5: Import Data sheet
  // ==========================================
  const ws5Headers = [
    'Tender No',
    'LC No',
    'LC Date',
    'Supplier',
    'Tender Type',
    'Vessel',
    'Voyage',
    'Arrival Date',
    'Quantity in Metric Tons',
    'Containers Quantity',
    'Cylinders Quantity',
    'Container Numbers',
    'BL No',
    'Invoice No',
    'Invoice Value (USD)',
    'Invoice Date',
    'Cusdec No.',
    'Date',
    'Customs Duty',
    'DO Charges',
    'Shipping Line',
    'Clearance Type',
    'GRR No',
    'GRR Date',
    'Clearence payment',
    'shipping gurantee',
    'Clearing Bill Received Date',
    'Clearing Bill Submit Date',
    'PCCL Lorry Trips',
    'Original Document',
    'Container Deposit Amount',
    'Container Deposit Refund Documents Handed Over Date',
    'Container Deposit Refund Amount in LKR',
    'Remarks'
  ];

  const ws5Rows = imports.map((imp) => [
    imp.tenderNo,
    imp.lcNo,
    imp.lcDate,
    imp.supplier,
    imp.tenderType,
    imp.vessel,
    imp.voyage,
    imp.arrivalDate,
    imp.quantityMT,
    imp.containersQuantity,
    imp.cylindersQuantity,
    imp.containerNumbers,
    imp.blNo,
    imp.invoiceNo,
    imp.invoiceValueUSD,
    imp.invoiceDate,
    imp.cusdecNo,
    imp.cusdecDate,
    imp.customsDutyLKR,
    imp.doChargesLKR,
    imp.shippingLine,
    imp.clearanceType,
    imp.grrNo,
    imp.grrDate,
    imp.clearancePayment || 'Pending',
    imp.shippingGuarantee || 'Pending',
    imp.clearingBillReceivedDate,
    imp.clearingBillSubmitDate,
    imp.pcclLorryTrips,
    imp.originalDocsStatus,
    imp.containerDepositAmountLKR,
    imp.containerDepositRefundDocsHandedOverDate,
    imp.containerDepositRefundAmountLKR,
    imp.remarks || ''
  ]);

  const ws5 = XLSX.utils.aoa_to_sheet([ws5Headers, ...ws5Rows]);
  XLSX.utils.book_append_sheet(wb, ws5, 'Import Data sheet');

  // Trigger browser download
  const filename = `PCCL_Liquid_Chlorine_Database_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * Parses an uploaded Excel (.xlsx, .xls) or CSV file.
 * Automatically maps existing headers and detects worksheets.
 */
export async function parseUploadedWorkbook(file: File): Promise<{
  referenceData?: Partial<ReferenceData>;
  imports?: ImportShipment[];
  exports?: ExportShipment[];
  warnings: string[];
}> {
  const data = await file.arrayBuffer();
  const wb = XLSX.read(data, { type: 'array' });
  const warnings: string[] = [];

  let importedTenders: TenderMaster[] = [];
  let importedShipments: ImportShipment[] = [];
  let exportedShipments: ExportShipment[] = [];

  // Helper to normalize strings for comparison
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    const jsonRows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });
    if (!jsonRows || jsonRows.length === 0) continue;

    const lowerSheet = sheetName.toLowerCase();

    // Check if it's the Import sheet
    if (lowerSheet.includes('import') && !lowerSheet.includes('export import')) {
      for (const row of jsonRows) {
        // Find tender no
        const tenderKey = Object.keys(row).find((k) => normalize(k).includes('tenderno') || normalize(k).includes('tender'));
        const tenderNo = tenderKey ? String(row[tenderKey]).trim() : '';
        if (!tenderNo) continue;

        const qtyKey = Object.keys(row).find((k) => normalize(k).includes('quantityinmetric') || normalize(k).includes('quantitymt') || normalize(k).includes('metricton') || normalize(k) === 'mt' || normalize(k).includes('quantity'));
        const qtyMT = qtyKey ? Number(row[qtyKey]) || 0 : 0;

        const contKey = Object.keys(row).find((k) => normalize(k).includes('containersquantity') || normalize(k).includes('containerno') || normalize(k).includes('containers'));
        let contQty = contKey ? Number(row[contKey]) || 0 : 0;
        if (contQty === 0 && qtyMT > 0) {
          contQty = Math.round(qtyMT / 12.6);
        }

        const blKey = Object.keys(row).find((k) => normalize(k).includes('blno') || normalize(k).includes('billoflading'));
        const cusdecKey = Object.keys(row).find((k) => normalize(k).includes('cusdec'));
        const vesselKey = Object.keys(row).find((k) => normalize(k).includes('vessel'));
        const supplierKey = Object.keys(row).find((k) => normalize(k).includes('supplier'));
        const typeKey = Object.keys(row).find((k) => normalize(k).includes('tendertype') || normalize(k).includes('cylindertype'));
        const containerNumsKey = Object.keys(row).find((k) => normalize(k).includes('containernumbers') || normalize(k).includes('containernos'));

        importedShipments.push({
          id: `IMP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          tenderNo,
          lcNo: String(row['LC No'] || row['LC Number'] || row['lcNo'] || ''),
          lcDate: String(row['LC Date'] || ''),
          supplier: supplierKey ? String(row[supplierKey]) : '',
          tenderType: (typeKey && String(row[typeKey]).toLowerCase().includes('supplier')) ? 'Suppliers Cylinders' : 'Company Cylinders',
          vessel: vesselKey ? String(row[vesselKey]) : '',
          voyage: String(row['Voyage'] || row['voyage'] || ''),
          arrivalDate: String(row['Arrival Date'] || row['Arrival'] || row['Date'] || ''),
          quantityMT: qtyMT,
          containersQuantity: contQty,
          cylindersQuantity: contQty * 14,
          containerNumbers: containerNumsKey ? String(row[containerNumsKey]) : '',
          blNo: blKey ? String(row[blKey]) : '',
          invoiceNo: String(row['Invoice No'] || row['Invoice'] || ''),
          invoiceValueUSD: Number(row['Invoice Value (USD)'] || row['Invoice Value'] || 0) || 0,
          invoiceDate: String(row['Invoice Date'] || ''),
          cusdecNo: cusdecKey ? String(row[cusdecKey]) : '',
          cusdecDate: String(row['Cusdec Date'] || row['Date'] || ''),
          customsDutyLKR: Number(row['Customs Duty'] || 0) || 0,
          doChargesLKR: Number(row['DO Charges'] || 0) || 0,
          shippingLine: String(row['Shipping Line'] || ''),
          clearanceType: String(row['Clearance Type'] || 'Colombo Sea Port / Normal Customs Clearance'),
          grrNo: String(row['GRR No'] || ''),
          grrDate: String(row['GRR Date'] || ''),
          clearancePayment: String(row['Clearence payment'] || row['Clearance Payment'] || '').toLowerCase().includes('done') ? 'Done' : 'Pending',
          shippingGuarantee: String(row['shipping gurantee'] || row['Shipping Guarantee'] || '').toLowerCase().includes('cancel') ? 'Cancelled' : 'Pending',
          clearingBillReceivedDate: String(row['Clearing Bill Received Date'] || ''),
          clearingBillSubmitDate: String(row['Clearing Bill Submit Date'] || ''),
          pcclLorryTrips: Number(row['PCCL Lorry Trips'] || 0) || 0,
          originalDocsStatus: String(row['Original Document'] || row['Original Documents Collection Status'] || '').toLowerCase().includes('pending') ? 'Pending' : 'Received',
          containerDepositAmountLKR: Number(row['Container Deposit Amount'] || 0) || 0,
          containerDepositRefundDocsHandedOverDate: String(row['Container Deposit Refund Documents Handed Over Date'] || ''),
          containerDepositRefundAmountLKR: Number(row['Container Deposit Refund Amount in LKR'] || 0) || 0,
          remarks: String(row['Remarks'] || '')
        });
      }
    }

    // Check if it's the Export sheet
    if (lowerSheet.includes('export') && !lowerSheet.includes('export import')) {
      for (const row of jsonRows) {
        const tenderKey = Object.keys(row).find((k) => normalize(k).includes('tenderno') || normalize(k).includes('tender'));
        const tenderNo = tenderKey ? String(row[tenderKey]).trim() : '';
        if (!tenderNo) continue;

        const contKey = Object.keys(row).find((k) => normalize(k).includes('containersquantity') || normalize(k).includes('containers'));
        const contQty = contKey ? Number(row[contKey]) || 0 : 0;
        const blKey = Object.keys(row).find((k) => normalize(k).includes('blno'));
        const vesselKey = Object.keys(row).find((k) => normalize(k).includes('vessel'));
        const supplierKey = Object.keys(row).find((k) => normalize(k).includes('supplier'));
        const typeKey = Object.keys(row).find((k) => normalize(k).includes('tendertype') || normalize(k).includes('cylindertype'));

        exportedShipments.push({
          id: `EXP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          tenderNo,
          lcNo: String(row['LC No'] || ''),
          supplier: supplierKey ? String(row[supplierKey]) : '',
          tenderType: (typeKey && String(row[typeKey]).toLowerCase().includes('supplier')) ? 'Suppliers Cylinders' : 'Company Cylinders',
          movementDescription: String(row['Movement Purpose'] || row['Purpose'] || 'Cylinder Movement'),
          vessel: vesselKey ? String(row[vesselKey]) : '',
          voyage: String(row['Voyage'] || ''),
          departureDate: String(row['Departure Date'] || row['Departure'] || ''),
          containersQuantity: contQty,
          cylindersQuantity: contQty * 14,
          containerNumbers: String(row['Container Numbers'] || ''),
          blNo: blKey ? String(row[blKey]) : '',
          invoiceNo: String(row['Invoice No'] || ''),
          shippingLine: String(row['Shipping Line'] || ''),
          clearingBillReceivedDate: String(row['Clearing Bill Received Date'] || ''),
          clearingBillSubmitDate: String(row['Clearing Bill Submit Date'] || ''),
          pcclLorryTrips: Number(row['PCCL Lorry Trips'] || 0) || 0,
          fricStatus: 'Completed',
          clearancePayment: String(row['Clearence payment'] || row['Clearance Payment'] || '').toLowerCase().includes('pending') ? 'Pending' : 'Done',
          remarks: String(row['Remarks'] || '')
        });
      }
    }

    // Check if reference sheet has tenders
    if (lowerSheet.includes('export import') || lowerSheet.includes('reference') || lowerSheet.includes('tender')) {
      for (const row of jsonRows) {
        const tenderKey = Object.keys(row).find((k) => normalize(k).includes('tendernumber') || normalize(k).includes('tenderno'));
        if (tenderKey && row[tenderKey]) {
          const tenderNo = String(row[tenderKey]).trim();
          const qtyKey = Object.keys(row).find((k) => normalize(k).includes('quantityinmetric') || normalize(k).includes('totaltenderquantity') || normalize(k).includes('quantity'));
          const lcKey = Object.keys(row).find((k) => normalize(k).includes('lcnumber') || normalize(k).includes('lcno'));
          const suppKey = Object.keys(row).find((k) => normalize(k).includes('supplier'));
          const typeKey = Object.keys(row).find((k) => normalize(k).includes('tendertype'));

          importedTenders.push({
            tenderNo,
            lcNo: lcKey ? String(row[lcKey]) : '',
            totalQuantityMT: qtyKey ? Number(row[qtyKey]) || 0 : 0,
            supplier: suppKey ? String(row[suppKey]) : '',
            tenderType: (typeKey && String(row[typeKey]).toLowerCase().includes('supplier')) ? 'Suppliers Cylinders' : 'Company Cylinders',
            contractDate: String(row['Contract Date'] || '2024-01-01'),
            lcOpenDate: String(row['LC Open Date'] || ''),
            lcExpiryDate: String(row['LC Expiry Date'] || ''),
            lastShipmentDate: String(row['Last Shipment Date'] || ''),
            validityDate: String(row['Validity Date'] || '')
          });
        }
      }
    }
  }

  return {
    referenceData: importedTenders.length > 0 ? { tenders: importedTenders } : undefined,
    imports: importedShipments.length > 0 ? importedShipments : undefined,
    exports: exportedShipments.length > 0 ? exportedShipments : undefined,
    warnings
  };
}
