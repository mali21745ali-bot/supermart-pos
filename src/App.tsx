import { useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, BarChart3, Bell, Boxes, Building2, Calculator,
  Check, ChevronDown, CircleDollarSign, ClipboardList, CreditCard, FileText,
  LayoutDashboard, LogOut, Menu, Package, Plus, Printer, Search, Settings,
  ShoppingBag, ShoppingCart, Truck, Users, Wallet, X
} from 'lucide-react'
import { initialProducts } from './data'
import type { CartItem, Product } from './types'
import { UserManager } from './AuthGate'
import type { Profile } from './AuthGate'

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
const money = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 2 }).format(n)

type Sale = { time: string; total: number; items: CartItem[]; payment: string; discount: number }
type Store = { products: Product[]; sales: Sale[] }
const storageKey = 'supermart-demo-v02'
function readStore(key: string): Store {
  try { const raw = localStorage.getItem(key); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed.products) && Array.isArray(parsed.sales)) return parsed } } catch {}
  return { products: initialProducts, sales: [] }
}
export default function App({profile,onSignOut}:{profile:Profile;onSignOut:()=>Promise<void>}) {
  const key=storageKey+':'+profile.id
  const isSuper=profile.role==='super_admin'
  const [page, setPage] = useState<Page>('Dashboard')
  const [store, setStore] = useState<Store>(()=>readStore(key))
  const { products, sales } = store
  const [error, setError] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [newStock, setNewStock] = useState('0')
  const [newCost, setNewCost] = useState('0')
  const [newBarcode, setNewBarcode] = useState('')
  const [newCategory, setNewCategory] = useState('General')
  const save = (next: Store) => {
    try { localStorage.setItem(key, JSON.stringify(next)); setStore(next); setError(''); return true }
    catch { setError('Data could not be saved. Check browser storage settings.'); return false }
  }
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
    if (product.stock < 1) { setCheckoutMessage('Product is out of stock.'); return }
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
    if (!Number.isFinite(discount) || discount < 0 || discount > subtotal || !Number.isFinite(paid) || paid < total) { setCheckoutMessage('Check discount and received amount.'); return }
    if (cart.some(item => { const p = products.find(p => p.id === item.id); return !p || p.stock < item.quantity || p.price !== item.price })) { setCheckoutMessage('Stock or price changed. Clear the cart and try again.'); return }
    const next = products.map(p => ({...p, stock: p.stock - (cart.find(i => i.id === p.id)?.quantity || 0)}))
    if (!save({ products: next, sales: [...sales, {time: new Date().toISOString(), total, items: cart, payment, discount}] })) return
    setCheckoutMessage(`Test sale saved locally. Change: ${money(paid - total)}.`)
    setCart([]); setPaid(0); setDiscount(0)
  }
  const openProduct = (p?: Product) => {
    setEditId(p?.id ?? null); setNewName(p?.name ?? ''); setNewSku(p?.sku ?? ''); setNewPrice(p ? String(p.price) : ''); setNewStock(String(p?.stock ?? 0)); setNewCost(String(p?.cost ?? 0)); setNewBarcode(p?.barcode ?? ''); setNewCategory(p?.category ?? 'General'); setError(''); setShowAdd(true)
  }
  const addProduct = () => {
    const price = Number(newPrice), cost = Number(newCost), stock = Number(newStock)
    if (!newName.trim() || !newSku.trim() || !newCategory.trim() || !newPrice.trim() || ![price,cost,stock].every(Number.isFinite) || price <= 0 || cost < 0 || stock < 0 || !Number.isInteger(stock)) { setError('Enter valid product details, price and whole stock quantity.'); return }
    if (products.some(p => p.id !== editId && (p.sku.toLowerCase() === newSku.trim().toLowerCase() || (newBarcode.trim() && p.barcode === newBarcode.trim())))) { setError('SKU or barcode already exists.'); return }
    const product: Product = {id: editId ?? Math.max(0,...products.map(p=>p.id),...sales.flatMap(s=>s.items.map(i=>i.id)))+1, name: newName.trim(), sku: newSku.trim(), barcode: newBarcode.trim(), category: newCategory.trim(), price, cost, stock, unit: products.find(p=>p.id===editId)?.unit ?? 'pcs'}
    if (save({...store, products: editId === null ? [...products,product] : products.map(p=>p.id===editId?product:p)})) { setCart([]); setShowAdd(false) }
  }
  const deleteProduct = (p: Product) => {
    if (!window.confirm('Remove '+p.name+' from the local test catalogue?')) return
    if (save({...store, products: products.filter(x=>x.id!==p.id)})) setCart([])
  }

  return <div className={`app-shell ${page === "Dashboard" ? "aurora-dashboard" : ""}`}>
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><ShoppingBag size={21}/></div><div><strong>SuperMart</strong><small>POINT OF SALE</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="store-switch"><div className="store-icon">SM</div><div><b>SuperMart Store</b><small>Single Store · Pakistan</small></div><ChevronDown size={15}/></div>
      {['OVERVIEW','SALES','CATALOG','MANAGEMENT','INSIGHTS','SYSTEM'].map(group => <div className="nav-group" key={group}><p>{group}</p>{nav.filter(n => n.group === group && (isSuper || !['Users & Roles','Settings'].includes(n.label))).map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${page === item.label ? 'active' : ''}`} onClick={() => {setPage(item.label); setQuery(''); setCategory('All'); setError(''); setMobileNav(false)}}><Icon size={18}/><span>{item.label}</span>{item.label === 'Inventory' && <i className="nav-count">{products.filter(p=>p.stock<=10).length}</i>}</button> })}</div>)}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Activity size={17}/></div><b>Need assistance?</b><span>Contact your system administrator.</span></div><button className="nav-item" onClick={()=>void onSignOut()}><LogOut size={18}/><span>Sign out</span></button></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className={"connection"}><i/>Authenticated · Local test data</div><button className="icon-btn" aria-label="Notifications"><Bell size={19}/><i className="notification-dot"/></button><div className="user-chip"><div className="avatar">AD</div><div><b>{profile.full_name || profile.email}</b><small>{isSuper?'Super Admin':'Admin'}</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">{error && !showAdd && <div role="alert" className="inline-notice">{error}</div>}
        {page === 'Dashboard' && <Dashboard products={products} sales={sales} onNavigate={setPage}/>}
        {page === 'POS Billing' && <section><PageHeading title="POS Billing" subtitle="Create a new sale and process customer payments."/><div className="pos-layout"><div className="panel product-browser"><div className="search-row"><div className="searchbox"><Search size={17}/><input placeholder="Search product, SKU or scan barcode..." value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {if(e.key === 'Enter' && filtered[0]) addToCart(filtered[0])}}/></div><button className="outline-btn" onClick={() => setCategory('All')}>All products</button></div><div className="category-tabs">{categories.map(c => <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="product-grid">{filtered.map(p => <button className="product-tile" key={p.id} onClick={() => addToCart(p)}><div className="product-emoji">{p.category === 'Dairy' ? '🥛' : p.category === 'Bakery' ? '🍞' : p.category === 'Beverages' ? '🧃' : p.category === 'Snacks' ? '🍪' : '🛒'}</div><b>{p.name}</b><span>{p.sku}</span><strong>{money(p.price)}</strong><small>{p.stock} in stock</small></button>)}</div></div><div className="panel cart-panel"><div className="panel-head"><div><h3>Current order</h3><p>{cart.length} different products</p></div><button className="text-btn" onClick={() => setCart([])}>Clear</button></div><div className="cart-items">{cart.length ? cart.map(item => <div className="cart-line" key={item.id}><div className="cart-product"><b>{item.name}</b><small>{money(item.price)} / {item.unit}</small></div><div className="qty-control"><button onClick={() => item.quantity === 1 ? removeItem(item.id) : updateQty(item.id,-1)}>−</button><b>{item.quantity}</b><button onClick={() => updateQty(item.id,1)}>+</button></div><strong>{money(item.price * item.quantity)}</strong></div>) : <div className="empty-cart"><ShoppingCart size={32}/><b>Your cart is empty</b><span>Select products to start a sale</span></div>}</div><div className="bill-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="discount-row"><label>Discount (PKR)</label><input type="number" min="0" value={discount} onChange={e => setDiscount(Math.max(0,Number(e.target.value)))}/></div><div className="total-row"><span>Total payable</span><strong>{money(total)}</strong></div><label className="field-label">Payment method</label><select value={payment} onChange={e => setPayment(e.target.value)}><option>Cash</option><option>Card</option><option>Bank transfer</option><option>Other</option></select><label className="field-label">Amount received (PKR)</label><input type="number" min="0" value={paid || ''} onChange={e => setPaid(Number(e.target.value))} placeholder={String(total)}/><button className="primary-btn checkout-btn" onClick={checkout}><CreditCard size={17}/> Complete sale</button>{checkoutMessage && <div className="inline-notice">{checkoutMessage}</div>}<button className="print-btn" onClick={() => window.print()}><Printer size={16}/> Print current view</button></div></div></div></section>}
        {page === 'Products' && <section><PageHeading title="Products" subtitle="Manage your supermarket product catalogue." action={<button className="primary-btn" onClick={() => openProduct()}><Plus size={17}/> Add product</button>}/><div className="panel"><div className="table-toolbar"><div className="searchbox"><Search size={17}/><input placeholder="Search products..." value={query} onChange={e => setQuery(e.target.value)}/></div><span className="muted">{products.length} products</span></div><ProductTable products={filtered} onEdit={openProduct} onDelete={deleteProduct}/></div></section>}
        {page === 'Inventory' && <section><PageHeading title="Inventory" subtitle="Monitor stock levels and replenishment needs."/><div className="stats-grid"><Stat title="Total units in stock" value={products.reduce((a,p)=>a+p.stock,0).toString()} icon={Boxes}/><Stat title="Low stock items" value={products.filter(p=>p.stock<=10).length.toString()} icon={AlertTriangle}/><Stat title="Inventory cost value" value={money(products.reduce((a,p)=>a+p.cost*p.stock,0))} icon={CircleDollarSign}/></div><div className="panel"><ProductTable products={products}/></div></section>}
        {page === 'Purchases' && <Placeholder title="Purchases" desc="Record supplier purchases and receive stock into inventory." icon={ClipboardList}/>}
        {page === 'Customers' && <Placeholder title="Customers" desc="Maintain customer profiles and purchase history." icon={Users}/>}
        {page === 'Suppliers' && <Placeholder title="Suppliers" desc="Manage supplier contacts and purchase relationships." icon={Truck}/>}
        {page === 'Expenses' && <Placeholder title="Expenses" desc="Track operating expenses for your store." icon={Wallet}/>}
        {page === 'Reports' && <Placeholder title="Reports & Analytics" desc="Review sales, margins, stock movement and cashier performance." icon={BarChart3}/>}
        {page === 'Users & Roles' && isSuper && <UserManager/>}
        {page === 'Settings' && isSuper && <section><PageHeading title="Settings" subtitle="Configure your store preferences."/><div className="panel settings-panel"><h3>Store profile</h3><div className="form-grid"><label>Store name<input defaultValue="SuperMart Store"/></label><label>Currency<select defaultValue="PKR"><option>PKR</option><option>USD</option></select></label><label>Country<input defaultValue="Pakistan"/></label><label>Receipt footer<input defaultValue="Thank you for shopping with us!"/></label></div><div className="settings-status"><Check size={16}/> Settings preview only — connect the database to save changes.</div></div></section>}
      </div>
      <footer className="footer"><span>© 2026 SuperMart POS</span><span>Version 0.3.0 · Local test data</span></footer>
    </main>
    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><h3>{editId === null ? 'Add product' : 'Edit product'}</h3><p>Saved in this browser for testing.</p></div><button className="icon-btn" onClick={() => setShowAdd(false)}><X size={19}/></button></div><label>Product name<input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. Sugar 1kg"/></label><label>SKU<input value={newSku} onChange={e=>setNewSku(e.target.value)} placeholder="e.g. GRO-003"/></label><label>Sale price (PKR)<input type="number" value={newPrice} onChange={e=>setNewPrice(e.target.value)} placeholder="0"/></label><label>Barcode<input value={newBarcode} onChange={e=>setNewBarcode(e.target.value)}/></label><label>Category<input value={newCategory} onChange={e=>setNewCategory(e.target.value)}/></label><label>Cost price<input type="number" min="0" value={newCost} onChange={e=>setNewCost(e.target.value)}/></label><label>Stock quantity<input type="number" min="0" value={newStock} onChange={e=>setNewStock(e.target.value)}/></label>{error && <div role="alert" className="inline-notice">{error}</div>}<div className="modal-actions"><button className="outline-btn" onClick={()=>setShowAdd(false)}>Cancel</button><button className="primary-btn" onClick={addProduct}>Save product</button></div></div></div>}
  </div>
}

function PageHeading({title,subtitle,action}:{title:string;subtitle:string;action?:React.ReactNode}) { return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div> }
function Stat({title,value,icon:Icon,trend}:{title:string;value:string;icon:typeof LayoutDashboard;trend?:string}) { return <div className="stat-card"><div className="stat-top"><span>{title}</span><div className="stat-icon"><Icon size={19}/></div></div><strong>{value}</strong><small>{trend || 'Updated just now'}</small></div> }
function Dashboard({products,sales,onNavigate}:{products:Product[];sales:Sale[];onNavigate:(p:Page)=>void}) {
  const now=new Date()
  const today=sales.filter(s=>new Date(s.time).toDateString()===now.toDateString())
  const month=sales.filter(s=>{const d=new Date(s.time);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()})
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {label:d.toLocaleDateString('en',{weekday:'short'}),value:sales.filter(s=>new Date(s.time).toDateString()===d.toDateString()).reduce((n,s)=>n+s.total,0)}})
  const max=Math.max(100,...days.map(d=>d.value))
  const points=days.map((d,i)=>({x:60+i*70,y:220-180*d.value/max}))
  const line=points.map((p,i)=>i?'L '+p.x+' '+p.y:'M '+p.x+' '+p.y).join(' ')
  const area=line+' L 480 220 L 60 220 Z'
  const low=products.filter(p=>p.stock<=10)
  return <section className="aurora-content"><PageHeading title="Dashboard" subtitle="Store performance · Local test records" action={<button className="primary-btn" onClick={()=>onNavigate('POS Billing')}><Plus size={17}/> New sale</button>}/><div className="stats-grid">
    <Stat title="Today's sales" value={money(today.reduce((n,s)=>n+s.total,0))} icon={CircleDollarSign} trend="Today's completed bills"/>
    <Stat title="Products sold" value={String(today.reduce((n,s)=>n+s.items.reduce((v,i)=>v+i.quantity,0),0))} icon={Package} trend="Units sold today"/>
    <Stat title="Total orders" value={String(today.length)} icon={ShoppingCart} trend="Today's orders"/>
    <Stat title="Monthly revenue" value={money(month.reduce((n,s)=>n+s.total,0))} icon={BarChart3} trend="This month"/>
  </div><div className="dashboard-columns"><div className="panel aurora-chart"><div className="panel-head"><div><h3>Sales overview</h3><p>Last 7 days · PKR</p></div><span className="period-pill">7 days</span></div>
  <svg viewBox="0 0 510 260" role="img" aria-label="Sales over the last seven days" className="sales-curve"><defs><linearGradient id="sales-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b46be8" stopOpacity=".5"/><stop offset="100%" stopColor="#7767d9" stopOpacity=".04"/></linearGradient><linearGradient id="sales-line"><stop stopColor="#9eaeff"/><stop offset="100%" stopColor="#e5a0ff"/></linearGradient></defs>
  {[0,1,2,3,4].map(i=><g key={i}><line x1="60" x2="480" y1={40+i*45} y2={40+i*45} stroke="#ffffff" opacity=".13"/><text x="50" y={44+i*45} textAnchor="end" fill="#c3c6db" fontSize="11">{Math.round(max*(4-i)/4).toLocaleString()}</text></g>)}
  <path d={area} fill="url(#sales-fill)"/><path d={line} fill="none" stroke="url(#sales-line)" strokeWidth="3" strokeLinejoin="round"/>{points.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="4" fill="#f2d8ff"><title>{days[i].label}: {money(days[i].value)}</title></circle><text x={p.x} y="246" textAnchor="middle" fill="#c3c6db" fontSize="12">{days[i].label}</text></g>)}</svg></div>
  <div className="panel aurora-recent"><div className="panel-head"><div><h3>Recent transactions</h3><p>Latest completed local test sales</p></div></div><div className="table-wrap"><table><thead><tr><th>TIME</th><th>PAYMENT</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{[...sales].reverse().slice(0,5).map((s,i)=><tr key={i}><td>{new Date(s.time).toLocaleTimeString('en-PK',{hour:'2-digit',minute:'2-digit'})}</td><td>{s.payment}</td><td>{money(s.total)}</td><td><span className="status good">Completed</span></td></tr>)}</tbody></table>{!sales.length&&<div className="empty-state">No transactions yet. Complete a test sale to see it here.</div>}</div><button className="outline-btn" onClick={()=>onNavigate('POS Billing')}>Go to billing</button></div></div>
  <div className="panel aurora-low"><div className="panel-head"><div><h3>Low stock alerts</h3><p>{low.length} products need attention</p></div><button className="text-btn" onClick={()=>onNavigate('Inventory')}>View inventory</button></div>{low.slice(0,5).map(p=><div className="low-stock-row" key={p.id}><div className="mini-product">{p.name.slice(0,1)}</div><div><b>{p.name}</b><small>{p.sku}</small></div><span className={p.stock<=5?'stock-critical':'stock-low'}>{p.stock} left</span></div>)}{!low.length&&<div className="empty-state">Stock levels are sufficient.</div>}</div>
  <div className="panel quick-panel"><div className="panel-head"><h3>Quick actions</h3></div><div className="quick-actions"><button onClick={()=>onNavigate('POS Billing')}><ShoppingCart/>New sale</button><button onClick={()=>onNavigate('Products')}><Package/>Products</button><button onClick={()=>onNavigate('Purchases')}><ClipboardList/>Purchases</button><button onClick={()=>onNavigate('Reports')}><FileText/>Reports</button></div></div></section>
}
function ProductTable({products,onEdit,onDelete}:{products:Product[];onEdit?:(p:Product)=>void;onDelete?:(p:Product)=>void}) { return <div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>SALE PRICE</th><th>COST</th><th>STOCK</th><th>STATUS</th>{onEdit && <th>ACTIONS</th>}</tr></thead><tbody>{products.map(p=><tr key={p.id}><td><div className="table-product"><div className="mini-product">{p.name.slice(0,1)}</div><b>{p.name}</b></div></td><td>{p.sku}</td><td>{p.category}</td><td>{money(p.price)}</td><td>{money(p.cost)}</td><td>{p.stock} {p.unit}</td><td><span className={`status ${p.stock<=5?'danger':p.stock<=10?'warning':'good'}`}>{p.stock<=5?'Critical':p.stock<=10?'Low stock':'In stock'}</span></td>{onEdit && <td><button className="text-btn" onClick={()=>onEdit(p)}>Edit</button> <button className="text-btn" onClick={()=>onDelete?.(p)}>Delete</button></td>}</tr>)}</tbody></table>{!products.length&&<div className="empty-state">No products found.</div>}</div> }
function Placeholder({title,desc,icon:Icon}:{title:string;desc:string;icon:typeof LayoutDashboard}) { return <section><PageHeading title={title} subtitle={desc}/><div className="panel coming-soon"><div className="coming-icon"><Icon size={30}/></div><h2>{title} module</h2><p>This module is planned for the next development phase. The project foundation and navigation are ready.</p><span className="status warning">Under development</span></div></section> }
