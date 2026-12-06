import { useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, BarChart3, Bell, Boxes, Building2, Calculator,
  Check, ChevronDown, CircleDollarSign, ClipboardList, CreditCard, FileText,
  LayoutDashboard, LogOut, Menu, Package, Plus, Printer, Search, Settings,
  ShoppingBag, ShoppingCart, Truck, Users, Wallet, X
} from 'lucide-react'
import { initialProducts } from './data'
import type { CartItem, Product } from './types'
import { isSupabaseConfigured } from './lib/supabase'

type Page = 'Dashboard' | 'POS Billing' | 'Products' | 'Inventory' | 'Purchases' | 'Customers' | 'Suppliers' | 'Expenses' | 'Reports' | 'Users & Roles' | 'Settings'
const nav: { label: Page; icon: typeof LayoutDashboard; group: string }[] = [
  { label: 'Dashboard', icon: LayoutDashboard, group: 'OVERVIEW' },
  { label: 'POS Billing', icon: ShoppingCart, group: 'SALES' },
  { label: 'Products', icon: Package, group: 'CATALOG' },
  { label: 'Inventory', icon: Boxes, group: 'CATALOG' },
  { label: 'Purchases', icon: ClipboardList, group: 'MANAGEMENT' },
  { label: 'Customers', icon: Users, group: 'MANAGEMENT' },
  { label: 'Suppliers', icon: Truck, group: 'MANAGEMENT' },
  { label: 'Expenses', icon: Wallet, group: 'MANAGEMENT' },
  { label: 'Reports', icon: BarChart3, group: 'INSIGHTS' },
  { label: 'Users & Roles', icon: Building2, group: 'SYSTEM' },
  { label: 'Settings', icon: Settings, group: 'SYSTEM' }
]
const money = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n)

export default function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [cart, setCart] = useState<CartItem[]>([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [discount, setDiscount] = useState(0)
  const [paid, setPaid] = useState(0)
  const [payment, setPayment] = useState('Cash')
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSku, setNewSku] = useState('')
  const [newPrice, setNewPrice] = useState('')

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = Math.max(0, subtotal - discount)
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))]
  const filtered = useMemo(() => products.filter(p =>
    (category === 'All' || p.category === category) &&
    `${p.name} ${p.sku} ${p.barcode}`.toLowerCase().includes(query.toLowerCase())
  ), [products, category, query])

  const addToCart = (product: Product) => {
    setCheckoutMessage('')
    setCart(current => {
      const found = current.find(item => item.id === product.id)
      if (found) return current.map(item => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item)
      return [...current, { ...product, quantity: 1 }]
    })
  }
  const updateQty = (id: number, amount: number) => setCart(current => current.map(item => item.id === id ? { ...item, quantity: Math.max(1, Math.min(item.quantity + amount, item.stock)) } : item))
  const removeItem = (id: number) => setCart(current => current.filter(item => item.id !== id))
  const checkout = () => {
    if (!cart.length) { setCheckoutMessage('Add products to the cart first.'); return }
    if (paid < total) { setCheckoutMessage('Received amount is less than the total.'); return }
    setProducts(current => current.map(p => {
      const sold = cart.find(item => item.id === p.id)
      return sold ? { ...p, stock: p.stock - sold.quantity } : p
    }))
    setCheckoutMessage(`Sale completed in this demo. Change: ${money(paid - total)}. Connect Supabase to persist sales.`)
    setCart([])
    setPaid(0)
    setDiscount(0)
  }
  const addProduct = () => {
    if (!newName.trim() || !newSku.trim() || Number(newPrice) <= 0) return
    setProducts(current => [...current, { id: Date.now(), name: newName, sku: newSku, barcode: '', category: 'General', price: Number(newPrice), cost: 0, stock: 0, unit: 'pcs' }])
    setNewName(''); setNewSku(''); setNewPrice(''); setShowAdd(false)
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><ShoppingBag size={21}/></div><div><strong>SuperMart</strong><small>POINT OF SALE</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="store-switch"><div className="store-icon">SM</div><div><b>SuperMart Store</b><small>Main Branch · Pakistan</small></div><ChevronDown size={15}/></div>
      {['OVERVIEW','SALES','CATALOG','MANAGEMENT','INSIGHTS','SYSTEM'].map(group => <div className="nav-group" key={group}><p>{group}</p>{nav.filter(n => n.group === group).map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${page === item.label ? 'active' : ''}`} onClick={() => {setPage(item.label); setMobileNav(false)}}><Icon size={18}/><span>{item.label}</span>{item.label === 'Inventory' && <i className="nav-count">2</i>}</button> })}</div>)}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Activity size={17}/></div><b>Need assistance?</b><span>Contact your system administrator.</span></div><button className="nav-item"><LogOut size={18}/><span>Sign out</span></button></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className={`connection ${isSupabaseConfigured ? 'connected' : ''}`}><i/>{isSupabaseConfigured ? 'Backend configured' : 'Demo mode'}</div><button className="icon-btn" aria-label="Notifications"><Bell size={19}/><i className="notification-dot"/></button><div className="user-chip"><div className="avatar">AD</div><div><b>Admin User</b><small>Administrator</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">
        {page === 'Dashboard' && <Dashboard products={products} onNavigate={setPage}/>}
        {page === 'POS Billing' && <section><PageHeading title="POS Billing" subtitle="Create a new sale and process customer payments."/><div className="pos-layout"><div className="panel product-browser"><div className="search-row"><div className="searchbox"><Search size={17}/><input placeholder="Search product, SKU or scan barcode..." value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {if(e.key === 'Enter' && filtered[0]) addToCart(filtered[0])}}/></div><button className="outline-btn" onClick={() => setCategory('All')}>All products</button></div><div className="category-tabs">{categories.map(c => <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="product-grid">{filtered.map(p => <button className="product-tile" key={p.id} onClick={() => addToCart(p)}><div className="product-emoji">{p.category === 'Dairy' ? '🥛' : p.category === 'Bakery' ? '🍞' : p.category === 'Beverages' ? '🧃' : p.category === 'Snacks' ? '🍪' : '🛒'}</div><b>{p.name}</b><span>{p.sku}</span><strong>{money(p.price)}</strong><small>{p.stock} in stock</small></button>)}</div></div><div className="panel cart-panel"><div className="panel-head"><div><h3>Current order</h3><p>{cart.length} different products</p></div><button className="text-btn" onClick={() => setCart([])}>Clear</button></div><div className="cart-items">{cart.length ? cart.map(item => <div className="cart-line" key={item.id}><div className="cart-product"><b>{item.name}</b><small>{money(item.price)} / {item.unit}</small></div><div className="qty-control"><button onClick={() => item.quantity === 1 ? removeItem(item.id) : updateQty(item.id,-1)}>−</button><b>{item.quantity}</b><button onClick={() => updateQty(item.id,1)}>+</button></div><strong>{money(item.price * item.quantity)}</strong></div>) : <div className="empty-cart"><ShoppingCart size={32}/><b>Your cart is empty</b><span>Select products to start a sale</span></div>}</div><div className="bill-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="discount-row"><label>Discount (PKR)</label><input type="number" min="0" value={discount} onChange={e => setDiscount(Math.max(0,Number(e.target.value)))}/></div><div className="total-row"><span>Total payable</span><strong>{money(total)}</strong></div><label className="field-label">Payment method</label><select value={payment} onChange={e => setPayment(e.target.value)}><option>Cash</option><option>Card</option><option>Bank transfer</option><option>Other</option></select><label className="field-label">Amount received (PKR)</label><input type="number" min="0" value={paid || ''} onChange={e => setPaid(Number(e.target.value))} placeholder={String(total)}/><button className="primary-btn checkout-btn" onClick={checkout}><CreditCard size={17}/> Complete sale</button>{checkoutMessage && <div className="inline-notice">{checkoutMessage}</div>}<button className="print-btn" onClick={() => window.print()}><Printer size={16}/> Print current view</button></div></div></div></section>}
        {page === 'Products' && <section><PageHeading title="Products" subtitle="Manage your supermarket product catalogue." action={<button className="primary-btn" onClick={() => setShowAdd(true)}><Plus size={17}/> Add product</button>}/><div className="panel"><div className="table-toolbar"><div className="searchbox"><Search size={17}/><input placeholder="Search products..." value={query} onChange={e => setQuery(e.target.value)}/></div><span className="muted">{products.length} products</span></div><ProductTable products={filtered}/></div></section>}
        {page === 'Inventory' && <section><PageHeading title="Inventory" subtitle="Monitor stock levels and replenishment needs."/><div className="stats-grid"><Stat title="Total units in stock" value={products.reduce((a,p)=>a+p.stock,0).toString()} icon={Boxes}/><Stat title="Low stock items" value={products.filter(p=>p.stock<=10).length.toString()} icon={AlertTriangle}/><Stat title="Inventory cost value" value={money(products.reduce((a,p)=>a+p.cost*p.stock,0))} icon={CircleDollarSign}/></div><div className="panel"><ProductTable products={products}/></div></section>}
        {page === 'Purchases' && <Placeholder title="Purchases" desc="Record supplier purchases and receive stock into inventory." icon={ClipboardList}/>}
        {page === 'Customers' && <Placeholder title="Customers" desc="Maintain customer profiles and purchase history." icon={Users}/>}
        {page === 'Suppliers' && <Placeholder title="Suppliers" desc="Manage supplier contacts and purchase relationships." icon={Truck}/>}
        {page === 'Expenses' && <Placeholder title="Expenses" desc="Track operating expenses for your store." icon={Wallet}/>}
        {page === 'Reports' && <Placeholder title="Reports & Analytics" desc="Review sales, margins, stock movement and cashier performance." icon={BarChart3}/>}
        {page === 'Users & Roles' && <Placeholder title="Users & Roles" desc="Manage administrator and cashier access permissions." icon={Users}/>}
        {page === 'Settings' && <section><PageHeading title="Settings" subtitle="Configure your store preferences."/><div className="panel settings-panel"><h3>Store profile</h3><div className="form-grid"><label>Store name<input defaultValue="SuperMart Store"/></label><label>Currency<select defaultValue="PKR"><option>PKR</option><option>USD</option></select></label><label>Country<input defaultValue="Pakistan"/></label><label>Receipt footer<input defaultValue="Thank you for shopping with us!"/></label></div><div className="settings-status"><Check size={16}/> Settings preview only — connect the database to save changes.</div></div></section>}
      </div>
      <footer className="footer"><span>© 2026 SuperMart POS</span><span>Version 1.0.0 · {isSupabaseConfigured ? 'Supabase configured' : 'Local demo'}</span></footer>
    </main>
    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><h3>Add product</h3><p>Create a product in this demo catalogue.</p></div><button className="icon-btn" onClick={() => setShowAdd(false)}><X size={19}/></button></div><label>Product name<input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. Sugar 1kg"/></label><label>SKU<input value={newSku} onChange={e=>setNewSku(e.target.value)} placeholder="e.g. GRO-003"/></label><label>Sale price (PKR)<input type="number" value={newPrice} onChange={e=>setNewPrice(e.target.value)} placeholder="0"/></label><div className="modal-actions"><button className="outline-btn" onClick={()=>setShowAdd(false)}>Cancel</button><button className="primary-btn" onClick={addProduct}>Add product</button></div></div></div>}
  </div>
}

function PageHeading({title,subtitle,action}:{title:string;subtitle:string;action?:React.ReactNode}) { return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div> }
function Stat({title,value,icon:Icon,trend}:{title:string;value:string;icon:typeof LayoutDashboard;trend?:string}) { return <div className="stat-card"><div className="stat-top"><span>{title}</span><div className="stat-icon"><Icon size={19}/></div></div><strong>{value}</strong><small>{trend || 'Updated just now'}</small></div> }
function Dashboard({products,onNavigate}:{products:Product[];onNavigate:(p:Page)=>void}) {
  const low = products.filter(p=>p.stock<=10)
  return <section><PageHeading title="Dashboard" subtitle="Here's what's happening at your store today." action={<button className="primary-btn" onClick={()=>onNavigate('POS Billing')}><Plus size={17}/> New sale</button>}/><div className="welcome-banner"><div><span>STORE OVERVIEW</span><h2>Good day, Admin 👋</h2><p>Here is your supermarket performance snapshot.</p></div><div className="banner-art"><ShoppingBag size={66}/></div></div><div className="stats-grid"><Stat title="Today's sales" value="Rs. 48,250" icon={CircleDollarSign} trend="↑ 12.8% vs yesterday"/><Stat title="Total orders" value="126" icon={ShoppingCart} trend="↑ 8.2% vs yesterday"/><Stat title="Products" value={String(products.length)} icon={Package} trend="Across all categories"/><Stat title="Low stock alerts" value={String(low.length)} icon={AlertTriangle} trend="Requires attention"/></div><div className="dashboard-columns"><div className="panel"><div className="panel-head"><div><h3>Sales overview</h3><p>Sample weekly sales data</p></div><span className="period-pill">This week <ChevronDown size={13}/></span></div><div className="chart"><div className="chart-y"><span>60k</span><span>40k</span><span>20k</span><span>0</span></div><div className="chart-main"><div className="chart-grid"><i/><i/><i/><i/></div><div className="bars">{[42,65,48,82,57,93,70].map((v,i)=><div className="bar-wrap" key={i}><div className="bar" style={{height:`${v}%`}}/><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small></div>)}</div></div></div></div><div className="panel"><div className="panel-head"><div><h3>Low stock products</h3><p>Items that need restocking</p></div><button className="text-btn" onClick={()=>onNavigate('Inventory')}>View all</button></div>{low.length ? low.slice(0,5).map(p=><div className="low-stock-row" key={p.id}><div className="mini-product">{p.name.slice(0,1)}</div><div><b>{p.name}</b><small>{p.sku}</small></div><span className={p.stock<=5?'stock-critical':'stock-low'}>{p.stock} left</span></div>) : <div className="empty-state">All products are sufficiently stocked.</div>}</div></div><div className="panel quick-panel"><div className="panel-head"><div><h3>Quick actions</h3><p>Common store operations</p></div></div><div className="quick-actions"><button onClick={()=>onNavigate('POS Billing')}><ShoppingCart/>New sale</button><button onClick={()=>onNavigate('Products')}><Package/>Add product</button><button onClick={()=>onNavigate('Purchases')}><ClipboardList/>New purchase</button><button onClick={()=>onNavigate('Reports')}><FileText/>View reports</button></div></div></section>
}
function ProductTable({products}:{products:Product[]}) { return <div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>SALE PRICE</th><th>COST</th><th>STOCK</th><th>STATUS</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td><div className="table-product"><div className="mini-product">{p.name.slice(0,1)}</div><b>{p.name}</b></div></td><td>{p.sku}</td><td>{p.category}</td><td>{money(p.price)}</td><td>{money(p.cost)}</td><td>{p.stock} {p.unit}</td><td><span className={`status ${p.stock<=5?'danger':p.stock<=10?'warning':'good'}`}>{p.stock<=5?'Critical':p.stock<=10?'Low stock':'In stock'}</span></td></tr>)}</tbody></table>{!products.length&&<div className="empty-state">No products found.</div>}</div> }
function Placeholder({title,desc,icon:Icon}:{title:string;desc:string;icon:typeof LayoutDashboard}) { return <section><PageHeading title={title} subtitle={desc}/><div className="panel coming-soon"><div className="coming-icon"><Icon size={30}/></div><h2>{title} module</h2><p>This module is planned for the next development phase. The project foundation and navigation are ready.</p><span className="status warning">Under development</span></div></section> }
