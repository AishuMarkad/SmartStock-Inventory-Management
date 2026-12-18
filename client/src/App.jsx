
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/products";

function App() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    quantity: "",
    price: "",
    lowStockThreshold: 10,
  });

  async function loadProducts() {
    try {
      const response = await axios.get(API);
      setProducts(response.data);
      setError("");
    } catch {
      setError("Cannot connect to the server. Please check that the backend is running.");
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const totalValue = products.reduce(
    (sum, p) => sum + Number(p.quantity || 0) * Number(p.price || 0),
    0
  );
  const lowStock = products.filter(
    (p) => Number(p.quantity) > 0 && Number(p.quantity) <= Number(p.lowStockThreshold ?? 10)
  );
  const outOfStock = products.filter((p) => Number(p.quantity) === 0);
  const totalUnits = products.reduce((sum, p) => sum + Number(p.quantity || 0), 0);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return products.filter((p) =>
      [p.name, p.sku, p.category].some((v) =>
        String(v || "").toLowerCase().includes(q)
      )
    );
  }, [products, search]);

  function openAdd() {
    setEditingId(null);
    setForm({
      name: "",
      sku: "",
      category: "",
      quantity: "",
      price: "",
      lowStockThreshold: 10,
    });
    setError("");
    setShowForm(true);
  }

  function openEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      sku: product.sku || "",
      category: product.category || "",
      quantity: product.quantity ?? "",
      price: product.price ?? "",
      lowStockThreshold: product.lowStockThreshold ?? 10,
    });
    setError("");
    setShowForm(true);
  }

  async function saveProduct(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      quantity: Number(form.quantity),
      price: Number(form.price),
      lowStockThreshold: Number(form.lowStockThreshold),
    };

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, payload);
        setMessage("Product updated successfully!");
      } else {
        await axios.post(API, payload);
        setMessage("Product added successfully!");
      }
      setShowForm(false);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product. Check the details and try again.");
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setError("");
    setMessage("");
    try {
      await axios.delete(`${API}/${product._id}`);
      setMessage("Product deleted successfully.");
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product.");
    }
  }

  function money(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value || 0);
  }

  function stockStatus(p) {
    if (Number(p.quantity) === 0) return "Out of stock";
    if (Number(p.quantity) <= Number(p.lowStockThreshold ?? 10)) return "Low stock";
    return "In stock";
  }

  const navItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Products", icon: "▤" },
    { name: "Inventory", icon: "◈" },
    { name: "Orders", icon: "▧" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <h2>SmartStock</h2>
            <span>INVENTORY MANAGER</span>
          </div>
        </div>

        <p className="nav-caption">WORKSPACE</p>
        <nav className="nav-menu">
          {navItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "active" : ""}`}
              onClick={() => {
                setPage(item.name);
                setSearch("");
                setMessage("");
                setError("");
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
              {item.name === "Inventory" && lowStock.length > 0 && (
                <span className="nav-count">{lowStock.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-icon">?</div>
          <div>
            <strong>Need some help?</strong>
            <p>Manage your stock with ease.</p>
          </div>
        </div>
        <div className="profile">
          <div className="avatar">AM</div>
          <div className="profile-info">
            <strong>Aishwarya Markad</strong>
            <span>Administrator</span>
          </div>
          <span className="profile-dots">•••</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> {page}</div>
          <div className="topbar-right">
            <span className="live-indicator"><i /> System connected</span>
            <div className="top-avatar">AM</div>
          </div>
        </header>

        <div className="page-content">
          {message && (
            <div className="notice success-notice">
              <span>✓</span> {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}
          {error && (
            <div className="notice error-notice">
              <span>!</span> {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {page === "Dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">OVERVIEW</div>
                  <h1>Good to see you, Aishwarya! <span>✦</span></h1>
                  <p>Here's what's happening with your inventory today.</p>
                </div>
                <button className="primary-button" onClick={openAdd}>
                  <span>＋</span> Add new product
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon purple-icon">▤</div>
                    <span className="stat-label">ALL PRODUCTS</span>
                  </div>
                  <h2>{products.length}</h2>
                  <p className="stat-foot">Unique products in your store</p>
                  <div className="stat-decoration purple-decoration" />
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon green-icon">₹</div>
                    <span className="stat-label">INVENTORY VALUE</span>
                  </div>
                  <h2>{money(totalValue)}</h2>
                  <p className="stat-foot">Total value of current stock</p>
                  <div className="stat-decoration green-decoration" />
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon orange-icon">!</div>
                    <span className="stat-label">LOW STOCK</span>
                  </div>
                  <h2>{lowStock.length}</h2>
                  <p className="stat-foot">Products need replenishment</p>
                  <div className="stat-decoration orange-decoration" />
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon red-icon">↓</div>
                    <span className="stat-label">OUT OF STOCK</span>
                  </div>
                  <h2>{outOfStock.length}</h2>
                  <p className="stat-foot">Products currently unavailable</p>
                  <div className="stat-decoration red-decoration" />
                </div>
              </section>

              <section className="dashboard-grid">
                <div className="panel stock-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent products</h3>
                      <p>Your latest inventory additions</p>
                    </div>
                    <button className="text-button" onClick={() => setPage("Products")}>
                      View all <span>→</span>
                    </button>
                  </div>

                  {products.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-illustration">▤</div>
                      <h3>Your inventory starts here</h3>
                      <p>Add your first product to see your inventory at a glance.</p>
                      <button className="primary-button" onClick={openAdd}>＋ Add first product</button>
                    </div>
                  ) : (
                    <div className="product-list">
                      {[...products].slice(0, 5).map((p, index) => (
                        <div className="product-row" key={p._id}>
                          <div className={`product-symbol symbol-${index % 4}`}>
                            {(p.name || "P").charAt(0).toUpperCase()}
                          </div>
                          <div className="product-main">
                            <strong>{p.name}</strong>
                            <span>{p.sku} · {p.category}</span>
                          </div>
                          <div className="product-qty">
                            <strong>{p.quantity} units</strong>
                            <span>{money(Number(p.price) * Number(p.quantity))}</span>
                          </div>
                          <span className={`status-pill ${stockStatus(p) === "In stock" ? "status-good" : stockStatus(p) === "Low stock" ? "status-low" : "status-out"}`}>
                            {stockStatus(p)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="panel health-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Stock health</h3>
                      <p>Inventory status overview</p>
                    </div>
                    <span className="health-symbol">◉</span>
                  </div>
                  <div className="health-number">{totalUnits} <span>units</span></div>
                  <p className="health-subtitle">Total units in inventory</p>
                  <div className="health-bar">
                    <span className="bar-in-stock" style={{ width: `${products.length ? ((products.length - lowStock.length - outOfStock.length) / products.length) * 100 : 0}%` }} />
                    <span className="bar-low" style={{ width: `${products.length ? (lowStock.length / products.length) * 100 : 0}%` }} />
                    <span className="bar-out" style={{ width: `${products.length ? (outOfStock.length / products.length) * 100 : 0}%` }} />
                  </div>
                  <div className="health-legend">
                    <div><i className="legend-green" /><span>In stock</span><strong>{products.filter(p => stockStatus(p) === "In stock").length}</strong></div>
                    <div><i className="legend-orange" /><span>Low stock</span><strong>{lowStock.length}</strong></div>
                    <div><i className="legend-red" /><span>Out of stock</span><strong>{outOfStock.length}</strong></div>
                  </div>
                  <button className="secondary-button full-button" onClick={() => setPage("Inventory")}>
                    Review inventory <span>→</span>
                  </button>
                </div>
              </section>

              <section className="tip-banner">
                <div className="tip-icon">✦</div>
                <div>
                  <strong>Keep your inventory healthy</strong>
                  <p>Review low-stock products regularly to avoid running out of essential items.</p>
                </div>
                <button onClick={() => setPage("Inventory")}>Check alerts →</button>
              </section>
            </>
          )}

          {page === "Products" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">CATALOGUE</div>
                  <h1>Product management</h1>
                  <p>Add, update and organize all your products in one place.</p>
                </div>
                <button className="primary-button" onClick={openAdd}>＋ Add product</button>
              </section>

              <section className="mini-stats">
                <div><span>Total products</span><strong>{products.length}</strong></div>
                <div><span>Total units</span><strong>{totalUnits}</strong></div>
                <div><span>Inventory value</span><strong>{money(totalValue)}</strong></div>
              </section>

              <section className="panel catalogue-panel">
                <div className="catalogue-toolbar">
                  <div>
                    <h3>Your products <span className="result-count">{filtered.length}</span></h3>
                    <p>Search your catalogue by name, SKU or category.</p>
                  </div>
                  <div className="search-wrap">
                    <span>⌕</span>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." />
                    {search && <button onClick={() => setSearch("")}>×</button>}
                  </div>
                </div>
                {filtered.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-illustration">⌕</div>
                    <h3>{products.length ? "No matching products" : "No products yet"}</h3>
                    <p>{products.length ? "Try another search term." : "Add a product to build your catalogue."}</p>
                    {!products.length && <button className="primary-button" onClick={openAdd}>＋ Add product</button>}
                  </div>
                ) : (
                  <div className="catalogue-grid">
                    {filtered.map((p, index) => (
                      <article className="catalogue-card" key={p._id}>
                        <div className="catalogue-card-top">
                          <div className={`catalogue-symbol symbol-${index % 4}`}>
                            {(p.name || "P").charAt(0).toUpperCase()}
                          </div>
                          <span className={`status-pill ${stockStatus(p) === "In stock" ? "status-good" : stockStatus(p) === "Low stock" ? "status-low" : "status-out"}`}>
                            {stockStatus(p)}
                          </span>
                        </div>
                        <span className="category-label">{p.category}</span>
                        <h3>{p.name}</h3>
                        <p className="sku-label">SKU: {p.sku}</p>
                        <div className="catalogue-card-metrics">
                          <div><span>Unit price</span><strong>{money(p.price)}</strong></div>
                          <div><span>Quantity</span><strong>{p.quantity} <small>units</small></strong></div>
                        </div>
                        <div className="catalogue-card-bottom">
                          <div><span>Stock value</span><strong>{money(Number(p.quantity) * Number(p.price))}</strong></div>
                          <div className="card-actions">
                            <button className="edit-button" onClick={() => openEdit(p)}>✎ Edit</button>
                            <button className="delete-button" onClick={() => deleteProduct(p)} title="Delete product">⌫</button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {page === "Inventory" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">STOCK CONTROL</div>
                  <h1>Inventory health</h1>
                  <p>See which products need your attention.</p>
                </div>
                <button className="secondary-button" onClick={loadProducts}>↻ Refresh stock</button>
              </section>
              <section className="mini-stats">
                <div><span>Healthy stock</span><strong className="green-text">{products.filter(p => stockStatus(p) === "In stock").length}</strong></div>
                <div><span>Low stock</span><strong className="orange-text">{lowStock.length}</strong></div>
                <div><span>Out of stock</span><strong className="red-text">{outOfStock.length}</strong></div>
              </section>
              <section className="panel catalogue-panel">
                <div className="panel-heading inventory-heading">
                  <div><h3>Products requiring attention</h3><p>Items with low or zero quantities appear here.</p></div>
                </div>
                {[...lowStock, ...outOfStock].length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-illustration">✓</div>
                    <h3>Everything looks good!</h3>
                    <p>No products currently need stock attention.</p>
                  </div>
                ) : (
                  <div className="alert-list">
                    {[...outOfStock, ...lowStock].map(p => (
                      <div className="alert-row" key={p._id}>
                        <div className="alert-symbol">!</div>
                        <div className="alert-details">
                          <strong>{p.name}</strong>
                          <span>{p.sku} · {p.category}</span>
                        </div>
                        <div className="alert-quantity">
                          <strong>{p.quantity} units</strong>
                          <span>Threshold: {p.lowStockThreshold ?? 10}</span>
                        </div>
                        <span className={`status-pill ${Number(p.quantity) === 0 ? "status-out" : "status-low"}`}>
                          {stockStatus(p)}
                        </span>
                        <button className="edit-button" onClick={() => openEdit(p)}>Update stock</button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {page === "Orders" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">OPERATIONS</div>
                  <h1>Orders</h1>
                  <p>Order tracking workspace.</p>
                </div>
              </section>
              <section className="panel orders-empty">
                <div className="empty-illustration">▧</div>
                <h3>Order management is coming next</h3>
                <p>This version focuses on product and inventory management. Order records are not connected yet.</p>
                <button className="secondary-button" onClick={() => setPage("Products")}>Go to products →</button>
              </section>
            </>
          )}
        </div>
        <footer className="footer">© 2026 SmartStock <span>Inventory made simpler.</span></footer>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={(e) => {
          if (e.target === e.currentTarget) setShowForm(false);
        }}>
          <div className="product-modal">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">{editingId ? "UPDATE CATALOGUE" : "NEW CATALOGUE ITEM"}</span>
                <h2>{editingId ? "Edit product" : "Add a product"}</h2>
                <p>Enter the details below to keep your inventory accurate.</p>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={saveProduct}>
              <div className="form-grid">
                <label className="form-field full-field">
                  Product name
                  <input required maxLength={100} placeholder="e.g. Wireless keyboard" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </label>
                <label className="form-field">
                  SKU / Product code
                  <input required placeholder="e.g. KB-001" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} />
                </label>
                <label className="form-field">
                  Category
                  <input required placeholder="e.g. Electronics" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
                </label>
                <label className="form-field">
                  Quantity
                  <input required type="number" min="0" step="1" placeholder="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                </label>
                <label className="form-field">
                  Unit price (₹)
                  <input required type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </label>
                <label className="form-field full-field">
                  Low-stock alert threshold
                  <input required type="number" min="0" step="1" value={form.lowStockThreshold} onChange={e => setForm({ ...form, lowStockThreshold: e.target.value })} />
                  <small>You'll see a warning when stock reaches this quantity.</small>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="primary-button">{editingId ? "Save changes" : "＋ Create product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
