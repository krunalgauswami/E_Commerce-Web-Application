import {useEffect, useMemo, useState} from 'react';
import {FiEdit2, FiImage, FiTrash2, FiUpload} from 'react-icons/fi';
import AdminLayout from './AdminLayout';
import {getProductFallbackImage, resolveProductImage} from '../user/imageUtils';
import './thumbnails.css';
const API = 'http://localhost:5000/api';
const MAX = 5 * 1024 * 1024;
export default function Thumbnails () {
  const token = localStorage.getItem ('adminToken');
  const [products, setProducts] = useState ([]),
    [thumbs, setThumbs] = useState ([]),
    [productId, setProductId] = useState (''),
    [loading, setLoading] = useState (true),
    [saving, setSaving] = useState (false),
    [search, setSearch] = useState ('');
  const load = async () => {
    setLoading (true);
    try {
      const [p, t] = await Promise.all ([
        fetch (`${API}/products`),
        fetch (`${API}/admin/thumbnails`, {
          headers: {Authorization: `Bearer ${token}`},
        }),
      ]);
      const pd = await p.json (), td = await t.json ();
      if (!p.ok) throw Error (pd.message || 'Products could not be loaded');
      if (!t.ok) throw Error (td.message || 'Thumbnails could not be loaded');
      setProducts (Array.isArray (pd) ? pd : []);
      setThumbs (Array.isArray (td) ? td : []);
    } catch (e) {
      alert (e.message);
    } finally {
      setLoading (false);
    }
  };
  useEffect (() => {
    load ();
  }, []);
  const filtered = useMemo (
    () =>
      products.filter (p =>
        `${p.name} ${p.brand || ''}`
          .toLowerCase ()
          .includes (search.toLowerCase ())
      ),
    [products, search]
  );
  const choose = async (file, pid) => {
    if (!file) return;
    if (!file.type.startsWith ('image/'))
      return alert ('Please select an image file.');
    if (file.size > MAX) return alert ('Image must be smaller than 5 MB.');
    const reader = new FileReader ();
    reader.onload = async () => {
      setSaving (true);
      try {
        const r = await fetch (`${API}/admin/thumbnails`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify ({
            product_id: Number (pid),
            image: reader.result,
          }),
        });
        const d = await r.json ();
        if (!r.ok) throw Error (d.message || 'Thumbnail upload failed');
        await load ();
      } catch (e) {
        alert (e.message);
      } finally {
        setSaving (false);
      }
    };
    reader.readAsDataURL (file);
  };
  const edit = async (file, id) => {
    if (!file) return;
    if (!file.type.startsWith ('image/'))
      return alert ('Please select an image file.');
    if (file.size > MAX) return alert ('Image must be smaller than 5 MB.');
    const reader = new FileReader ();
    reader.onload = async () => {
      setSaving (true);
      try {
        const r = await fetch (`${API}/admin/thumbnails/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify ({image: reader.result}),
        });
        const d = await r.json ();
        if (!r.ok) throw Error (d.message || 'Thumbnail update failed');
        await load ();
      } catch (e) {
        alert (e.message);
      } finally {
        setSaving (false);
      }
    };
    reader.readAsDataURL (file);
  };
  const remove = async id => {
    if (!window.confirm ('Remove this thumbnail?')) return;
    try {
      const r = await fetch (`${API}/admin/thumbnails/${id}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      const d = await r.json ();
      if (!r.ok) throw Error (d.message || 'Delete failed');
      setThumbs (v => v.filter (x => x.thumbnail_id !== id));
    } catch (e) {
      alert (e.message);
    }
  };
  const grouped = useMemo (
    () => {
      const m = {};
      thumbs.forEach (t => {
        var _a;
        var _b;
        return ((_a = m[(_b = t.product_id)]) !== null && _a !== void 0
          ? _a
          : (m[_b] = [])).push (t);
      });
      return m;
    },
    [thumbs]
  );
  return (
    <AdminLayout
      title="Product Thumbnails"
      subtitle="Manage the multiple product photos shown like a modern fashion store gallery."
    >
      <section className="thumbManager">
        <div className="thumbToolbar">
          <div>
            <h2>Thumbnail Management</h2>
            <p>
              Every product has its own gallery. Upload extra photos from here and they appear on the user product page.
            </p>
          </div>
          <div className="thumbTools">
            <input
              placeholder="Search product..."
              value={search}
              onChange={e => setSearch (e.target.value)}
            />
            <select
              value={productId}
              onChange={e => setProductId (e.target.value)}
            >
              <option value="">Select product to upload</option>
              {products.map (p => (
                <option key={p.product_id} value={p.product_id}>
                  {p.name}
                </option>
              ))}
            </select>
            {productId &&
              <label className={`uploadThumbBtn ${saving ? 'disabled' : ''}`}>
                <FiUpload /> Add Thumbnail<input
                  hidden
                  type="file"
                  accept="image/*"
                  disabled={saving}
                  onChange={e => {
                    var _a;
                    return choose (
                      (_a = e.target.files) === null || _a === void 0
                        ? void 0
                        : _a[0],
                      productId
                    );
                  }}
                />
              </label>}
          </div>
        </div>
        {loading
          ? <div className="adminEmpty">Loading thumbnails...</div>
          : <div className="thumbGrid">
              {filtered.map (p => {
                const list = grouped[p.product_id] || [];
                return (
                  <article className="thumbProductCard" key={p.product_id}>
                    <div className="thumbProductHead">
                      <div className="thumbMain">
                        <img
                          src={resolveProductImage (p.image, p.product_id)}
                          alt={p.name}
                          onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getProductFallbackImage (
                              p.product_id
                            );
                          }}
                        />
                        <div>
                          <strong>{p.name}</strong>
                          <small>
                            #{p.product_id} · {p.brand || 'eZyshop'}
                          </small>
                        </div>
                      </div><label className="miniUpload">
                        <FiUpload /><input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={e => {
                            var _a;
                            return choose (
                              (_a = e.target.files) === null || _a === void 0
                                ? void 0
                                : _a[0],
                              p.product_id
                            );
                          }}
                        />
                      </label>
                    </div><div className="thumbPhotos">
                      {list.map (t => (
                        <div className="thumbPhoto" key={t.thumbnail_id}>
                          <img src={t.image} alt={`${p.name} thumbnail`} />
                          <div className="thumbPhotoActions">
                            <label
                              className="thumbEditBtn"
                              title="Edit / replace thumbnail"
                            >
                              <FiEdit2 /><input
                                hidden
                                type="file"
                                accept="image/*"
                                disabled={saving}
                                onChange={e => {
                                  var _a;
                                  return edit (
                                    (_a = e.target.files) === null ||
                                      _a === void 0
                                      ? void 0
                                      : _a[0],
                                    t.thumbnail_id
                                  );
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => remove (t.thumbnail_id)}
                              title="Remove thumbnail"
                            >
                              <FiTrash2 />
                            </button>
                          </div><span>{t.display_order}</span>
                        </div>
                      ))}
                      {!list.length &&
                        <div className="noThumb">
                          <FiImage /><span>No thumbnails</span>
                        </div>}
                    </div>
                  </article>
                );
              })}
            </div>}
      </section>
    </AdminLayout>
  );
}
