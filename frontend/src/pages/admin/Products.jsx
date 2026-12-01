import {useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {FiEdit2, FiTrash2} from 'react-icons/fi';
import './products.css';
import AdminLayout from './AdminLayout';
import {getProductFallbackImage, resolveProductImage} from '../user/imageUtils';
const emptyForm = {
  name: '',
  price: '',
  image: '',
  brand: '',
  category: 'Men',
  subcategory: 'T-Shirts',
  stock: '20',
  description: '',
  color: '',
  discount: '10',
};
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const Products = () => {
  const [products, setProducts] = useState ([]),
    [search, setSearch] = useState (''),
    [loading, setLoading] = useState (true),
    [error, setError] = useState (''),
    [showAdd, setShowAdd] = useState (false),
    [editing, setEditing] = useState (null),
    [form, setForm] = useState (emptyForm),
    [catRows, setCatRows] = useState ([]);
  const token = localStorage.getItem ('adminToken');
  const loadProducts = async () => {
    try {
      setLoading (true);
      setError ('');
      const r = await fetch (
        `http://localhost:5000/api/products?search=${encodeURIComponent (search)}`
      );
      const d = await r.json ();
      if (!r.ok) throw Error (d.message || 'Products could not be loaded');
      setProducts (Array.isArray (d) ? d : []);
    } catch (e) {
      setError (e.message);
      setProducts ([]);
    } finally {
      setLoading (false);
    }
  };
  useEffect (
    () => {
      loadProducts ();
    },
    [search]
  );
  useEffect (() => {
    fetch ('http://localhost:5000/api/admin/categories', {
      headers: {Authorization: `Bearer ${token}`},
    })
      .then (r => (r.ok ? r.json () : []))
      .then (d => setCatRows (Array.isArray (d) ? d : []))
      .catch (() => {});
  }, []);
  const categoryOptions = [
    ...new Set (catRows.map (r => r.category).filter (Boolean)),
  ];
  const subcategoryOptions = [
    ...new Set (
      catRows
        .filter (r => r.category === form.category)
        .map (r => r.subcategory)
        .filter (Boolean)
    ),
  ];
  const saveProduct = async e => {
    e.preventDefault ();
    try {
      const url = editing
        ? `http://localhost:5000/api/admin/products/${editing.product_id}`
        : `http://localhost:5000/api/admin/products`;
      const r = await fetch (url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify ({
          ...form,
          price: Number (form.price),
          stock: Number (form.stock),
          discount: Number (form.discount),
        }),
      });
      const text = await r.text ();
      let d = {};
      try {
        d = JSON.parse (text);
      } catch (error) {
        throw Error ('Server returned an invalid response');
      }
      if (!r.ok) throw Error (d.message || 'Product save failed');
      setShowAdd (false);
      setEditing (null);
      setForm (emptyForm);
      loadProducts ();
    } catch (err) {
      alert (err.message);
    }
  };
  const deleteProduct = async id => {
    if (!window.confirm ('Are you sure you want to remove this product?'))
      return;
    try {
      const r = await fetch (`http://localhost:5000/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      const text = await r.text ();
      let d = {};
      try {
        d = JSON.parse (text);
      } catch (error) {
        throw Error (
          'Server returned an invalid response. Please restart the backend.'
        );
      }
      if (!r.ok) throw Error (d.message || 'Product remove failed');
      setProducts (old =>
        old.filter (p => Number (p.product_id) !== Number (id))
      );
    } catch (e) {
      alert (e.message);
    }
  };
  const startEdit = p => {
    var _a, _b;
    setEditing (p);
    setForm ({
      name: p.name || '',
      price: p.price || '',
      image: p.image || '',
      brand: p.brand || '',
      category: p.category || 'Men',
      subcategory: p.subcategory || '',
      stock: (_a = p.stock) !== null && _a !== void 0 ? _a : 0,
      description: p.description || '',
      color: p.color || '',
      discount: (_b = p.discount) !== null && _b !== void 0 ? _b : 10,
    });
    setShowAdd (true);
  };
  const summary = useMemo (
    () => ({
      total: products.length,
      units: products.reduce ((s, p) => {
        var _a;
        return s + Number ((_a = p.stock) !== null && _a !== void 0 ? _a : 0);
      }, 0),
      low: products.filter (p => {
        var _a, _b;
        return (
          Number ((_a = p.stock) !== null && _a !== void 0 ? _a : 0) > 0 &&
          Number ((_b = p.stock) !== null && _b !== void 0 ? _b : 0) <= 5
        );
      }).length,
      out: products.filter (p => {
        var _a;
        return Number ((_a = p.stock) !== null && _a !== void 0 ? _a : 0) === 0;
      }).length,
    }),
    [products]
  );
  const status = stock => {
    const v = Number (stock !== null && stock !== void 0 ? stock : 0);
    if (v <= 0) return <span className="stockStatus out">Out of Stock</span>;
    if (v <= 5) return <span className="stockStatus low">Last {v} Pieces</span>;
    return <span className="stockStatus in">In Stock</span>;
  };
  return (
    <AdminLayout
      title="Products & Stock"
      subtitle="All products, stock, brands and discounts from the eZyshop MySQL database."
    >
      <section className="stockSummary">
        <div><span>Total Products</span><strong>{summary.total}</strong></div>
        <div>
          <span>Total Stock Units</span><strong>{summary.units}</strong>
        </div>
        <div><span>Low Stock (1–5)</span><strong>{summary.low}</strong></div>
        <div><span>Out of Stock</span><strong>{summary.out}</strong></div>
      </section>
      <section className="productsPanel">
        <div className="productsToolbar">
          <h2>All Products</h2>
          <div className="productSearch">
            <span>⌕</span>
            <input
              value={search}
              onChange={e => setSearch (e.target.value)}
              placeholder="Search product, brand, category..."
            />
          </div>
          <button
            className="addProductBtn"
            onClick={() => {
              setEditing (null);
              setForm (emptyForm);
              setShowAdd (true);
            }}
          >
            + Add Product
          </button><button onClick={loadProducts}>Refresh</button>
        </div>
        {loading && <div className="productsMessage">Loading products...</div>}
        {error && <div className="productsMessage error">{error}</div>}
        {!loading &&
          !error &&
          <div className="productsTableWrap">
            <table className="productsTable">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Subcategory</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map (p => {
                  var _a, _b;
                  return (
                    <tr key={p.product_id}>
                      <td>#{p.product_id}</td><td>
                        <div className="adminProductName">
                          <img
                            src={resolveProductImage (p.image, p.product_id)}
                            alt={p.name}
                            onError={e => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = getProductFallbackImage (
                                p.product_id
                              );
                            }}
                            loading="lazy"
                          /><strong>{p.name}</strong>
                        </div>
                      </td>
                      <td>{p.brand || '—'}</td>
                      <td>
                        {String (p.category || '').toLowerCase () === 'child'
                          ? 'Kids'
                          : p.category || '—'}
                      </td>
                      <td>{p.subcategory || '—'}</td>
                      <td>₹{Number (p.price || 0).toLocaleString ('en-IN')}</td>
                      <td>
                        <strong>
                          {Number (
                            (_a = p.discount) !== null && _a !== void 0 ? _a : 0
                          )}
                          %
                        </strong>
                      </td>
                      <td>
                        <strong className="stockNumber">
                          {Number (
                            (_b = p.stock) !== null && _b !== void 0 ? _b : 0
                          )}
                        </strong>
                      </td>
                      <td>{status (p.stock)}</td>
                      <td>
                        <div className="productActions">
                          <button
                            className="iconAction editProductBtn"
                            title="Edit product"
                            onClick={() => startEdit (p)}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            className="iconAction removeProductBtn"
                            title="Remove product"
                            onClick={() => deleteProduct (p.product_id)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {products.length === 0 &&
              <div className="productsMessage">No products found.</div>}
          </div>}
      </section>
      {showAdd &&
        <div className="adminModal">
          <form
            className="adminModalCard productAddForm"
            onSubmit={saveProduct}
          >
            <h2>{editing ? 'Edit Product' : 'Add New Product'}</h2>
            <div className="productFormGrid">
              <label>
                Product Name
                <input
                  required
                  value={form.name}
                  onChange={e => setForm ({...form, name: e.target.value})}
                />
              </label>
              <label>
                Price
                <input
                  required
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={e => setForm ({...form, price: e.target.value})}
                />
              </label>
              <label className="imageField">
                Product Image<input
                  required={!editing}
                  type="file"
                  accept="image/*"
                  onChange={e => {
                    var _a;
                    const file = (_a = e.target.files) === null || _a === void 0
                      ? void 0
                      : _a[0];
                    if (!file) return;
                    if (!file.type.startsWith ('image/'))
                      return alert ('Please select an image file.');
                    if (file.size > MAX_IMAGE_SIZE)
                      return alert ('Image must be smaller than 5 MB.');
                    const reader = new FileReader ();
                    reader.onload = () =>
                      setForm (prev => ({...prev, image: reader.result}));
                    reader.readAsDataURL (file);
                  }}
                />
                <small>Choose one image only • JPG, PNG, WEBP • max 5 MB</small>
                {form.image &&
                  <img
                    className="productImagePreview"
                    src={form.image}
                    alt="Preview"
                  />}
              </label>
              <label>
                Brand
                <input
                  value={form.brand}
                  onChange={e => setForm ({...form, brand: e.target.value})}
                />
              </label>
              <label>
                Stock
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={e => setForm ({...form, stock: e.target.value})}
                />
              </label>
              <label>
                Discount %
                <select
                  required
                  value={form.discount}
                  onChange={e => setForm ({...form, discount: e.target.value})}
                >
                  {[5, 10, 15, 20, 35].map (d => (
                    <option key={d} value={d}>{d}%</option>
                  ))}
                </select>
              </label>
              <label>
                Color
                <select
                  value={form.color}
                  onChange={e => setForm ({...form, color: e.target.value})}
                >
                  <option value="">Select Color</option>
                  {[
                    'Black',
                    'Blue',
                    'Brown',
                    'Green',
                    'Pink',
                    'Purple',
                    'Red',
                    'Teal',
                    'White',
                    'Yellow',
                  ].map (c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label>
                Category
                <select
                  value={form.category}
                  onChange={e =>
                    setForm ({
                      ...form,
                      category: e.target.value,
                      subcategory: '',
                    })}
                >
                  <option value="">Select Category</option>
                  {(categoryOptions.length
                    ? categoryOptions
                    : ['Men', 'Women', 'Kids']).map (c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Subcategory
                <select
                  value={form.subcategory}
                  onChange={e =>
                    setForm ({...form, subcategory: e.target.value})}
                >
                  <option value="">Select Subcategory</option>
                  {[
                    ...new Set (
                      [form.subcategory, ...subcategoryOptions].filter (Boolean)
                    ),
                  ].map (c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="wide">
                Product Details / Description
                <textarea
                  value={form.description}
                  onChange={e =>
                    setForm ({...form, description: e.target.value})}
                  placeholder="Material, fit, style, care etc."
                />
              </label>
            </div><div className="adminModalActions">
              <button
                type="button"
                className="adminButton light"
                onClick={() => {
                  setShowAdd (false);
                  setEditing (null);
                }}
              >
                Cancel
              </button>
              <button className="adminButton">
                {editing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>}
    </AdminLayout>
  );
};
export default Products;
