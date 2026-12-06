export type Product = {
  id: number
  name: string
  sku: string
  barcode: string
  category: string
  price: number
  cost: number
  stock: number
  unit: string
}
export type CartItem = Product & { quantity: number }
