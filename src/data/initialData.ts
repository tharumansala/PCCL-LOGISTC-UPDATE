import { ReferenceData, ImportShipment, ExportShipment } from '../types/pccl';

export const INITIAL_REFERENCE_DATA: ReferenceData = {
  product: 'Liquid Chlorine in 900 kg Capacity Cylinders',
  suppliers: [
    'Chemfab Alkalis Limited',
    'Grasim Industries Limited',
    'DCW Limited',
    'Meghmani Finechem Limited',
    'DCM Shriram Limited',
    'Tamilnadu Petroproducts Limited'
  ],
  shippingLines: [
    'Maersk Line',
    'MSC Mediterranean Shipping Company',
    'CMA CGM',
    'Hapag-Lloyd Lanka',
    'Ocean Network Express (ONE)',
    'X-Press Feeders Lanka'
  ],
  vessels: [
    'MV SSL Brahmaputra',
    'MV Hansa Homburg',
    'MV Asiatic Dawn',
    'MV X-Press Godavari',
    'MV OEL Badrinath',
    'MV MTT Samalaju',
    'MV Schubert'
  ],
  clearanceTypes: [
    'Colombo Sea Port / Normal Customs Clearance',
    'Direct Delivery / Port to Paranthan Plant',
    'Green Channel Clearance',
    'Bonded Storage Customs Clearance'
  ],
  tenders: []
};

export const INITIAL_IMPORT_SHIPMENTS: ImportShipment[] = [];

export const INITIAL_EXPORT_SHIPMENTS: ExportShipment[] = [];
