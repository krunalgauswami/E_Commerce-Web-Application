import {useEffect, useMemo, useState} from 'react';
import {FiEdit2, FiImage, FiPlus, FiSave, FiTrash2, FiX} from 'react-icons/fi';
import AdminLayout from './AdminLayout';
import './banners.css';
const API = 'http://localhost:5000/api';
const DEFAULTS = {
  hero1: {
    image: '/images/store-banner-professional.png',
    eyebrow: 'NEW SEASON',
    title: 'Big Fashion Sale',
    text: 'Fresh styles with up to 70% OFF',
  },
  hero2: {
    image: '/images/online.jpg',
    eyebrow: 'eZyshop SPECIAL',
    title: 'Shop More, Save More',
    text: 'Fresh styles • Great prices • Easy shopping',
  },
  hero3: {
    image: '/images/big.avif',
    eyebrow: 'BIG SALE',
    title: 'Fashion For Everyone',
    text: 'Men • Women • Kids • New arrivals',
  },
  offer: {
    image: '',
    eyebrow: 'LIMITED TIME OFFER',
    title: 'Up to 70% OFF',
    text: 'Fresh fashion • Easy returns • Secure shopping',
  },
};
const LABELS = {
  hero1: 'Main Banner',
  hero2: 'Kids / Fashion Banner',
  hero3: 'Sale Banner',
  offer: 'Footer Offer Banner',
};
export default function Banners () {
  var _a, _b, _c, _d;
  const [banners, setBanners] = useState (DEFAULTS);
  const [editingKey, setEditingKey] = useState (null);
  const [form, setForm] = useState (DEFAULTS.hero1);
  const [loading, setLoading] = useState (true);
  const [saving, setSaving] = useState (false);
  const load = async () => {
    try {
      const r = await fetch (`${API}/admin/banners`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem ('adminToken')}`,
        },
      });
      const d = await r.json ();
      if (!r.ok) throw new Error (d.message || 'Banners could not be loaded');
      setBanners ({...DEFAULTS, ...d});
    } catch (e) {
      alert (e.message);
    } finally {
      setLoading (false);
    }
  };
  useEffect (() => {
    load ();
  }, []);
  const openEdit = key => {
    setEditingKey (key);
    setForm ({...DEFAULTS[key], ...(banners[key] || {})});
  };
  const chooseImage = file => {
    if (!file) return;
    if (!file.type.startsWith ('image/'))
      return alert ('Please select an image file.');
    if (file.size > 5 * 1024 * 1024)
      return alert ('Image must be smaller than 5 MB.');
    const reader = new FileReader ();
    reader.onload = () => setForm (v => ({...v, image: reader.result}));
    reader.readAsDataURL (file);
  };
  const save = async e => {
    e.preventDefault ();
    setSaving (true);
    try {
      const r = await fetch (`${API}/admin/banners/${editingKey}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem ('adminToken')}`,
        },
        body: JSON.stringify (form),
      });
      const d = await r.json ();
      if (!r.ok) throw new Error (d.message || 'Banner update failed');
      setBanners (v => ({...v, [editingKey]: form}));
      setEditingKey (null);
      localStorage.setItem ('eZyshop:banners', String (Date.now ()));
      window.dispatchEvent (new Event ('eZyshop:banners'));
    } catch (e) {
      alert (e.message);
    } finally {
      setSaving (false);
    }
  };
  const reset = async key => {
    if (!window.confirm ('Reset this banner to the default image and text?'))
      return;
    setEditingKey (key);
    setForm (DEFAULTS[key]);
    setSaving (true);
    try {
      const r = await fetch (`${API}/admin/banners/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem ('adminToken')}`,
        },
        body: JSON.stringify (DEFAULTS[key]),
      });
      if (!r.ok) throw new Error ('Reset failed');
      setBanners (v => ({...v, [key]: DEFAULTS[key]}));
      localStorage.setItem ('eZyshop:banners', String (Date.now ()));
      window.dispatchEvent (new Event ('eZyshop:banners'));
    } catch (e) {
      alert (e.message);
    } finally {
      setSaving (false);
      setEditingKey (null);
    }
  };
  const hero =
    ((_a = banners.hero1) === null || _a === void 0 ? void 0 : _a.image) ||
    DEFAULTS.hero1.image;
  const count = useMemo (() => Object.keys (banners).length, [banners]);
  if (loading)
    return (
      <AdminLayout
        title="Store Banner"
        subtitle="Manage your website homepage banners and promotions"
      >
        <div className="adminEmpty">Loading banners...</div>
      </AdminLayout>
    );
  return (
    <AdminLayout
      title="Store Banner"
      subtitle="Manage your website homepage banners and promotions"
    >
      <section className="storeBannerPage">
        <div className="storeBannerHero">
          <div className="storeBannerPreview">
            <img src={hero} alt="Main eZyshop banner" />
            <div className="storeBannerOverlay">
              <small>
                {(_b = banners.hero1) === null || _b === void 0
                  ? void 0
                  : _b.eyebrow}
              </small>
              <h2>
                {(_c = banners.hero1) === null || _c === void 0
                  ? void 0
                  : _c.title}
              </h2>
              <p>
                {(_d = banners.hero1) === null || _d === void 0
                  ? void 0
                  : _d.text}
              </p>
              <button type="button">Shop Now <span>→</span></button>
            </div>
          </div>
          <div className="bannerBenefits">
            <div>
              <b>🚚</b>
              <strong>Free Shipping</strong>
              <span>On orders above ₹1000</span>
            </div>
            <div>
              <b>✓</b>
              <strong>Secure Payment</strong>
              <span>100% safe & trusted</span>
            </div>
            <div>
              <b>◉</b>
              <strong>24/7 Support</strong>
              <span>We are always here</span>
            </div>
          </div>
        </div>

        <div className="bannerListCard">
          <div className="bannerListHead">
            <div><h2>Banner List</h2><span>Total Banners: {count}</span></div>
            <button
              className="adminButton"
              type="button"
              onClick={() => openEdit ('hero1')}
            >
              <FiPlus /> Add New Banner
            </button>
          </div>
          <div className="bannerTableWrap">
            <table className="bannerTable">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Banner Image</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Display Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys (banners).map ((key, index) => {
                  const b = banners[key] || {};
                  return (
                    <tr key={key}>
                      <td>{index + 1}</td>
                      <td>
                        <div className="bannerThumb">
                          {b.image
                            ? <img src={b.image} alt={LABELS[key]} />
                            : <span><FiImage /></span>}
                        </div>
                      </td>
                      <td>
                        <strong>{LABELS[key]}</strong>
                        <small>{b.title || 'No title'}</small>
                      </td>
                      <td><span className="activePill">Active</span></td>
                      <td>{index + 1}</td>
                      <td>
                        <div className="bannerRowActions">
                          <button
                            className="editBannerBtn"
                            type="button"
                            onClick={() => openEdit (key)}
                          >
                            <FiEdit2 /> Edit
                          </button>
                          <button
                            className="deleteBannerBtn"
                            type="button"
                            onClick={() => reset (key)}
                            title="Reset banner"
                          >
                            <FiTrash2 /> Reset
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {editingKey &&
        <div className="adminModal bannerModalOverlay">
          <form className="adminModalCard bannerModal" onSubmit={save}>
            <div className="bannerModalHead">
              <div><span>MANAGE BANNER</span><h2>{LABELS[editingKey]}</h2></div>
              <button type="button" onClick={() => setEditingKey (null)}>
                <FiX />
              </button>
            </div>
            <div className="bannerModalPreview">
              {form.image
                ? <img src={form.image} alt="Preview" />
                : <div><FiImage /><span>No image selected</span></div>}
            </div>
            <label>
              Banner Image<input
                type="file"
                accept="image/*"
                onChange={e => {
                  var _a;
                  return chooseImage (
                    (_a = e.target.files) === null || _a === void 0
                      ? void 0
                      : _a[0]
                  );
                }}
              /><small>JPG, PNG, WEBP • max 5 MB • one image per banner</small>
            </label>
            <div className="bannerModalGrid">
              <label>
                Small Text
                <input
                  value={form.eyebrow || ''}
                  onChange={e =>
                    setForm (v => ({...v, eyebrow: e.target.value}))}
                />
              </label>
              <label>
                Main Title
                <input
                  value={form.title || ''}
                  onChange={e => setForm (v => ({...v, title: e.target.value}))}
                />
              </label>
            </div>
            <label>
              Description
              <textarea
                value={form.text || ''}
                onChange={e => setForm (v => ({...v, text: e.target.value}))}
              />
            </label>
            <div className="adminModalActions">
              <button
                type="button"
                className="adminButton light"
                onClick={() => setEditingKey (null)}
              >
                Cancel
              </button>
              <button className="adminButton" disabled={saving}>
                <FiSave /> {saving ? 'Saving...' : 'Save Banner'}
              </button>
            </div>
          </form>
        </div>}
    </AdminLayout>
  );
}
