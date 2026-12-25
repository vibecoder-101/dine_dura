export type VerificationStatus = 'verified' | 'pending_review' | 'provisional';

export type ProductCategory =
  | 'plate'
  | 'tray'
  | 'bowl'
  | 'cup'
  | 'cutlery'
  | 'napkin'
  | 'dustbin-liner';

export type OccasionSlug =
  | 'travel'
  | 'prasad'
  | 'pooja'
  | 'snacks'
  | 'meal'
  | 'individual'
  | 'family'
  | 'function';

export interface Material {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  sourceStory: string;
  image: string;
  realImage?: string;
  verificationStatus: VerificationStatus;
  approvedClaims: string[];
  pendingClaims: string[];
  safetyNotice?: string;
  disposalGuidance: string;
  useGuidance: string;
  regulatoryNote: string;
}

export interface ComplianceDocument {
  id: string;
  sku: string;
  materialId: string;
  documentType: 'food_contact_report' | 'compostability_cert' | 'supplier_declaration' | 'botanical_review';
  title: string;
  issuer: string;
  reportNo: string;
  issuedAt: string;
  validUntil: string;
  status: 'verified' | 'pending' | 'expired';
  reviewer: string;
  notes: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: ProductCategory;
  materialId: string;
  sizeLabel: string;
  capacity?: string;
  compartments?: number;
  unitLabel: string;
  unitPrice: number; // Selling price per single piece/unit (INR)
  costPrice: number; // Internal cost reference for margin reporting
  gstRate: number;
  hsnCode: string;
  stock: number;
  reservedStock: number;
  reorderThreshold: number;
  image: string;
  realImage?: string;
  verifiedClaims: string[];
  unverifiedClaims: string[];
  coatingNote?: string;
  useGuidance: string;
  disposalNote: string;
  isAddonEligible: boolean;
  active: boolean;
}

export interface OccasionCategory {
  id: string;
  slug: OccasionSlug;
  name: string;
  shortTitle: string;
  description: string;
  badgeLabel: string;
  image: string;
  iconName: 'Backpack' | 'Flame' | 'Sparkles' | 'Cookie' | 'UtensilsCrossed' | 'User' | 'Users' | 'CalendarCheck';
  featuredOnHome: boolean;
  sortOrder: number;
  active: boolean;
}

export interface PackageItem {
  productVariantId: string;
  quantity: number;
  mandatory: boolean;
  displayLabel?: string;
  sortOrder: number;
}

export interface PackageVariant {
  id: string;
  templateId: string;
  sku: string;
  label: string; // e.g., "4 Persons (3CT Meal Tray)"
  edition?: string; // e.g., "Classic", "Elite", "Eco Fusion"
  servesCount: number;
  servingAssumption: string; // e.g., "1 complete meal per person"
  basePrice: number;
  compareAtPrice?: number;
  materialSummary: string;
  active: boolean;
  items: PackageItem[];
}

export interface PackageTemplate {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  occasionSlug: OccasionSlug;
  badgeText: string;
  tagline: string;
  description: string;
  studioImage: string;
  realImage: string;
  galleryImages: { src: string; caption: string; kind: 'studio' | 'real' }[];
  featuredOnHome: boolean;
  homeCardSubtitle: string;
  homeMaterialLabel: string;
  publishStatus: 'published' | 'draft';
  servingRangeLabel: string;
  confirmedBoxNote?: string;
  variants: PackageVariant[];
}

export interface ComputedPackageItem {
  productVariantId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  sizeLabel: string;
  materialId: string;
  materialName: string;
  materialStatus: VerificationStatus;
  quantityPerPack: number;
  totalQuantity: number;
  mandatory: boolean;
  isLiner: boolean;
  unitPrice: number;
  availableStock: number;
  maxPacksBySku: number;
  verifiedClaims: string[];
  realImage?: string;
}

export interface InventoryLedgerEntry {
  id: string;
  productVariantId: string;
  sku: string;
  movementType: 'purchase' | 'reservation' | 'release' | 'sale' | 'adjustment' | 'return' | 'damage';
  quantityDelta: number;
  reference: string;
  reason: string;
  actor: string;
  createdAt: string;
}

export interface OrderItemComponent {
  sku: string;
  nameSnapshot: string;
  materialSnapshot: string;
  sizeSnapshot: string;
  quantitySnapshot: number;
  isLiner: boolean;
  picked?: boolean;
}

export interface OrderItem {
  id: string;
  lineType: 'package' | 'addon' | 'custom_pack';
  packageTemplateId?: string;
  packageVariantId?: string;
  productVariantId?: string;
  sku: string;
  nameSnapshot: string;
  variantLabelSnapshot: string;
  servesCountSnapshot?: number;
  quantity: number;
  unitPriceSnapshot: number;
  lineTotalSnapshot: number;
  components: OrderItemComponent[];
}

export type OrderStatus =
  | 'Pending Payment'
  | 'Confirmed'
  | 'Paid / Confirmed'
  | 'Picking'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'On Hold'
  | 'Cancelled'
  | 'Refunded';

export interface Order {
  customerId?: string;
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod';
  paymentReference?: string;
  simulated?: boolean;
  processedWebhookIds: string[];
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  delivery: {
    address: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    zoneLabel: string;
    estimatedDays: string;
  };
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  gstAmount: number;
  shippingFee: number;
  totalAmount: number;
  items: OrderItem[];
  trackingRef?: string;
  statusHistory: { status: OrderStatus; timestamp: string; note: string; actor: string }[];
}

export interface PincodeZone {
  prefix: string;
  city: string;
  state: string;
  serviceable: boolean;
  shippingFee: number;
  freeShippingAbove: number;
  estimatedDays: string;
  codAvailable: boolean;
}

export interface CustomQuoteEnquiry {
  id: string;
  createdAt: string;
  occasion: string;
  guestCount: number;
  eventDate?: string;
  contactName: string;
  phone: string;
  email?: string;
  pincode: string;
  notes?: string;
  selectedItems: { productVariantId: string; sku: string; name: string; quantity: number }[];
  linerIncluded: boolean;
  estimatedTotal: number;
  status: 'submitted' | 'reviewed' | 'quoted' | 'approved';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: 'Super Admin' | 'Catalogue Manager' | 'Operations Manager' | 'Customer Support' | 'System';
  action: string;
  entityType: 'package' | 'product' | 'inventory' | 'material' | 'order' | 'compliance' | 'quote';
  entityId: string;
  summary: string;
}

export interface DatabaseState {
  materials: Material[];
  complianceDocs: ComplianceDocument[];
  products: ProductVariant[];
  occasions: OccasionCategory[];
  packages: PackageTemplate[];
  inventoryLedger: InventoryLedgerEntry[];
  orders: Order[];
  quotes: CustomQuoteEnquiry[];
  auditLogs: AuditLogEntry[];
}
