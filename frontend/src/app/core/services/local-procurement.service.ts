import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

export type ProcurementCategory =
  | 'Mechanical'
  | 'Electronics'
  | 'Packaging'
  | 'Safety'
  | 'Raw Materials';

export const PROCUREMENT_CATEGORIES: ProcurementCategory[] = [
  'Mechanical',
  'Electronics',
  'Packaging',
  'Safety',
  'Raw Materials'
];

export type SupplierStatus = 'Active' | 'Inactive';

export interface LocalSupplier {
  id: number;
  supplierCode: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  rating: number;
  category: ProcurementCategory;
  status: SupplierStatus;
}

export type NewSupplierInput = Omit<LocalSupplier, 'id' | 'supplierCode'>;

export interface LocalProduct {
  id: number;
  sku: string;
  name: string;
  category: ProcurementCategory;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  unit: string;
}

export type NewProductInput = Omit<LocalProduct, 'id'>;

export type RequisitionPriority = 'High' | 'Medium' | 'Low';
export type RequisitionStatus = 'Pending' | 'Approved' | 'Rejected' | 'Fulfilled';

export interface LocalRequisition {
  id: number;
  requisitionNumber: string;
  department: string;
  requestedBy: string;
  requestDate: string;
  priority: RequisitionPriority;
  status: RequisitionStatus;
  estimatedTotal: number;
}

export type NewRequisitionInput = Omit<LocalRequisition, 'id' | 'requisitionNumber'>;

export type QuotationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface LocalQuotation {
  id: number;
  quotationNumber: string;
  supplier: string;
  reference: string;
  quotedAmount: number;
  deliveryDays: number;
  validityDate: string;
  status: QuotationStatus;
}

export type NewQuotationInput = Omit<LocalQuotation, 'id' | 'quotationNumber'>;

export type PurchaseOrderStatus =
  | 'Pending'
  | 'Approved'
  | 'Ordered'
  | 'Received'
  | 'Cancelled';

export interface LocalPurchaseOrder {
  id: number;
  poNumber: string;
  supplier: string;
  product: string;
  category: ProcurementCategory;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  orderDate: string;
  status: PurchaseOrderStatus;
}

export type NewPurchaseOrderInput = Omit<
  LocalPurchaseOrder,
  'id' | 'poNumber' | 'totalAmount'
>;

export interface ProcurementStoreState {
  version: number;
  suppliers: LocalSupplier[];
  products: LocalProduct[];
  requisitions: LocalRequisition[];
  quotations: LocalQuotation[];
  purchaseOrders: LocalPurchaseOrder[];
}

const STORAGE_KEY = 'dvz_procurement_store_v4';
const SCHEMA_VERSION = 4;

function createSeedState(): ProcurementStoreState {
  // 17 Suppliers across all 5 categories
  const suppliers: LocalSupplier[] = [
    { id: 1, supplierCode: 'SUP-1001', name: 'Tata Steel Downstream Products Ltd', contactPerson: 'Sunil Deshmukh', email: 'contact@tatasteel.com', phone: '+91-22-66658282', city: 'Mumbai', rating: 4.9, category: 'Raw Materials', status: 'Active' },
    { id: 2, supplierCode: 'SUP-1002', name: 'Hindalco Alloys & Metals Corp', contactPerson: 'Rajeshwari Rao', email: 'metals@hindalco.com', phone: '+91-22-66917000', city: 'Mumbai', rating: 4.7, category: 'Raw Materials', status: 'Active' },
    { id: 3, supplierCode: 'SUP-1003', name: 'JSW Coated Steel Solutions', contactPerson: 'Arjun Mehta', email: 'sales@jswcoated.in', phone: '+91-22-42861000', city: 'Pune', rating: 4.5, category: 'Raw Materials', status: 'Active' },
    { id: 4, supplierCode: 'SUP-1004', name: 'Vedanta Industrial Metals Ltd', contactPerson: 'Kavita Nair', email: 'supply@vedantametals.com', phone: '+91-124-4593000', city: 'Gurugram', rating: 4.2, category: 'Raw Materials', status: 'Inactive' },
    { id: 5, supplierCode: 'SUP-1005', name: 'SKF India Bearings & Seals', contactPerson: 'Ramesh Nambiar', email: 'sales@skfindia.com', phone: '+91-20-66112500', city: 'Pune', rating: 4.8, category: 'Mechanical', status: 'Active' },
    { id: 6, supplierCode: 'SUP-1006', name: 'Bosch Rexroth Hydraulics India', contactPerson: 'Karan Verma', email: 'orders@boschrexroth.co.in', phone: '+91-80-67571000', city: 'Bengaluru', rating: 4.9, category: 'Mechanical', status: 'Active' },
    { id: 7, supplierCode: 'SUP-1007', name: 'Timken Precision Drivetrain India', contactPerson: 'Manoj Tiwari', email: 'orders@timken.in', phone: '+91-44-27452000', city: 'Chennai', rating: 4.6, category: 'Mechanical', status: 'Active' },
    { id: 8, supplierCode: 'SUP-1008', name: 'Festo Pneumatic Systems Pvt Ltd', contactPerson: 'Neha Kapoor', email: 'support@festo.in', phone: '+91-80-40515000', city: 'Bengaluru', rating: 4.4, category: 'Mechanical', status: 'Active' },
    { id: 9, supplierCode: 'SUP-1009', name: 'Larsen & Toubro Electrical & Automation', contactPerson: 'Pooja Iyer', email: 'info@ltts.com', phone: '+91-22-67525656', city: 'Mumbai', rating: 4.8, category: 'Electronics', status: 'Active' },
    { id: 10, supplierCode: 'SUP-1010', name: 'Siemens Industrial Controls India', contactPerson: 'Ananya Kulkarni', email: 'supply@siemens-ind.in', phone: '+91-22-39677000', city: 'Thane', rating: 4.9, category: 'Electronics', status: 'Active' },
    { id: 11, supplierCode: 'SUP-1011', name: 'Schneider Electric Automation Hub', contactPerson: 'Rohit Menon', email: 'b2b@schneider.in', phone: '+91-80-45540000', city: 'Bengaluru', rating: 4.6, category: 'Electronics', status: 'Active' },
    { id: 12, supplierCode: 'SUP-1012', name: 'Uflex Industrial Packaging Ltd', contactPerson: 'Vikram Malhotra', email: 'orders@uflexpack.in', phone: '+91-120-4012345', city: 'Noida', rating: 4.5, category: 'Packaging', status: 'Active' },
    { id: 13, supplierCode: 'SUP-1013', name: 'Supreme Corrugated & Stretch Films', contactPerson: 'Nikhil Bansal', email: 'dispatch@supremepack.in', phone: '+91-11-45678910', city: 'Gurugram', rating: 4.3, category: 'Packaging', status: 'Active' },
    { id: 14, supplierCode: 'SUP-1014', name: 'Essel Propack Industrial Cartons', contactPerson: 'Shreya Ghosh', email: 'sales@esselpack.in', phone: '+91-33-24415600', city: 'Kolkata', rating: 4.1, category: 'Packaging', status: 'Inactive' },
    { id: 15, supplierCode: 'SUP-1015', name: '3M Industrial Safety & PPE India', contactPerson: 'Meera Krishnan', email: 'safety@3mindia.com', phone: '+91-80-22231414', city: 'Bengaluru', rating: 4.9, category: 'Safety', status: 'Active' },
    { id: 16, supplierCode: 'SUP-1016', name: 'Karam Safety Equipment Pvt Ltd', contactPerson: 'Harsh Vardhan', email: 'sales@karam.in', phone: '+91-522-4025600', city: 'Lucknow', rating: 4.7, category: 'Safety', status: 'Active' },
    { id: 17, supplierCode: 'SUP-1017', name: 'Honeywell Industrial PPE Systems', contactPerson: 'Deepak Sharma', email: 'ppe@honeywell.in', phone: '+91-20-66039400', city: 'Pune', rating: 4.6, category: 'Safety', status: 'Active' },
    { id: 18, supplierCode: 'SUP-1018', name: 'Bharat Forge Industrial Components', contactPerson: 'Siddharth Kalyani', email: 'procurement@bharatforge.com', phone: '+91-20-67042500', city: 'Pune', rating: 4.8, category: 'Mechanical', status: 'Active' },
    { id: 19, supplierCode: 'SUP-1019', name: 'Schaeffler India Motion Tech', contactPerson: 'Praveen Rao', email: 'sales@schaeffler.co.in', phone: '+91-265-6192000', city: 'Vadodara', rating: 4.7, category: 'Mechanical', status: 'Active' },
    { id: 20, supplierCode: 'SUP-1020', name: 'Parker Hannifin Motion & Control', contactPerson: 'Anil Bhatia', email: 'orders@parker.in', phone: '+91-22-41242500', city: 'Navi Mumbai', rating: 4.8, category: 'Mechanical', status: 'Active' },
    { id: 21, supplierCode: 'SUP-1021', name: 'NRB Bearings & Precision Parts', contactPerson: 'Sonal Chawla', email: 'info@nrbbearings.com', phone: '+91-22-22664160', city: 'Mumbai', rating: 4.4, category: 'Mechanical', status: 'Active' },
    { id: 22, supplierCode: 'SUP-1022', name: 'ABB India Electrification & Drives', contactPerson: 'Raghavendra Kulkarni', email: 'drives@in.abb.com', phone: '+91-80-22949150', city: 'Bengaluru', rating: 4.9, category: 'Electronics', status: 'Active' },
    { id: 23, supplierCode: 'SUP-1023', name: 'Omron Automation India Pvt Ltd', contactPerson: 'Tanvi Deshmukh', email: 'automation@omron.in', phone: '+91-124-4191600', city: 'Gurugram', rating: 4.7, category: 'Electronics', status: 'Active' },
    { id: 24, supplierCode: 'SUP-1024', name: 'Havells Industrial Switchgear', contactPerson: 'Gaurav Gupta', email: 'b2b@havells.com', phone: '+91-120-3331000', city: 'Noida', rating: 4.5, category: 'Electronics', status: 'Active' },
    { id: 25, supplierCode: 'SUP-1025', name: 'Delta Electronics India Power', contactPerson: 'Vivek Nambiar', email: 'sales@deltaww.in', phone: '+91-4344-278500', city: 'Hosur', rating: 4.6, category: 'Electronics', status: 'Inactive' },
    { id: 26, supplierCode: 'SUP-1026', name: 'TCPL Packaging & Cartons Ltd', contactPerson: 'Aarti Singhania', email: 'orders@tcpl.in', phone: '+91-22-61646000', city: 'Mumbai', rating: 4.6, category: 'Packaging', status: 'Active' },
    { id: 27, supplierCode: 'SUP-1027', name: 'Huhtamaki Flexible Packaging India', contactPerson: 'Kunal Shah', email: 'supply@huhtamaki.in', phone: '+91-22-61740100', city: 'Thane', rating: 4.7, category: 'Packaging', status: 'Active' },
    { id: 28, supplierCode: 'SUP-1028', name: 'Mold-Tek Industrial Containers', contactPerson: 'Srinivas Reddy', email: 'sales@moldtekpackaging.com', phone: '+91-40-40300300', city: 'Hyderabad', rating: 4.4, category: 'Packaging', status: 'Active' },
    { id: 29, supplierCode: 'SUP-1029', name: 'Signode India Strapping Systems', contactPerson: 'Pankaj Verma', email: 'dispatch@signode.in', phone: '+91-40-27894200', city: 'Hyderabad', rating: 4.5, category: 'Packaging', status: 'Active' },
    { id: 30, supplierCode: 'SUP-1030', name: 'MSA Safety India Pvt Ltd', contactPerson: 'Neha Agarwal', email: 'ppe@msasafety.in', phone: '+91-33-40086500', city: 'Kolkata', rating: 4.8, category: 'Safety', status: 'Active' },
    { id: 31, supplierCode: 'SUP-1031', name: 'Udyogi Industrial Safety Gear', contactPerson: 'Subhash Bose', email: 'orders@udyogi.com', phone: '+91-33-22871234', city: 'Kolkata', rating: 4.4, category: 'Safety', status: 'Active' },
    { id: 32, supplierCode: 'SUP-1032', name: 'Mallcom India PPE & Footwear', contactPerson: 'Ritika Sen', email: 'sales@mallcom.in', phone: '+91-33-40161000', city: 'Kolkata', rating: 4.3, category: 'Safety', status: 'Inactive' },
    { id: 33, supplierCode: 'SUP-1033', name: 'Drager Safety Industrial India', contactPerson: 'Ashok Menon', email: 'safety@draeger.in', phone: '+91-22-61335600', city: 'Mumbai', rating: 4.9, category: 'Safety', status: 'Active' },
    { id: 34, supplierCode: 'SUP-1034', name: 'Jindal Stainless Industrial Alloys', contactPerson: 'Rohan Jindal', email: 'b2b@jindalstainless.com', phone: '+91-11-26188345', city: 'New Delhi', rating: 4.8, category: 'Raw Materials', status: 'Active' },
    { id: 35, supplierCode: 'SUP-1035', name: 'SAIL Steel & Plates Marketing', contactPerson: 'Devendra Prasad', email: 'orders@sail.co.in', phone: '+91-11-24367481', city: 'New Delhi', rating: 4.6, category: 'Raw Materials', status: 'Active' },
    { id: 36, supplierCode: 'SUP-1036', name: 'NALCO Aluminum Ingots & Sheets', contactPerson: 'Biswajit Patnaik', email: 'sales@nalcoindia.com', phone: '+91-674-2301988', city: 'Bhubaneswar', rating: 4.5, category: 'Raw Materials', status: 'Active' },
    { id: 37, supplierCode: 'SUP-1037', name: 'ArcelorMittal Nippon Steel India', contactPerson: 'Kiran Patel', email: 'supply@amns.in', phone: '+91-261-6682400', city: 'Surat', rating: 4.7, category: 'Raw Materials', status: 'Active' }
  ];

  // 20 Products (4 per category)
  const products: LocalProduct[] = [
    { id: 1, sku: 'PRD-MEC-001', name: 'Deep Groove Ball Bearing 6208-2RS', category: 'Mechanical', unitPrice: 680, stockQuantity: 320, reorderLevel: 80, unit: 'PCS' },
    { id: 2, sku: 'PRD-MEC-002', name: 'Proportional Flow Control Valve 24V', category: 'Mechanical', unitPrice: 18250, stockQuantity: 28, reorderLevel: 10, unit: 'PCS' },
    { id: 3, sku: 'PRD-MEC-003', name: 'Nitrile Rubber O-Ring Kit (Metric)', category: 'Mechanical', unitPrice: 1250, stockQuantity: 145, reorderLevel: 40, unit: 'SET' },
    { id: 4, sku: 'PRD-MEC-004', name: 'Tapered Roller Bearing 30208', category: 'Mechanical', unitPrice: 1120, stockQuantity: 210, reorderLevel: 60, unit: 'PCS' },

    { id: 5, sku: 'PRD-ELC-001', name: 'PLC Digital Output Module 16-Channel', category: 'Electronics', unitPrice: 9400, stockQuantity: 42, reorderLevel: 12, unit: 'PCS' },
    { id: 6, sku: 'PRD-ELC-002', name: 'SINAMICS Variable Frequency Drive 5.5kW', category: 'Electronics', unitPrice: 32400, stockQuantity: 14, reorderLevel: 5, unit: 'PCS' },
    { id: 7, sku: 'PRD-ELC-003', name: 'Industrial 24V DC SMPS Power Supply 10A', category: 'Electronics', unitPrice: 3650, stockQuantity: 68, reorderLevel: 20, unit: 'PCS' },
    { id: 8, sku: 'PRD-ELC-004', name: 'Inductive Proximity Sensor M12 PNP', category: 'Electronics', unitPrice: 1180, stockQuantity: 190, reorderLevel: 50, unit: 'PCS' },

    { id: 9, sku: 'PRD-PKG-001', name: '5-Ply Heavy Duty Corrugated Cartons', category: 'Packaging', unitPrice: 145, stockQuantity: 1850, reorderLevel: 400, unit: 'BOX' },
    { id: 10, sku: 'PRD-PKG-002', name: 'Machine Grade LLDPE Stretch Wrap Roll', category: 'Packaging', unitPrice: 690, stockQuantity: 260, reorderLevel: 75, unit: 'ROLL' },
    { id: 11, sku: 'PRD-PKG-003', name: 'PET Heavy Duty Strapping Roll 16mm', category: 'Packaging', unitPrice: 1450, stockQuantity: 95, reorderLevel: 25, unit: 'ROLL' },
    { id: 12, sku: 'PRD-PKG-004', name: 'Heat-Treated Euro Wooden Pallets', category: 'Packaging', unitPrice: 980, stockQuantity: 140, reorderLevel: 35, unit: 'PCS' },

    { id: 13, sku: 'PRD-SAF-001', name: 'Industrial Cut-Resistant Kevlar Gloves', category: 'Safety', unitPrice: 420, stockQuantity: 480, reorderLevel: 120, unit: 'PAIR' },
    { id: 14, sku: 'PRD-SAF-002', name: 'Full Body Fall Arrest Safety Harness', category: 'Safety', unitPrice: 2850, stockQuantity: 54, reorderLevel: 15, unit: 'PCS' },
    { id: 15, sku: 'PRD-SAF-003', name: 'Steel-Toe Composite Safety Shoes', category: 'Safety', unitPrice: 1450, stockQuantity: 135, reorderLevel: 30, unit: 'PAIR' },
    { id: 16, sku: 'PRD-SAF-004', name: 'HDPE Ratchet-Fit Safety Helmets', category: 'Safety', unitPrice: 380, stockQuantity: 310, reorderLevel: 80, unit: 'PCS' },

    { id: 17, sku: 'PRD-RAW-001', name: 'Structural Steel Angles 50x50x5mm', category: 'Raw Materials', unitPrice: 54500, stockQuantity: 24, reorderLevel: 8, unit: 'TON' },
    { id: 18, sku: 'PRD-RAW-002', name: 'Cold Rolled Steel Sheets 2mm (CRCA)', category: 'Raw Materials', unitPrice: 61000, stockQuantity: 18, reorderLevel: 6, unit: 'TON' },
    { id: 19, sku: 'PRD-RAW-003', name: 'Aluminum 6061-T6 Extruded Bar Stock', category: 'Raw Materials', unitPrice: 48200, stockQuantity: 15, reorderLevel: 5, unit: 'TON' },
    { id: 20, sku: 'PRD-RAW-004', name: 'SS 304 Stainless Steel Seamless Pipes', category: 'Raw Materials', unitPrice: 74000, stockQuantity: 12, reorderLevel: 4, unit: 'TON' },

    { id: 21, sku: 'PRD-MEC-005', name: 'Axial Piston Hydraulic Pump A10VSO', category: 'Mechanical', unitPrice: 46500, stockQuantity: 16, reorderLevel: 5, unit: 'PCS' },
    { id: 22, sku: 'PRD-MEC-006', name: 'Pillow Block Bearing Unit UCP208', category: 'Mechanical', unitPrice: 1950, stockQuantity: 110, reorderLevel: 30, unit: 'PCS' },
    { id: 23, sku: 'PRD-MEC-007', name: 'Precision Linear Guide Rail 1200mm', category: 'Mechanical', unitPrice: 6400, stockQuantity: 45, reorderLevel: 12, unit: 'PCS' },
    { id: 24, sku: 'PRD-MEC-008', name: 'Pneumatic Air Preparation FRL Unit', category: 'Mechanical', unitPrice: 4950, stockQuantity: 62, reorderLevel: 18, unit: 'SET' },

    { id: 25, sku: 'PRD-ELC-005', name: 'SIMATIC HMI 7-Inch Touch Panel', category: 'Electronics', unitPrice: 28900, stockQuantity: 19, reorderLevel: 6, unit: 'PCS' },
    { id: 26, sku: 'PRD-ELC-006', name: '3-Pole Molded Case Circuit Breaker 100A', category: 'Electronics', unitPrice: 4850, stockQuantity: 85, reorderLevel: 25, unit: 'PCS' },
    { id: 27, sku: 'PRD-ELC-007', name: 'Managed Industrial Ethernet Switch 8-Port', category: 'Electronics', unitPrice: 16800, stockQuantity: 27, reorderLevel: 8, unit: 'PCS' },
    { id: 28, sku: 'PRD-ELC-008', name: 'Rotary Incremental Encoder 1024 PPR', category: 'Electronics', unitPrice: 6850, stockQuantity: 52, reorderLevel: 15, unit: 'PCS' },

    { id: 29, sku: 'PRD-PKG-005', name: 'VCI Anti-Corrosion Polythene Bags', category: 'Packaging', unitPrice: 28, stockQuantity: 3400, reorderLevel: 800, unit: 'PCS' },
    { id: 30, sku: 'PRD-PKG-006', name: 'BOPP Acrylic Packaging Tape (72-Roll Box)', category: 'Packaging', unitPrice: 2340, stockQuantity: 120, reorderLevel: 30, unit: 'BOX' },
    { id: 31, sku: 'PRD-PKG-007', name: '2-Layer Air Bubble Cushion Wrap 100m', category: 'Packaging', unitPrice: 1120, stockQuantity: 175, reorderLevel: 45, unit: 'ROLL' },
    { id: 32, sku: 'PRD-PKG-008', name: 'Thermal Transfer Barcode Labels (5000/Roll)', category: 'Packaging', unitPrice: 780, stockQuantity: 210, reorderLevel: 50, unit: 'ROLL' },

    { id: 33, sku: 'PRD-SAF-005', name: 'Polycarbonate Anti-Fog Safety Goggles', category: 'Safety', unitPrice: 265, stockQuantity: 540, reorderLevel: 120, unit: 'PCS' },
    { id: 34, sku: 'PRD-SAF-006', name: 'N95 Particulate Respirator Masks (20/Box)', category: 'Safety', unitPrice: 840, stockQuantity: 230, reorderLevel: 60, unit: 'BOX' },
    { id: 35, sku: 'PRD-SAF-007', name: 'Lockout Tagout (LOTO) Master Kit', category: 'Safety', unitPrice: 4950, stockQuantity: 34, reorderLevel: 10, unit: 'SET' },
    { id: 36, sku: 'PRD-SAF-008', name: 'ABC Dry Powder Fire Extinguisher 6kg', category: 'Safety', unitPrice: 2150, stockQuantity: 76, reorderLevel: 20, unit: 'PCS' },

    { id: 37, sku: 'PRD-RAW-005', name: 'Electrolytic Copper Busbar Flats', category: 'Raw Materials', unitPrice: 89500, stockQuantity: 9, reorderLevel: 3, unit: 'TON' },
    { id: 38, sku: 'PRD-RAW-006', name: 'Galvanized Iron (GI) Coil 1.2mm', category: 'Raw Materials', unitPrice: 57800, stockQuantity: 22, reorderLevel: 6, unit: 'TON' },
    { id: 39, sku: 'PRD-RAW-007', name: 'EN24 Alloy Steel Round Bars 60mm', category: 'Raw Materials', unitPrice: 71200, stockQuantity: 14, reorderLevel: 4, unit: 'TON' },
    { id: 40, sku: 'PRD-RAW-008', name: 'Hot Rolled Mild Steel Plates 10mm', category: 'Raw Materials', unitPrice: 55600, stockQuantity: 26, reorderLevel: 8, unit: 'TON' }
  ];

  // 17 Requisitions across departments and statuses
  const requisitions: LocalRequisition[] = [
    { id: 1, requisitionNumber: 'REQ-2026-001', department: 'Production & Press Shop', requestedBy: 'Amitabh Roy', requestDate: '2026-01-12', priority: 'High', status: 'Fulfilled', estimatedTotal: 96500 },
    { id: 2, requisitionNumber: 'REQ-2026-002', department: 'Electrical & Automation', requestedBy: 'Deepak Joshi', requestDate: '2026-01-24', priority: 'High', status: 'Approved', estimatedTotal: 142000 },
    { id: 3, requisitionNumber: 'REQ-2026-003', department: 'Mechanical Maintenance', requestedBy: 'Suresh Nair', requestDate: '2026-02-05', priority: 'Medium', status: 'Fulfilled', estimatedTotal: 48200 },
    { id: 4, requisitionNumber: 'REQ-2026-004', department: 'Warehouse & Dispatch', requestedBy: 'Ritu Sharma', requestDate: '2026-02-19', priority: 'Medium', status: 'Approved', estimatedTotal: 64500 },
    { id: 5, requisitionNumber: 'REQ-2026-005', department: 'EHS & Plant Safety', requestedBy: 'Prakash Kulkarni', requestDate: '2026-03-04', priority: 'High', status: 'Fulfilled', estimatedTotal: 88400 },
    { id: 6, requisitionNumber: 'REQ-2026-006', department: 'Foundry & Fabrication', requestedBy: 'Vikramjit Singh', requestDate: '2026-03-18', priority: 'High', status: 'Pending', estimatedTotal: 245000 },
    { id: 7, requisitionNumber: 'REQ-2026-007', department: 'Quality Assurance', requestedBy: 'Nandini Rao', requestDate: '2026-04-02', priority: 'Low', status: 'Rejected', estimatedTotal: 28900 },
    { id: 8, requisitionNumber: 'REQ-2026-008', department: 'Production & Press Shop', requestedBy: 'Amitabh Roy', requestDate: '2026-04-16', priority: 'Medium', status: 'Approved', estimatedTotal: 118000 },
    { id: 9, requisitionNumber: 'REQ-2026-009', department: 'Electrical & Automation', requestedBy: 'Deepak Joshi', requestDate: '2026-05-08', priority: 'High', status: 'Pending', estimatedTotal: 97200 },
    { id: 10, requisitionNumber: 'REQ-2026-010', department: 'Warehouse & Dispatch', requestedBy: 'Ritu Sharma', requestDate: '2026-05-23', priority: 'Medium', status: 'Fulfilled', estimatedTotal: 52800 },
    { id: 11, requisitionNumber: 'REQ-2026-011', department: 'Mechanical Maintenance', requestedBy: 'Suresh Nair', requestDate: '2026-06-11', priority: 'High', status: 'Approved', estimatedTotal: 134500 },
    { id: 12, requisitionNumber: 'REQ-2026-012', department: 'EHS & Plant Safety', requestedBy: 'Prakash Kulkarni', requestDate: '2026-07-07', priority: 'Medium', status: 'Pending', estimatedTotal: 71600 },
    { id: 13, requisitionNumber: 'REQ-2026-013', department: 'Foundry & Fabrication', requestedBy: 'Vikramjit Singh', requestDate: '2026-08-14', priority: 'High', status: 'Approved', estimatedTotal: 215000 },
    { id: 14, requisitionNumber: 'REQ-2026-014', department: 'Quality Assurance', requestedBy: 'Nandini Rao', requestDate: '2026-09-09', priority: 'Low', status: 'Rejected', estimatedTotal: 19400 },
    { id: 15, requisitionNumber: 'REQ-2026-015', department: 'Production & Press Shop', requestedBy: 'Amitabh Roy', requestDate: '2026-10-03', priority: 'High', status: 'Pending', estimatedTotal: 168000 },
    { id: 16, requisitionNumber: 'REQ-2026-016', department: 'Electrical & Automation', requestedBy: 'Deepak Joshi', requestDate: '2026-11-11', priority: 'Medium', status: 'Approved', estimatedTotal: 84500 },
    { id: 17, requisitionNumber: 'REQ-2026-017', department: 'Warehouse & Dispatch', requestedBy: 'Ritu Sharma', requestDate: '2026-12-02', priority: 'Medium', status: 'Pending', estimatedTotal: 59000 },
    { id: 18, requisitionNumber: 'REQ-2026-018', department: 'CNC Machining Cell', requestedBy: 'Karthik Subramanian', requestDate: '2026-01-19', priority: 'High', status: 'Fulfilled', estimatedTotal: 112000 },
    { id: 19, requisitionNumber: 'REQ-2026-019', department: 'Tool Room & Die Shop', requestedBy: 'Manish Tiwari', requestDate: '2026-02-11', priority: 'Medium', status: 'Fulfilled', estimatedTotal: 76400 },
    { id: 20, requisitionNumber: 'REQ-2026-020', department: 'Assembly Line B', requestedBy: 'Sneha Kulkarni', requestDate: '2026-02-27', priority: 'High', status: 'Approved', estimatedTotal: 158000 },
    { id: 21, requisitionNumber: 'REQ-2026-021', department: 'Plant Utilities & HVAC', requestedBy: 'Rajeshwari Iyer', requestDate: '2026-03-14', priority: 'Low', status: 'Fulfilled', estimatedTotal: 42500 },
    { id: 22, requisitionNumber: 'REQ-2026-022', department: 'Export Packaging Bay', requestedBy: 'Ritu Sharma', requestDate: '2026-03-29', priority: 'Medium', status: 'Approved', estimatedTotal: 67800 },
    { id: 23, requisitionNumber: 'REQ-2026-023', department: 'EHS & Fire Safety', requestedBy: 'Prakash Kulkarni', requestDate: '2026-04-10', priority: 'High', status: 'Fulfilled', estimatedTotal: 93200 },
    { id: 24, requisitionNumber: 'REQ-2026-024', department: 'Foundry & Heat Treatment', requestedBy: 'Vikramjit Singh', requestDate: '2026-04-25', priority: 'High', status: 'Approved', estimatedTotal: 274000 },
    { id: 25, requisitionNumber: 'REQ-2026-025', department: 'Robotics & PLC Lab', requestedBy: 'Deepak Joshi', requestDate: '2026-05-14', priority: 'High', status: 'Pending', estimatedTotal: 129500 },
    { id: 26, requisitionNumber: 'REQ-2026-026', department: 'Mechanical Maintenance', requestedBy: 'Suresh Nair', requestDate: '2026-05-29', priority: 'Medium', status: 'Fulfilled', estimatedTotal: 61400 },
    { id: 27, requisitionNumber: 'REQ-2026-027', department: 'Quality Assurance', requestedBy: 'Nandini Rao', requestDate: '2026-06-19', priority: 'Low', status: 'Rejected', estimatedTotal: 24800 },
    { id: 28, requisitionNumber: 'REQ-2026-028', department: 'Production & Press Shop', requestedBy: 'Amitabh Roy', requestDate: '2026-07-15', priority: 'High', status: 'Approved', estimatedTotal: 186000 },
    { id: 29, requisitionNumber: 'REQ-2026-029', department: 'Warehouse & Dispatch', requestedBy: 'Ritu Sharma', requestDate: '2026-07-28', priority: 'Medium', status: 'Fulfilled', estimatedTotal: 54900 },
    { id: 30, requisitionNumber: 'REQ-2026-030', department: 'Electrical & Automation', requestedBy: 'Deepak Joshi', requestDate: '2026-08-22', priority: 'High', status: 'Approved', estimatedTotal: 147200 },
    { id: 31, requisitionNumber: 'REQ-2026-031', department: 'CNC Machining Cell', requestedBy: 'Karthik Subramanian', requestDate: '2026-09-16', priority: 'Medium', status: 'Pending', estimatedTotal: 98400 },
    { id: 32, requisitionNumber: 'REQ-2026-032', department: 'EHS & Fire Safety', requestedBy: 'Prakash Kulkarni', requestDate: '2026-09-29', priority: 'High', status: 'Approved', estimatedTotal: 78500 },
    { id: 33, requisitionNumber: 'REQ-2026-033', department: 'Tool Room & Die Shop', requestedBy: 'Manish Tiwari', requestDate: '2026-10-12', priority: 'Low', status: 'Rejected', estimatedTotal: 31200 },
    { id: 34, requisitionNumber: 'REQ-2026-034', department: 'Foundry & Heat Treatment', requestedBy: 'Vikramjit Singh', requestDate: '2026-10-26', priority: 'High', status: 'Pending', estimatedTotal: 256000 },
    { id: 35, requisitionNumber: 'REQ-2026-035', department: 'Assembly Line B', requestedBy: 'Sneha Kulkarni', requestDate: '2026-11-18', priority: 'Medium', status: 'Approved', estimatedTotal: 109000 },
    { id: 36, requisitionNumber: 'REQ-2026-036', department: 'Plant Utilities & HVAC', requestedBy: 'Rajeshwari Iyer', requestDate: '2026-12-05', priority: 'Medium', status: 'Pending', estimatedTotal: 63500 },
    { id: 37, requisitionNumber: 'REQ-2026-037', department: 'Export Packaging Bay', requestedBy: 'Ritu Sharma', requestDate: '2026-12-14', priority: 'High', status: 'Pending', estimatedTotal: 82400 }
  ];

  // 17 Quotations across suppliers & references
  const quotations: LocalQuotation[] = [
    { id: 1, quotationNumber: 'QT-2026-001', supplier: 'Bosch Rexroth Hydraulics India', reference: 'REQ-2026-001 / Flow Valves', quotedAmount: 78500, deliveryDays: 7, validityDate: '2026-02-15', status: 'Accepted' },
    { id: 2, quotationNumber: 'QT-2026-002', supplier: 'SKF India Bearings & Seals', reference: 'REQ-2026-001 / Ball Bearings', quotedAmount: 76200, deliveryDays: 10, validityDate: '2026-02-20', status: 'Rejected' },
    { id: 3, quotationNumber: 'QT-2026-003', supplier: 'Larsen & Toubro Electrical & Automation', reference: 'REQ-2026-002 / PLC Modules', quotedAmount: 138400, deliveryDays: 5, validityDate: '2026-03-01', status: 'Accepted' },
    { id: 4, quotationNumber: 'QT-2026-004', supplier: 'Siemens Industrial Controls India', reference: 'REQ-2026-002 / VFD Drives', quotedAmount: 145800, deliveryDays: 8, validityDate: '2026-03-05', status: 'Pending' },
    { id: 5, quotationNumber: 'QT-2026-005', supplier: 'Timken Precision Drivetrain India', reference: 'REQ-2026-003 / Roller Bearings', quotedAmount: 46900, deliveryDays: 6, validityDate: '2026-03-18', status: 'Accepted' },
    { id: 6, quotationNumber: 'QT-2026-006', supplier: 'Uflex Industrial Packaging Ltd', reference: 'REQ-2026-004 / 5-Ply Cartons', quotedAmount: 62400, deliveryDays: 4, validityDate: '2026-03-28', status: 'Accepted' },
    { id: 7, quotationNumber: 'QT-2026-007', supplier: 'Supreme Corrugated & Stretch Films', reference: 'REQ-2026-004 / Stretch Film', quotedAmount: 65100, deliveryDays: 6, validityDate: '2026-04-02', status: 'Rejected' },
    { id: 8, quotationNumber: 'QT-2026-008', supplier: '3M Industrial Safety & PPE India', reference: 'REQ-2026-005 / Kevlar PPE', quotedAmount: 86200, deliveryDays: 5, validityDate: '2026-04-15', status: 'Accepted' },
    { id: 9, quotationNumber: 'QT-2026-009', supplier: 'Tata Steel Downstream Products Ltd', reference: 'REQ-2026-006 / Structural Steel', quotedAmount: 241500, deliveryDays: 12, validityDate: '2026-04-30', status: 'Pending' },
    { id: 10, quotationNumber: 'QT-2026-010', supplier: 'Hindalco Alloys & Metals Corp', reference: 'REQ-2026-006 / Aluminum Bars', quotedAmount: 248900, deliveryDays: 14, validityDate: '2026-05-04', status: 'Pending' },
    { id: 11, quotationNumber: 'QT-2026-011', supplier: 'Schneider Electric Automation Hub', reference: 'REQ-2026-009 / SMPS & Sensors', quotedAmount: 94600, deliveryDays: 7, validityDate: '2026-06-12', status: 'Pending' },
    { id: 12, quotationNumber: 'QT-2026-012', supplier: 'Festo Pneumatic Systems Pvt Ltd', reference: 'REQ-2026-011 / Pneumatic FRL', quotedAmount: 131200, deliveryDays: 9, validityDate: '2026-07-15', status: 'Accepted' },
    { id: 13, quotationNumber: 'QT-2026-013', supplier: 'Karam Safety Equipment Pvt Ltd', reference: 'REQ-2026-012 / Fall Harness', quotedAmount: 69800, deliveryDays: 6, validityDate: '2026-08-10', status: 'Pending' },
    { id: 14, quotationNumber: 'QT-2026-014', supplier: 'JSW Coated Steel Solutions', reference: 'REQ-2026-013 / CRCA Sheets', quotedAmount: 212400, deliveryDays: 11, validityDate: '2026-09-18', status: 'Accepted' },
    { id: 15, quotationNumber: 'QT-2026-015', supplier: 'Essel Propack Industrial Cartons', reference: 'REQ-2026-010 / Export Cartons', quotedAmount: 54900, deliveryDays: 8, validityDate: '2026-06-25', status: 'Rejected' },
    { id: 16, quotationNumber: 'QT-2026-016', supplier: 'Honeywell Industrial PPE Systems', reference: 'REQ-2026-012 / Safety Helmets', quotedAmount: 72400, deliveryDays: 5, validityDate: '2026-08-22', status: 'Pending' },
    { id: 17, quotationNumber: 'QT-2026-017', supplier: 'Tata Steel Downstream Products Ltd', reference: 'REQ-2026-015 / Seamless Pipes', quotedAmount: 166500, deliveryDays: 10, validityDate: '2026-11-15', status: 'Pending' },
    { id: 18, quotationNumber: 'QT-2026-018', supplier: 'Bharat Forge Industrial Components', reference: 'REQ-2026-018 / Forged Shafts', quotedAmount: 109400, deliveryDays: 9, validityDate: '2026-02-18', status: 'Accepted' },
    { id: 19, quotationNumber: 'QT-2026-019', supplier: 'Schaeffler India Motion Tech', reference: 'REQ-2026-019 / Linear Guides', quotedAmount: 74800, deliveryDays: 6, validityDate: '2026-03-10', status: 'Accepted' },
    { id: 20, quotationNumber: 'QT-2026-020', supplier: 'ABB India Electrification & Drives', reference: 'REQ-2026-020 / AC Servo Drives', quotedAmount: 154200, deliveryDays: 7, validityDate: '2026-03-29', status: 'Accepted' },
    { id: 21, quotationNumber: 'QT-2026-021', supplier: 'Parker Hannifin Motion & Control', reference: 'REQ-2026-021 / Hydraulic Hoses', quotedAmount: 41200, deliveryDays: 4, validityDate: '2026-04-14', status: 'Accepted' },
    { id: 22, quotationNumber: 'QT-2026-022', supplier: 'TCPL Packaging & Cartons Ltd', reference: 'REQ-2026-022 / Die-Cut Cartons', quotedAmount: 66500, deliveryDays: 5, validityDate: '2026-04-28', status: 'Accepted' },
    { id: 23, quotationNumber: 'QT-2026-023', supplier: 'MSA Safety India Pvt Ltd', reference: 'REQ-2026-023 / Gas Detectors', quotedAmount: 91800, deliveryDays: 6, validityDate: '2026-05-12', status: 'Accepted' },
    { id: 24, quotationNumber: 'QT-2026-024', supplier: 'Jindal Stainless Industrial Alloys', reference: 'REQ-2026-024 / SS 316L Plates', quotedAmount: 268500, deliveryDays: 14, validityDate: '2026-05-25', status: 'Accepted' },
    { id: 25, quotationNumber: 'QT-2026-025', supplier: 'Omron Automation India Pvt Ltd', reference: 'REQ-2026-025 / Vision Sensors', quotedAmount: 127400, deliveryDays: 8, validityDate: '2026-06-15', status: 'Pending' },
    { id: 26, quotationNumber: 'QT-2026-026', supplier: 'NRB Bearings & Precision Parts', reference: 'REQ-2026-026 / Needle Rollers', quotedAmount: 59800, deliveryDays: 5, validityDate: '2026-06-29', status: 'Accepted' },
    { id: 27, quotationNumber: 'QT-2026-027', supplier: 'Havells Industrial Switchgear', reference: 'REQ-2026-027 / Panel Breakers', quotedAmount: 26400, deliveryDays: 4, validityDate: '2026-07-18', status: 'Rejected' },
    { id: 28, quotationNumber: 'QT-2026-028', supplier: 'SAIL Steel & Plates Marketing', reference: 'REQ-2026-028 / HR Steel Coils', quotedAmount: 182900, deliveryDays: 12, validityDate: '2026-08-14', status: 'Accepted' },
    { id: 29, quotationNumber: 'QT-2026-029', supplier: 'Huhtamaki Flexible Packaging India', reference: 'REQ-2026-029 / VCI Laminates', quotedAmount: 53600, deliveryDays: 5, validityDate: '2026-08-27', status: 'Accepted' },
    { id: 30, quotationNumber: 'QT-2026-030', supplier: 'Delta Electronics India Power', reference: 'REQ-2026-030 / Industrial UPS', quotedAmount: 149500, deliveryDays: 9, validityDate: '2026-09-22', status: 'Rejected' },
    { id: 31, quotationNumber: 'QT-2026-031', supplier: 'Timken Precision Drivetrain India', reference: 'REQ-2026-031 / Spindle Bearings', quotedAmount: 96200, deliveryDays: 7, validityDate: '2026-10-16', status: 'Pending' },
    { id: 32, quotationNumber: 'QT-2026-032', supplier: 'Drager Safety Industrial India', reference: 'REQ-2026-032 / SCBA Respirators', quotedAmount: 77400, deliveryDays: 6, validityDate: '2026-10-29', status: 'Accepted' },
    { id: 33, quotationNumber: 'QT-2026-033', supplier: 'Udyogi Industrial Safety Gear', reference: 'REQ-2026-033 / Welding Aprons', quotedAmount: 32500, deliveryDays: 4, validityDate: '2026-11-12', status: 'Rejected' },
    { id: 34, quotationNumber: 'QT-2026-034', supplier: 'ArcelorMittal Nippon Steel India', reference: 'REQ-2026-034 / Galvanized Sheets', quotedAmount: 251800, deliveryDays: 11, validityDate: '2026-11-26', status: 'Pending' },
    { id: 35, quotationNumber: 'QT-2026-035', supplier: 'Schneider Electric Automation Hub', reference: 'REQ-2026-035 / Relay Cabinets', quotedAmount: 106800, deliveryDays: 6, validityDate: '2026-12-18', status: 'Accepted' },
    { id: 36, quotationNumber: 'QT-2026-036', supplier: 'NALCO Aluminum Ingots & Sheets', reference: 'REQ-2026-036 / Alloy Sheets', quotedAmount: 61900, deliveryDays: 8, validityDate: '2026-12-28', status: 'Pending' },
    { id: 37, quotationNumber: 'QT-2026-037', supplier: 'Signode India Strapping Systems', reference: 'REQ-2026-037 / Steel Strapping', quotedAmount: 80500, deliveryDays: 5, validityDate: '2026-12-30', status: 'Pending' }
  ];

  // 20 Purchase Orders (4 per category) spread across Jan–Dec 2026
  const purchaseOrders: LocalPurchaseOrder[] = [
    { id: 1, poNumber: 'PO-2026-001', supplier: 'SKF India Bearings & Seals', product: 'Deep Groove Ball Bearing 6208-2RS', category: 'Mechanical', quantity: 40, unitPrice: 680, totalAmount: 27200, orderDate: '2026-01-16', status: 'Received' },
    { id: 2, poNumber: 'PO-2026-002', supplier: 'Bosch Rexroth Hydraulics India', product: 'Proportional Flow Control Valve 24V', category: 'Mechanical', quantity: 4, unitPrice: 18250, totalAmount: 73000, orderDate: '2026-02-10', status: 'Received' },
    { id: 3, poNumber: 'PO-2026-003', supplier: 'Larsen & Toubro Electrical & Automation', product: 'PLC Digital Output Module 16-Channel', category: 'Electronics', quantity: 8, unitPrice: 9400, totalAmount: 75200, orderDate: '2026-02-22', status: 'Received' },
    { id: 4, poNumber: 'PO-2026-004', supplier: 'Siemens Industrial Controls India', product: 'SINAMICS Variable Frequency Drive 5.5kW', category: 'Electronics', quantity: 3, unitPrice: 32400, totalAmount: 97200, orderDate: '2026-03-14', status: 'Ordered' },
    { id: 5, poNumber: 'PO-2026-005', supplier: 'Uflex Industrial Packaging Ltd', product: '5-Ply Heavy Duty Corrugated Cartons', category: 'Packaging', quantity: 400, unitPrice: 145, totalAmount: 58000, orderDate: '2026-03-27', status: 'Received' },
    { id: 6, poNumber: 'PO-2026-006', supplier: '3M Industrial Safety & PPE India', product: 'Industrial Cut-Resistant Kevlar Gloves', category: 'Safety', quantity: 150, unitPrice: 420, totalAmount: 63000, orderDate: '2026-04-09', status: 'Received' },
    { id: 7, poNumber: 'PO-2026-007', supplier: 'Tata Steel Downstream Products Ltd', product: 'Structural Steel Angles 50x50x5mm', category: 'Raw Materials', quantity: 4, unitPrice: 54500, totalAmount: 218000, orderDate: '2026-04-21', status: 'Received' },
    { id: 8, poNumber: 'PO-2026-008', supplier: 'Hindalco Alloys & Metals Corp', product: 'Aluminum 6061-T6 Extruded Bar Stock', category: 'Raw Materials', quantity: 3, unitPrice: 48200, totalAmount: 144600, orderDate: '2026-05-12', status: 'Approved' },
    { id: 9, poNumber: 'PO-2026-009', supplier: 'Supreme Corrugated & Stretch Films', product: 'Machine Grade LLDPE Stretch Wrap Roll', category: 'Packaging', quantity: 80, unitPrice: 690, totalAmount: 55200, orderDate: '2026-05-26', status: 'Received' },
    { id: 10, poNumber: 'PO-2026-010', supplier: 'Karam Safety Equipment Pvt Ltd', product: 'Full Body Fall Arrest Safety Harness', category: 'Safety', quantity: 24, unitPrice: 2850, totalAmount: 68400, orderDate: '2026-06-08', status: 'Ordered' },
    { id: 11, poNumber: 'PO-2026-011', supplier: 'Timken Precision Drivetrain India', product: 'Tapered Roller Bearing 30208', category: 'Mechanical', quantity: 35, unitPrice: 1120, totalAmount: 39200, orderDate: '2026-06-24', status: 'Approved' },
    { id: 12, poNumber: 'PO-2026-012', supplier: 'Schneider Electric Automation Hub', product: 'Industrial 24V DC SMPS Power Supply 10A', category: 'Electronics', quantity: 16, unitPrice: 3650, totalAmount: 58400, orderDate: '2026-07-11', status: 'Received' },
    { id: 13, poNumber: 'PO-2026-013', supplier: 'Uflex Industrial Packaging Ltd', product: 'PET Heavy Duty Strapping Roll 16mm', category: 'Packaging', quantity: 40, unitPrice: 1450, totalAmount: 58000, orderDate: '2026-07-29', status: 'Ordered' },
    { id: 14, poNumber: 'PO-2026-014', supplier: 'JSW Coated Steel Solutions', product: 'Cold Rolled Steel Sheets 2mm (CRCA)', category: 'Raw Materials', quantity: 4, unitPrice: 61000, totalAmount: 244000, orderDate: '2026-08-18', status: 'Received' },
    { id: 15, poNumber: 'PO-2026-015', supplier: 'Honeywell Industrial PPE Systems', product: 'Steel-Toe Composite Safety Shoes', category: 'Safety', quantity: 60, unitPrice: 1450, totalAmount: 87000, orderDate: '2026-09-05', status: 'Approved' },
    { id: 16, poNumber: 'PO-2026-016', supplier: 'Festo Pneumatic Systems Pvt Ltd', product: 'Nitrile Rubber O-Ring Kit (Metric)', category: 'Mechanical', quantity: 30, unitPrice: 1250, totalAmount: 37500, orderDate: '2026-09-22', status: 'Cancelled' },
    { id: 17, poNumber: 'PO-2026-017', supplier: 'Siemens Industrial Controls India', product: 'Inductive Proximity Sensor M12 PNP', category: 'Electronics', quantity: 50, unitPrice: 1180, totalAmount: 59000, orderDate: '2026-10-14', status: 'Pending' },
    { id: 18, poNumber: 'PO-2026-018', supplier: 'Supreme Corrugated & Stretch Films', product: 'Heat-Treated Euro Wooden Pallets', category: 'Packaging', quantity: 65, unitPrice: 980, totalAmount: 63700, orderDate: '2026-10-28', status: 'Pending' },
    { id: 19, poNumber: 'PO-2026-019', supplier: '3M Industrial Safety & PPE India', product: 'HDPE Ratchet-Fit Safety Helmets', category: 'Safety', quantity: 140, unitPrice: 380, totalAmount: 53200, orderDate: '2026-11-17', status: 'Ordered' },
    { id: 20, poNumber: 'PO-2026-020', supplier: 'Tata Steel Downstream Products Ltd', product: 'SS 304 Stainless Steel Seamless Pipes', category: 'Raw Materials', quantity: 3, unitPrice: 74000, totalAmount: 222000, orderDate: '2026-12-06', status: 'Pending' },

    { id: 21, poNumber: 'PO-2026-021', supplier: 'Bharat Forge Industrial Components', product: 'Axial Piston Hydraulic Pump A10VSO', category: 'Mechanical', quantity: 2, unitPrice: 46500, totalAmount: 93000, orderDate: '2026-01-23', status: 'Received' },
    { id: 22, poNumber: 'PO-2026-022', supplier: 'Schaeffler India Motion Tech', product: 'Precision Linear Guide Rail 1200mm', category: 'Mechanical', quantity: 10, unitPrice: 6400, totalAmount: 64000, orderDate: '2026-02-17', status: 'Received' },
    { id: 23, poNumber: 'PO-2026-023', supplier: 'ABB India Electrification & Drives', product: 'SIMATIC HMI 7-Inch Touch Panel', category: 'Electronics', quantity: 4, unitPrice: 28900, totalAmount: 115600, orderDate: '2026-03-08', status: 'Received' },
    { id: 24, poNumber: 'PO-2026-024', supplier: 'Omron Automation India Pvt Ltd', product: 'Rotary Incremental Encoder 1024 PPR', category: 'Electronics', quantity: 12, unitPrice: 6850, totalAmount: 82200, orderDate: '2026-03-22', status: 'Approved' },
    { id: 25, poNumber: 'PO-2026-025', supplier: 'TCPL Packaging & Cartons Ltd', product: 'VCI Anti-Corrosion Polythene Bags', category: 'Packaging', quantity: 1500, unitPrice: 28, totalAmount: 42000, orderDate: '2026-04-04', status: 'Received' },
    { id: 26, poNumber: 'PO-2026-026', supplier: 'Huhtamaki Flexible Packaging India', product: 'BOPP Acrylic Packaging Tape (72-Roll Box)', category: 'Packaging', quantity: 28, unitPrice: 2340, totalAmount: 65520, orderDate: '2026-04-19', status: 'Received' },
    { id: 27, poNumber: 'PO-2026-027', supplier: 'MSA Safety India Pvt Ltd', product: 'Lockout Tagout (LOTO) Master Kit', category: 'Safety', quantity: 15, unitPrice: 4950, totalAmount: 74250, orderDate: '2026-05-06', status: 'Received' },
    { id: 28, poNumber: 'PO-2026-028', supplier: 'Udyogi Industrial Safety Gear', product: 'Polycarbonate Anti-Fog Safety Goggles', category: 'Safety', quantity: 220, unitPrice: 265, totalAmount: 58300, orderDate: '2026-05-21', status: 'Approved' },
    { id: 29, poNumber: 'PO-2026-029', supplier: 'Jindal Stainless Industrial Alloys', product: 'Electrolytic Copper Busbar Flats', category: 'Raw Materials', quantity: 2, unitPrice: 89500, totalAmount: 179000, orderDate: '2026-06-14', status: 'Received' },
    { id: 30, poNumber: 'PO-2026-030', supplier: 'SAIL Steel & Plates Marketing', product: 'Hot Rolled Mild Steel Plates 10mm', category: 'Raw Materials', quantity: 4, unitPrice: 55600, totalAmount: 222400, orderDate: '2026-06-28', status: 'Ordered' },
    { id: 31, poNumber: 'PO-2026-031', supplier: 'Parker Hannifin Motion & Control', product: 'Pneumatic Air Preparation FRL Unit', category: 'Mechanical', quantity: 14, unitPrice: 4950, totalAmount: 69300, orderDate: '2026-07-16', status: 'Received' },
    { id: 32, poNumber: 'PO-2026-032', supplier: 'Havells Industrial Switchgear', product: '3-Pole Molded Case Circuit Breaker 100A', category: 'Electronics', quantity: 18, unitPrice: 4850, totalAmount: 87300, orderDate: '2026-07-30', status: 'Ordered' },
    { id: 33, poNumber: 'PO-2026-033', supplier: 'Signode India Strapping Systems', product: '2-Layer Air Bubble Cushion Wrap 100m', category: 'Packaging', quantity: 55, unitPrice: 1120, totalAmount: 61600, orderDate: '2026-08-11', status: 'Received' },
    { id: 34, poNumber: 'PO-2026-034', supplier: 'Drager Safety Industrial India', product: 'ABC Dry Powder Fire Extinguisher 6kg', category: 'Safety', quantity: 30, unitPrice: 2150, totalAmount: 64500, orderDate: '2026-08-26', status: 'Received' },
    { id: 35, poNumber: 'PO-2026-035', supplier: 'NALCO Aluminum Ingots & Sheets', product: 'Galvanized Iron (GI) Coil 1.2mm', category: 'Raw Materials', quantity: 3, unitPrice: 57800, totalAmount: 173400, orderDate: '2026-09-13', status: 'Approved' },
    { id: 36, poNumber: 'PO-2026-036', supplier: 'NRB Bearings & Precision Parts', product: 'Pillow Block Bearing Unit UCP208', category: 'Mechanical', quantity: 25, unitPrice: 1950, totalAmount: 48750, orderDate: '2026-09-28', status: 'Pending' },
    { id: 37, poNumber: 'PO-2026-037', supplier: 'Delta Electronics India Power', product: 'Managed Industrial Ethernet Switch 8-Port', category: 'Electronics', quantity: 6, unitPrice: 16800, totalAmount: 100800, orderDate: '2026-10-19', status: 'Cancelled' },
    { id: 38, poNumber: 'PO-2026-038', supplier: 'Mold-Tek Industrial Containers', product: 'Thermal Transfer Barcode Labels (5000/Roll)', category: 'Packaging', quantity: 70, unitPrice: 780, totalAmount: 54600, orderDate: '2026-11-09', status: 'Ordered' },
    { id: 39, poNumber: 'PO-2026-039', supplier: 'Mallcom India PPE & Footwear', product: 'N95 Particulate Respirator Masks (20/Box)', category: 'Safety', quantity: 95, unitPrice: 840, totalAmount: 79800, orderDate: '2026-11-24', status: 'Pending' },
    { id: 40, poNumber: 'PO-2026-040', supplier: 'ArcelorMittal Nippon Steel India', product: 'EN24 Alloy Steel Round Bars 60mm', category: 'Raw Materials', quantity: 3, unitPrice: 71200, totalAmount: 213600, orderDate: '2026-12-11', status: 'Pending' }
  ];

  return {
    version: SCHEMA_VERSION,
    suppliers,
    products,
    requisitions,
    quotations,
    purchaseOrders
  };
}

@Injectable({
  providedIn: 'root'
})
export class LocalProcurementService {
  private readonly storeSubject: BehaviorSubject<ProcurementStoreState>;
  readonly state$: Observable<ProcurementStoreState>;
  readonly suppliers$: Observable<LocalSupplier[]>;
  readonly products$: Observable<LocalProduct[]>;
  readonly requisitions$: Observable<LocalRequisition[]>;
  readonly quotations$: Observable<LocalQuotation[]>;
  readonly purchaseOrders$: Observable<LocalPurchaseOrder[]>;

  constructor() {
    const initialState = this.loadFromStorage();
    this.storeSubject = new BehaviorSubject<ProcurementStoreState>(initialState);
    this.state$ = this.storeSubject.asObservable();
    this.suppliers$ = this.state$.pipe(map((s) => s.suppliers));
    this.products$ = this.state$.pipe(map((s) => s.products));
    this.requisitions$ = this.state$.pipe(map((s) => s.requisitions));
    this.quotations$ = this.state$.pipe(map((s) => s.quotations));
    this.purchaseOrders$ = this.state$.pipe(map((s) => s.purchaseOrders));
  }

  getSnapshot(): ProcurementStoreState {
    return this.storeSubject.getValue();
  }

  addSupplier(input: NewSupplierInput): LocalSupplier {
    const current = this.storeSubject.getValue();
    const nextId = this.nextId(current.suppliers);
    const created: LocalSupplier = {
      ...input,
      id: nextId,
      supplierCode: `SUP-${1000 + nextId}`,
      name: input.name.trim(),
      contactPerson: input.contactPerson.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      rating: Math.min(5, Math.max(1, Number(input.rating) || 4))
    };
    this.persistAndEmit({ ...current, suppliers: [created, ...current.suppliers] });
    return created;
  }

  deleteSupplier(id: number): void {
    const current = this.storeSubject.getValue();
    this.persistAndEmit({
      ...current,
      suppliers: current.suppliers.filter((item) => item.id !== id)
    });
  }

  addProduct(input: NewProductInput): LocalProduct {
    const current = this.storeSubject.getValue();
    const nextId = this.nextId(current.products);
    const created: LocalProduct = {
      ...input,
      id: nextId,
      sku: input.sku.trim().toUpperCase(),
      name: input.name.trim(),
      unit: input.unit.trim().toUpperCase() || 'PCS',
      unitPrice: Math.max(0, Number(input.unitPrice) || 0),
      stockQuantity: Math.max(0, Number(input.stockQuantity) || 0),
      reorderLevel: Math.max(0, Number(input.reorderLevel) || 0)
    };
    this.persistAndEmit({ ...current, products: [created, ...current.products] });
    return created;
  }

  deleteProduct(id: number): void {
    const current = this.storeSubject.getValue();
    this.persistAndEmit({
      ...current,
      products: current.products.filter((item) => item.id !== id)
    });
  }

  addRequisition(input: NewRequisitionInput): LocalRequisition {
    const current = this.storeSubject.getValue();
    const nextId = this.nextId(current.requisitions);
    const created: LocalRequisition = {
      ...input,
      id: nextId,
      requisitionNumber: `REQ-2026-${String(nextId).padStart(3, '0')}`,
      department: input.department.trim(),
      requestedBy: input.requestedBy.trim(),
      estimatedTotal: Math.max(0, Number(input.estimatedTotal) || 0)
    };
    this.persistAndEmit({ ...current, requisitions: [created, ...current.requisitions] });
    return created;
  }

  deleteRequisition(id: number): void {
    const current = this.storeSubject.getValue();
    this.persistAndEmit({
      ...current,
      requisitions: current.requisitions.filter((item) => item.id !== id)
    });
  }

  addQuotation(input: NewQuotationInput): LocalQuotation {
    const current = this.storeSubject.getValue();
    const nextId = this.nextId(current.quotations);
    const created: LocalQuotation = {
      ...input,
      id: nextId,
      quotationNumber: `QT-2026-${String(nextId).padStart(3, '0')}`,
      supplier: input.supplier.trim(),
      reference: input.reference.trim(),
      quotedAmount: Math.max(0, Number(input.quotedAmount) || 0),
      deliveryDays: Math.max(1, Number(input.deliveryDays) || 1)
    };
    this.persistAndEmit({ ...current, quotations: [created, ...current.quotations] });
    return created;
  }

  deleteQuotation(id: number): void {
    const current = this.storeSubject.getValue();
    this.persistAndEmit({
      ...current,
      quotations: current.quotations.filter((item) => item.id !== id)
    });
  }

  addPurchaseOrder(input: NewPurchaseOrderInput): LocalPurchaseOrder {
    const current = this.storeSubject.getValue();
    const nextId = this.nextId(current.purchaseOrders);
    const quantity = Math.max(1, Number(input.quantity) || 1);
    const unitPrice = Math.max(0, Number(input.unitPrice) || 0);
    const created: LocalPurchaseOrder = {
      ...input,
      id: nextId,
      poNumber: `PO-2026-${String(nextId).padStart(3, '0')}`,
      supplier: input.supplier.trim(),
      product: input.product.trim(),
      quantity,
      unitPrice,
      totalAmount: Number((quantity * unitPrice).toFixed(2))
    };
    this.persistAndEmit({
      ...current,
      purchaseOrders: [created, ...current.purchaseOrders]
    });
    return created;
  }

  deletePurchaseOrder(id: number): void {
    const current = this.storeSubject.getValue();
    this.persistAndEmit({
      ...current,
      purchaseOrders: current.purchaseOrders.filter((item) => item.id !== id)
    });
  }

  resetAllDemoData(): void {
    this.persistAndEmit(createSeedState());
  }

  private nextId(items: Array<{ id: number }>): number {
    return items.length > 0 ? Math.max(...items.map((item) => item.id)) + 1 : 1;
  }

  private loadFromStorage(): ProcurementStoreState {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return createSeedState();
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw) as Partial<ProcurementStoreState>;
      if (
        !parsed ||
        parsed.version !== SCHEMA_VERSION ||
        !Array.isArray(parsed.suppliers) ||
        !Array.isArray(parsed.products) ||
        !Array.isArray(parsed.requisitions) ||
        !Array.isArray(parsed.quotations) ||
        !Array.isArray(parsed.purchaseOrders)
      ) {
        const seed = createSeedState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return parsed as ProcurementStoreState;
    } catch {
      return createSeedState();
    }
  }

  private persistAndEmit(state: ProcurementStoreState): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore storage quota or private browsing errors.
    }
    this.storeSubject.next(state);
  }
}
