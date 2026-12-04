export type ShipmentType = 'Export' | 'Import';
export type TenderPackagingType = 'Company Cylinders' | 'Suppliers Cylinders';
export type ShipmentStatus = 'Upcoming' | 'In Transit' | 'Overdue' | 'Completed';
export type ModApprovalStatus = 'Done' | 'Pending' | 'N/A';
export type OblSentStatus = 'Yes' | 'No' | 'N/A';

export interface UpcomingShipment {
  id: string;
  tenderNo: string;
  supplier: string;
  tenderType: TenderPackagingType;
  shipmentType: ShipmentType;
  quantityMT: number;
  cylindersCount: number;
  containersCount: number;
  vessel: string;
  voyage: string;
  shipmentDate: string; // YYYY-MM-DD: Arrival for Import, Departure for Export
  modApproval: ModApprovalStatus; // Import only ('Done' | 'Pending'), 'N/A' for Export
  oblSent: OblSentStatus; // Export only ('Yes' | 'No'), 'N/A' for Import
  expectedDeliveryDate: string; // Import only (YYYY-MM-DD), 'N/A' for Export
  status: ShipmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpcomingShipmentFilterState {
  searchQuery: string;
  shipmentType: 'All' | ShipmentType;
  statusTab: 'active' | 'completed' | 'all';
  statusFilter: 'All' | ShipmentStatus;
  startDate: string;
  endDate: string;
}
