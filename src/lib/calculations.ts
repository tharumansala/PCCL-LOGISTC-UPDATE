import {
  TenderMaster,
  ImportShipment,
  ExportShipment,
  TenderSummary,
  SystemAlert,
} from '../types/pccl';

export const CYLINDER_CAPACITY_KG = 900;
export const CYLINDER_CAPACITY_MT = 0.9;
export const CYLINDERS_PER_CONTAINER = 14;
export const MT_PER_CONTAINER = 12.6; // 14 * 0.9

/**
 * Calculates tender equivalents and metrics
 */
export function calculateTenderSummary(
  tender: TenderMaster,
  imports: ImportShipment[],
  exports: ExportShipment[]
): TenderSummary {
  const tenderImports = imports.filter((imp) => imp.tenderNo === tender.tenderNo);
  const tenderExports = exports.filter((exp) => exp.tenderNo === tender.tenderNo);

  const tenderMT = Number(tender.totalQuantityMT) || 0;
  const tenderCylinders = Math.round((tenderMT / CYLINDER_CAPACITY_MT) * 100) / 100;
  const tenderContainers = Math.round((tenderCylinders / CYLINDERS_PER_CONTAINER) * 100) / 100;
  const isFractionalContainers = (tenderContainers % 1) !== 0;

  const importedMT = Math.round(
    tenderImports.reduce((acc, cur) => acc + (Number(cur.quantityMT) || 0), 0) * 100
  ) / 100;
  
  const importedContainers = tenderImports.reduce(
    (acc, cur) => acc + (Number(cur.containersQuantity) || 0),
    0
  );
  
  const importedCylinders = importedContainers * CYLINDERS_PER_CONTAINER;

  const exportedContainers = tenderExports.reduce(
    (acc, cur) => acc + (Number(cur.containersQuantity) || 0),
    0
  );
  
  const exportedCylinders = exportedContainers * CYLINDERS_PER_CONTAINER;

  const remainingImportMT = Math.round((tenderMT - importedMT) * 100) / 100;
  const remainingImportCylinders = Math.round((tenderCylinders - importedCylinders) * 100) / 100;

  const importCompletionPct = tenderMT > 0
    ? Math.min(Math.round((importedMT / tenderMT) * 1000) / 10, 999.9)
    : 0;

  const alerts: string[] = [];

  // Check partial/over import
  if (importedMT > tenderMT) {
    alerts.push(`Over-import warning: Imported ${importedMT} MT exceeds tender quantity of ${tenderMT} MT.`);
  } else if (importedMT === 0 && tenderImports.length === 0) {
    alerts.push('No import shipment records found for this tender.');
  } else if (remainingImportMT > 0 && tenderImports.length > 0) {
    alerts.push(`Partial import in progress: ${remainingImportMT} MT (${Math.round(remainingImportMT / CYLINDER_CAPACITY_MT)} cylinders) remaining.`);
  }

  // Check MT vs container quantity discrepancy in import records
  for (const imp of tenderImports) {
    const expectedMT = Math.round((Number(imp.containersQuantity) || 0) * MT_PER_CONTAINER * 100) / 100;
    const actualMT = Math.round((Number(imp.quantityMT) || 0) * 100) / 100;
    if (Math.abs(expectedMT - actualMT) > 0.05 && imp.containersQuantity > 0 && imp.quantityMT > 0) {
      alerts.push(
        `Discrepancy in shipment BL ${imp.blNo || imp.id}: ${actualMT} MT does not match ${imp.containersQuantity} containers (${expectedMT} MT).`
      );
    }
  }

  // Tender-type specific calculations
  let requiredEmptyExportCylinders: number | undefined;
  let requiredEmptyExportContainers: number | undefined;
  let outstandingEmptyExportCylinders: number | undefined;
  let outstandingEmptyExportContainers: number | undefined;
  let companyExportCompletionPct: number | undefined;

  let supplierReturnedCylinders: number | undefined;
  let supplierReturnedContainers: number | undefined;
  let outstandingSupplierReturnCylinders: number | undefined;
  let outstandingSupplierReturnContainers: number | undefined;

  if (tender.tenderType === 'Company Cylinders') {
    requiredEmptyExportCylinders = tenderCylinders;
    requiredEmptyExportContainers = tenderContainers;
    outstandingEmptyExportCylinders = Math.round((tenderCylinders - exportedCylinders) * 100) / 100;
    outstandingEmptyExportContainers = Math.round((outstandingEmptyExportCylinders / CYLINDERS_PER_CONTAINER) * 100) / 100;
    
    companyExportCompletionPct = tenderCylinders > 0
      ? Math.min(Math.round((exportedCylinders / tenderCylinders) * 1000) / 10, 999.9)
      : 0;

    if (exportedCylinders > tenderCylinders) {
      alerts.push(`Over-export warning: Exported ${exportedCylinders} cylinders exceeds required ${tenderCylinders} cylinders.`);
    } else if (outstandingEmptyExportCylinders > 0) {
      alerts.push(
        `Empty cylinder dispatch pending: ${outstandingEmptyExportContainers} containers (${outstandingEmptyExportCylinders} cylinders) still required to be exported to supplier.`
      );
    }
  } else {
    // Suppliers Cylinders: supplier owns cylinders.
    supplierReturnedContainers = exportedContainers;
    supplierReturnedCylinders = exportedCylinders;
    outstandingSupplierReturnCylinders = Math.max(0, importedCylinders - supplierReturnedCylinders);
    outstandingSupplierReturnContainers = Math.max(0, importedContainers - supplierReturnedContainers);

    if (outstandingSupplierReturnCylinders > 0) {
      alerts.push(
        `Supplier empty cylinder returns pending: ${outstandingSupplierReturnContainers} containers (${outstandingSupplierReturnCylinders} cylinders) awaiting return to foreign supplier.`
      );
    }
  }

  // Overall status
  let overallStatus: 'Completed' | 'In Progress' | 'Not Started' | 'Over-Imported' = 'Not Started';
  if (importedMT > tenderMT) {
    overallStatus = 'Over-Imported';
  } else if (importedMT >= tenderMT && (tender.tenderType === 'Suppliers Cylinders' || (outstandingEmptyExportCylinders ?? 0) <= 0)) {
    overallStatus = 'Completed';
  } else if (tenderImports.length > 0 || tenderExports.length > 0) {
    overallStatus = 'In Progress';
  }

  // Validation Status
  let validationStatus: 'Reconciled' | 'Under-Exported' | 'Quantity Mismatch' | 'Deposit Pending' | 'Action Needed' = 'Reconciled';
  const hasMismatch = alerts.some((a) => a.includes('Discrepancy'));
  const hasPendingDeposit = tenderImports.some(
    (imp) => imp.containerDepositAmountLKR > 0 && imp.containerDepositRefundAmountLKR < imp.containerDepositAmountLKR
  );

  if (hasMismatch) {
    validationStatus = 'Quantity Mismatch';
  } else if (tender.tenderType === 'Company Cylinders' && (outstandingEmptyExportCylinders ?? 0) > 0) {
    validationStatus = 'Under-Exported';
  } else if (hasPendingDeposit) {
    validationStatus = 'Deposit Pending';
  } else if (overallStatus === 'Over-Imported') {
    validationStatus = 'Action Needed';
  }

  return {
    tenderNo: tender.tenderNo,
    lcNo: tender.lcNo,
    supplier: tender.supplier,
    tenderType: tender.tenderType,
    tenderMT,
    tenderCylinders,
    tenderContainers,
    isFractionalContainers,
    importedMT,
    importedCylinders,
    importedContainers,
    pendingContainers: Math.max(0, Math.round((tenderContainers - importedContainers) * 10) / 10),
    exportedCylinders,
    exportedContainers,
    remainingImportMT,
    remainingImportCylinders,
    requiredEmptyExportCylinders,
    requiredEmptyExportContainers,
    outstandingEmptyExportCylinders,
    outstandingEmptyExportContainers,
    companyExportCompletionPct,
    supplierReturnedCylinders,
    supplierReturnedContainers,
    outstandingSupplierReturnCylinders,
    outstandingSupplierReturnContainers,
    importCompletionPct,
    overallStatus,
    validationStatus,
    alerts,
    shipmentsCount: {
      imports: tenderImports.length,
      exports: tenderExports.length,
    },
  };
}

/**
 * Checks whether a tender is fulfilled.
 * A tender is considered fulfilled when its contracted import quantity is completely met (100% or more),
 * zero pending containers remain, or its overallStatus is 'Completed'.
 */
export function isTenderFulfilled(summary: TenderSummary): boolean {
  return (
    summary.importCompletionPct >= 100 ||
    summary.remainingImportMT <= 0 ||
    summary.pendingContainers <= 0 ||
    summary.overallStatus === 'Completed'
  );
}

/**
 * Scan all shipments to detect duplicate container numbers across shipments
 */
export function findDuplicateContainers(
  imports: ImportShipment[],
  exports: ExportShipment[]
): { containerNo: string; usages: { type: 'Import' | 'Export'; shipmentId: string; tenderNo: string; blNo: string }[] }[] {
  const containerUsageMap = new Map<string, { type: 'Import' | 'Export'; shipmentId: string; tenderNo: string; blNo: string }[]>();

  const processNumbers = (rawStr: string, type: 'Import' | 'Export', shipmentId: string, tenderNo: string, blNo: string) => {
    if (!rawStr) return;
    const parts = rawStr.split(/[\s,;\n]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
    for (const cNo of parts) {
      if (cNo.length >= 4) { // typical container format e.g. TGHU1234567
        const current = containerUsageMap.get(cNo) || [];
        current.push({ type, shipmentId, tenderNo, blNo });
        containerUsageMap.set(cNo, current);
      }
    }
  };

  imports.forEach((imp) => processNumbers(imp.containerNumbers, 'Import', imp.id, imp.tenderNo, imp.blNo));
  exports.forEach((exp) => processNumbers(exp.containerNumbers, 'Export', exp.id, exp.tenderNo, exp.blNo));

  const duplicates: { containerNo: string; usages: { type: 'Import' | 'Export'; shipmentId: string; tenderNo: string; blNo: string }[] }[] = [];
  containerUsageMap.forEach((usages, containerNo) => {
    // Only flag if used multiple times in the SAME movement direction (multiple imports or multiple exports)
    const importCount = usages.filter((u) => u.type === 'Import').length;
    const exportCount = usages.filter((u) => u.type === 'Export').length;
    if (importCount > 1 || exportCount > 1) {
      duplicates.push({ containerNo, usages });
    }
  });

  return duplicates;
}

/**
 * Generates global system alerts across all 5 sheets
 */
export function generateSystemAlerts(
  tenders: TenderMaster[],
  imports: ImportShipment[],
  exports: ExportShipment[]
): SystemAlert[] {
  const alerts: SystemAlert[] = [];
  const now = new Date().toLocaleDateString('en-GB');

  // 1. Tenders without LC or missing fields
  tenders.forEach((tender) => {
    if (!tender.lcNo || tender.lcNo.trim() === '') {
      alerts.push({
        id: `alt-lc-${tender.tenderNo}`,
        tenderNo: tender.tenderNo,
        severity: 'high',
        title: 'Missing LC Number',
        message: `Tender ${tender.tenderNo} has no Letter of Credit (LC) number recorded.`,
        sheetName: 'Data for Export Import Data Sheet',
        timestamp: now,
      });
    }

    if (!tender.totalQuantityMT || tender.totalQuantityMT <= 0) {
      alerts.push({
        id: `alt-qty-${tender.tenderNo}`,
        tenderNo: tender.tenderNo,
        severity: 'high',
        title: 'Missing Tender Quantity',
        message: `Tender ${tender.tenderNo} has an invalid or zero total quantity in MT.`,
        sheetName: 'Data for Export Import Data Sheet',
        timestamp: now,
      });
    }

    const summary = calculateTenderSummary(tender, imports, exports);
    
    // Check Company Cylinders pending dispatch
    if (tender.tenderType === 'Company Cylinders' && (summary.outstandingEmptyExportContainers ?? 0) > 0) {
      alerts.push({
        id: `alt-exp-${tender.tenderNo}`,
        tenderNo: tender.tenderNo,
        severity: summary.importedMT > 0 ? 'high' : 'medium',
        title: 'Outstanding PCCL Empty Cylinders Export',
        message: `Tender ${tender.tenderNo} requires ${summary.outstandingEmptyExportContainers} more containers (${summary.outstandingEmptyExportCylinders} cylinders) to be exported to foreign supplier.`,
        sheetName: 'Export Data Sheet',
        timestamp: now,
      });
    }

    // Check Over-imports
    if (summary.importedMT > summary.tenderMT) {
      alerts.push({
        id: `alt-over-${tender.tenderNo}`,
        tenderNo: tender.tenderNo,
        severity: 'high',
        title: 'Over-Import Detected',
        message: `Tender ${tender.tenderNo} has imported ${summary.importedMT} MT, exceeding contracted ${summary.tenderMT} MT.`,
        sheetName: 'Import Data Sheet',
        timestamp: now,
      });
    }
  });

  // 2. Import shipments checking missing Cusdec, BL, or unrefunded deposits
  imports.forEach((imp) => {
    if (!imp.cusdecNo || imp.cusdecNo.trim() === '') {
      alerts.push({
        id: `alt-cusdec-${imp.id}`,
        tenderNo: imp.tenderNo,
        severity: 'medium',
        title: 'Missing Customs Cusdec No',
        message: `Shipment ${imp.blNo || imp.id} arrived on ${imp.arrivalDate || 'unknown date'} is missing Cusdec No.`,
        sheetName: 'Import Data Sheet',
        timestamp: now,
      });
    }

    if (
      imp.containerDepositAmountLKR > 0 &&
      imp.containerDepositRefundAmountLKR < imp.containerDepositAmountLKR
    ) {
      const pendingLKR = imp.containerDepositAmountLKR - imp.containerDepositRefundAmountLKR;
      alerts.push({
        id: `alt-deposit-${imp.id}`,
        tenderNo: imp.tenderNo,
        severity: 'low',
        title: 'Container Deposit Refund Pending',
        message: `Shipment ${imp.blNo || imp.id} has LKR ${pendingLKR.toLocaleString()} unrefunded container deposit with ${imp.shippingLine}.`,
        sheetName: 'Import Data Sheet',
        timestamp: now,
      });
    }

    // Alert if Original Document is Pending from arrival date to 30 days or more
    if (imp.originalDocsStatus === 'Pending' && imp.arrivalDate) {
      const arrivalTimestamp = new Date(imp.arrivalDate).getTime();
      const currentTimestamp = new Date().getTime();
      if (!isNaN(arrivalTimestamp)) {
        const daysSinceArrival = Math.floor(
          (currentTimestamp - arrivalTimestamp) / (1000 * 60 * 60 * 24)
        );
        if (daysSinceArrival >= 30) {
          alerts.push({
            id: `alt-origdoc-30d-${imp.id}`,
            tenderNo: imp.tenderNo,
            severity: 'high',
            title: 'Original Document Pending (>30 Days)',
            message: `Shipment BL: ${imp.blNo || imp.id} (Tender ${imp.tenderNo}) arrived on ${imp.arrivalDate} (${daysSinceArrival} days ago). Original shipping documents are still Pending!`,
            sheetName: 'Import Data Sheet',
            timestamp: now,
          });
        }
      }
    }
  });

  // 3. Duplicate container check
  const duplicateContainers = findDuplicateContainers(imports, exports);
  duplicateContainers.forEach((dup) => {
    alerts.push({
      id: `alt-dup-${dup.containerNo}`,
      tenderNo: dup.usages[0]?.tenderNo || 'Multiple',
      severity: 'high',
      title: 'Duplicate Container Number',
      message: `Container ${dup.containerNo} is recorded multiple times across: ${dup.usages.map((u) => `${u.type} (${u.tenderNo})`).join(', ')}.`,
      sheetName: 'Import / Export Sheets',
      timestamp: now,
    });
  });

  return alerts;
}
