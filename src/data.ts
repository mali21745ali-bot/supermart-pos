import type { Product } from './types'

export const initialProducts: Product[] = [
  { id: 1, name: 'Milk 1 Litre', sku: 'DAI-001', barcode: '890100100001', category: 'Dairy', price: 250, cost: 210, stock: 42, unit: 'pcs' },
  { id: 2, name: 'White Bread', sku: 'BAK-001', barcode: '890100100002', category: 'Bakery', price: 160, cost: 125, stock: 18, unit: 'pcs' },
  { id: 3, name: 'Basmati Rice 1kg', sku: 'GRO-001', barcode: '890100100003', category: 'Grocery', price: 390, cost: 330, stock: 65, unit: 'pack' },
  { id: 4, name: 'Cooking Oil 1L', sku: 'GRO-002', barcode: '890100100004', category: 'Grocery', price: 590, cost: 520, stock: 8, unit: 'bottle' },
  { id: 5, name: 'Orange Juice', sku: 'BEV-001', barcode: '890100100005', category: 'Beverages', price: 280, cost: 230, stock: 24, unit: 'bottle' },
  { id: 6, name: 'Chocolate Biscuits', sku: 'SNK-001', barcode: '890100100006', category: 'Snacks', price: 120, cost: 85, stock: 4, unit: 'pack' },
  { id: 7, name: 'Eggs (Dozen)', sku: 'DAI-002', barcode: '890100100007', category: 'Dairy', price: 360, cost: 320, stock: 31, unit: 'dozen' },
  { id: 8, name: 'Mineral Water 1.5L', sku: 'BEV-002', barcode: '890100100008', category: 'Beverages', price: 100, cost: 65, stock: 55, unit: 'bottle' }
]
