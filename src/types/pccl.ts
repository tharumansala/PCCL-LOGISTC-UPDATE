export type TenderType = 'Company Cylinders' | 'Suppliers Cylinders';

export interface TenderMaster {
  tenderNo: string;
  lcNo: string;
  totalQuantityMT: number;
  supplier: string;
  tenderType: TenderType;
  contractDate: string;
  lcOpenDate?: string;
  lcExpiryDate?: string;
  lastShipmentDate?: string;
  validityDate?: string;
  description?: string;
  unitPriceUSD?: number;
}

export interface ImportShipment {
  id: string;
  tenderNo: string;
  lcNo: string;
  lcDate: string;
  supplier: string;
  tenderType: TenderType;
  vessel: string;
  voyage: string;
  arrivalDate: string;
  quantityMT: number;
  containersQuantity: number;
  cylindersQuantity: number;
  containerNumbers: string;
  blNo: string;
  invoiceNo: string;
  invoiceValueUSD: number;
  invoiceDate: string;
  cusdecNo: string;
  cusdecDate: string;
  customsDutyLKR: number;
  doChargesLKR: number;
  shippingLine: string;
  clearanceType: string;
  grrNo: string;
  grrDate: string;
  clearancePayment?: 'Done' | 'Pending';
  shippingGuarantee?: 'Cancelled' | 'Pending';
  clearingBillReceivedDate: string;
  clearingBillSubmitDate: string;
  pcclLorryTrips: number;
  originalDocsStatus: 'Received' | 'Pending' | 'In Process';
  containerDepositAmountLKR: number;
  containerDepositRefundDocsHandedOverDate: string;
  containerDepositRefundAmountLKR: number;
  remarks?: string;
}

export interface ExportShipment {
  id: string;
  tenderNo: string;
  lcNo: string;
  supplier: string;
  tenderType: TenderType;
  movementDescription: string;
  vessel: string;
  voyage: string;
  departureDate: string;
  containersQuantity: number;
  cylindersQuantity: number;
  containerNumbers: string;
  blNo: string;
  invoiceNo: string;
  shippingLine: string;
  clearingBillReceivedDate: string;
  clearingBillSubmitDate: string;
  pcclLorryTrips: number;
  fricStatus: 'Completed' | 'Pending' | 'Under Review';
  clearancePayment?: 'Done' | 'Pending';
  remarks?: string;
}

export interface ReferenceData {
  product: string;
  suppliers: string[];
  shippingLines: string[];
  vessels: string[];
  clearanceTypes: string[];
  tenders: TenderMaster[];
}

export interface TenderSummary {
  tenderNo: string;
  lcNo: string;
  supplier: string;
  tenderType: TenderType;
  tenderMT: number;
  tenderCylinders: number;
  tenderContainers: number;
  isFractionalContainers: boolean;
  importedMT: number;
  importedCylinders: number;
  importedContainers: number;
  pendingContainers: number;
  exportedCylinders: number;
  exportedContainers: number;
  remainingImportMT: number;
  remainingImportCylinders: number;
  // Company Cylinders specific:
  requiredEmptyExportCylinders?: number;
  requiredEmptyExportContainers?: number;
  outstandingEmptyExportCylinders?: number;
  outstandingEmptyExportContainers?: number;
  companyExportCompletionPct?: number;
  // Suppliers Cylinders specific:
  supplierReturnedCylinders?: number;
  supplierReturnedContainers?: number;
  outstandingSupplierReturnCylinders?: number;
  outstandingSupplierReturnContainers?: number;
  // General metrics
  importCompletionPct: number;
  overallStatus: 'Completed' | 'In Progress' | 'Not Started' | 'Over-Imported';
  validationStatus: 'Reconciled' | 'Under-Exported' | 'Quantity Mismatch' | 'Deposit Pending' | 'Action Needed';
  alerts: string[];
  shipmentsCount: {
    imports: number;
    exports: number;
  };
}

export interface SystemAlert {
  id: string;
  tenderNo: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  message: string;
  sheetName: string;
  timestamp: string;
}
