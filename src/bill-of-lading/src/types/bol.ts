export type CopyType = 'NON_NEGOTIABLE' | 'ORIGINAL' | 'SPECIMEN' | 'SEAWAY_BILL';
export type LanguageMode = 'bilingual' | 'ar' | 'en';
export type CurrencyCode = 'USD' | 'SAR' | 'AUD';
export type FreightTerm = 'PREPAID' | 'COLLECT';
export type ZoneStatus = 'OK' | 'S' | 'D' | 'N';

export type InspectionZoneId =
  | 'front_bumper'
  | 'hood'
  | 'right_fender'
  | 'right_doors'
  | 'roof_glass'
  | 'left_fender'
  | 'left_doors'
  | 'rear_trunk'
  | 'wheels'
  | 'interior';

export interface PartyInfo {
  nameAr: string;
  nameEn: string;
  address: string;
  addressEn?: string;
  cityCountryAr: string;
  cityCountryEn: string;
  phone: string;
  email: string;
  taxIdLabel: string;
  taxId: string;
}

export interface CarrierInfo {
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  address: string;
  addressEn?: string;
  phone: string;
  email: string;
  website: string;
  scac: string;
  licenseNo: string;
}

export interface RoutingInfo {
  placeOfReceiptAr: string;
  placeOfReceiptEn: string;
  portOfLoadingAr: string;
  portOfLoadingEn: string;
  polCode: string;
  transshipmentAr: string;
  transshipmentEn: string;
  tspCode: string;
  portOfDischargeAr: string;
  portOfDischargeEn: string;
  podCode: string;
  placeOfDeliveryAr: string;
  placeOfDeliveryEn: string;
  vesselName: string;
  voyageNo: string;
  imoNo: string;
  flag: string;
  serviceMode: string;
  shippingMethodAr: string;
  shippingMethodEn: string;
  incoterms: string;
  freightPayableAtAr: string;
  freightPayableAtEn: string;
  transitDays: number;
  distanceNm: string;
  deliveryAgentName: string;
  deliveryAgentAddress: string;
  deliveryAgentPhone: string;
}

export interface ContainerInfo {
  containerNo: string;
  containerType: string;
  sealNo: string;
  customsSealNo: string;
  tareWeightKg: number;
  packageCount: number;
  packageDescAr: string;
  packageDescEn: string;
}

export interface VehicleInfo {
  makeAr: string;
  makeEn: string;
  modelAr: string;
  modelEn: string;
  year: string;
  bodyTypeAr: string;
  bodyTypeEn: string;
  colorAr: string;
  colorEn: string;
  colorCode: string;
  colorHex: string;
  colorHexLight: string;
  colorHexDark: string;
  interiorAr: string;
  interiorEn: string;
  vin: string;
  engineNo: string;
  engineSpec: string;
  fuelTypeAr: string;
  fuelTypeEn: string;
  transmissionAr: string;
  transmissionEn: string;
  steering: 'LHD' | 'RHD';
  odometerKm: number;
  plateNo: string;
  conditionAr: string;
  conditionEn: string;
  hsCode: string;
  unCode: string;
  netWeightKg: number;
  lashingWeightKg: number;
  lengthM: number;
  widthM: number;
  heightM: number;
  declaredValue: number;
  keysCount: string;
  keysCountEn?: string;
  fuelLevelPct: number;
  handlingNotesAr: string;
  handlingNotesEn: string;
  photoUrl: string;
}

export interface FreightCharge {
  id: string;
  labelAr: string;
  labelEn: string;
  basis: string;
  amount: number;
  term: FreightTerm;
}

export interface ChecklistItem {
  id: string;
  labelAr: string;
  labelEn: string;
  checked: boolean;
}

export interface InspectionInfo {
  reportNo: string;
  inspectedAtAr: string;
  inspectedAtEn: string;
  inspectionDate: string;
  zones: Record<InspectionZoneId, ZoneStatus>;
  notesAr: string;
  notesEn: string;
  checklist: ChecklistItem[];
  accessories: ChecklistItem[];
}

export type FontSectionId =
  // Page 1 — Bill of Lading
  | 'p1_carrier'
  | 'p1_title'
  | 'p1_bl_number'
  | 'p1_shipper'
  | 'p1_consignee'
  | 'p1_notify'
  | 'p1_refs'
  | 'p1_service'
  | 'p1_agent'
  | 'p1_corridor'
  | 'p1_routing'
  | 'p1_cargo_header'
  | 'p1_container'
  | 'p1_vehicle_title'
  | 'p1_vin'
  | 'p1_vehicle_specs'
  | 'p1_weights'
  | 'p1_handling'
  | 'p1_summary'
  | 'p1_charges'
  | 'p1_receipt_clause'
  | 'p1_issue'
  | 'p1_signature'
  | 'p1_footer'
  // Page 2 — Inspection Report & Terms
  | 'p2_header'
  | 'p2_summary'
  | 'p2_zones'
  | 'p2_remarks'
  | 'p2_checklist'
  | 'p2_accessories'
  | 'p2_signoff'
  | 'p2_terms_head'
  | 'p2_term_1'
  | 'p2_term_2'
  | 'p2_term_3'
  | 'p2_term_4'
  | 'p2_term_5'
  | 'p2_term_6'
  | 'p2_term_7'
  | 'p2_term_8'
  | 'p2_footer';

export type FontScales = Record<FontSectionId, number>;

export interface DocumentOptions {
  showStamp: boolean;
  showCleanStamp: boolean;
  showWatermark: boolean;
  showPhotoOnPage1: boolean;
  showQr: boolean;
  showBarcode: boolean;
  showSignature: boolean;
  includePage2: boolean;
  autoExpandPages: boolean;
}

export interface SignatoryInfo {
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  inspectorName: string;
  shipperRepName: string;
}

export interface BillOfLadingData {
  copyType: CopyType;
  languageMode: LanguageMode;
  blNumber: string;
  bookingNo: string;
  exportRef: string;
  importApprovalRef: string;
  originalsCountAr: string;
  originalsCountEn: string;
  issuePlaceAr: string;
  issuePlaceEn: string;
  issueDate: string;
  shippedOnBoardDate: string;
  etaDate: string;
  currency: CurrencyCode;
  carrier: CarrierInfo;
  shipper: PartyInfo;
  consignee: PartyInfo;
  notifyParty: PartyInfo;
  routing: RoutingInfo;
  container: ContainerInfo;
  vehicle: VehicleInfo;
  charges: FreightCharge[];
  inspection: InspectionInfo;
  signatory: SignatoryInfo;
  options: DocumentOptions;
  fontScales: FontScales;
}
