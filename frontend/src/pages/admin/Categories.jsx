import {useEffect, useMemo, useState} from 'react';
import {FiEdit2, FiTrash2, FiPlus} from 'react-icons/fi';
import AdminLayout from './AdminLayout';
import './categories.css';
const API = 'http://localhost:5000/api';
const blank = {category: '', subcategory: ''};
export default function Categories () {
  const [rows, setRows] = useState ([]);
  const [search, setSearch] = useState ('');
  const [loading, setLoading] = useState (true);
  const [error, setError] = useState ('');
  const [showForm, setShowForm] = useState (false);
  const [mode, setMode] = useState ('pair');
  const [editing, setEditing] = useState (null);
  const [form, setForm] = useState (blank);
  const token = localStorage.getItem ('adminToken');
  const load = async () => {
    setLoading (true);
    setError ('');
    try {
      const r = await fetch (`${API}/admin/categories`, {
        headers: {Authorization: `Bearer ${token}`},
      });
      const text = await r.text ();
      let d = {};
      try {
        d = JSON.parse (text);
      } catch (error) {
        throw new Error (
          'Server returned an invalid response. Please restart the backend.'
        );
      }
      if (!r.ok)
        throw new Error (d.message || 'Categories could not be loaded');
      setRows (Array.isArray (d) ? d : []);
    } catch (e) {
      setError (e.message);
    } finally {
      setLoading (false);
    }
  };
  useEffect (() => {
    load ();
  }, []);
  const categories = useMemo (
    () => [...new Set (rows.map (r => r.category).filter (Boolean))].sort (),
    [rows]
  );
  const subcategories = useMemo (
    () =>
      [
        ...new Set (
          rows
            .map (r => r.subcategory)
            .filter (s => s && s.toLowerCase () !== 'general')
        ),
      ].sort (),
    [rows]
  );
  const filtered = useMemo (
    () =>
      rows.filter (r =>
        `${r.category} ${r.subcategory}`
          .toLowerCase ()
          .includes (search.toLowerCase ())
      ),
    [rows, search]
  );
  const openAdd = nextMode => {
    setEditing (null);
    setMode (nextMode);
    setForm (
      nextMode === 'subcategory'
        ? {category: categories[0] || '', subcategory: ''}
        : blank
    );
    setShowForm (true);
  };
  const openEdit = (nextMode, row) => {
    setEditing (row.category_id);
    setMode (nextMode);
    setForm ({
      category: row.category || '',
      subcategory: row.subcategory === 'General' ? '' : row.subcategory || '',
    });
    setShowForm (true);
  };
  const save = async e => {
    e.preventDefault ();
    const category = form.category.trim ();
    const subcategory = form.subcategory.trim ();
    if (!category) return alert ('Category is required');
    if (mode !== 'category' && !subcategory)
      return alert ('Subcategory is required');
    try {
      const body = mode === 'category'
        ? {mode: 'category', category, subcategory}
        : mode === 'subcategory'
            ? {mode: 'subcategory', category, subcategory}
            : {mode: 'pair', category, subcategory};
      const r = await fetch (
        `${API}/admin/categories${editing ? `/${editing}` : ''}`,
        {
          method: editing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify (body),
        }
      );
      const text = await r.text ();
      let d = {};
      try {
        d = JSON.parse (text);
      } catch (error) {
        throw new Error (
          'Server returned an invalid response. Please restart the backend.'
        );
      }
      if (!r.ok) throw new Error (d.message || 'Category save failed');
      setShowForm (false);
      setEditing (null);
      setForm (blank);
      localStorage.setItem ('eZyshop:categories', String (Date.now ()));
      window.dispatchEvent (new Event ('eZyshop:categories'));
      await load ();
    } catch (e) {
      alert (e.message);
    }
  };
  const removeRow = async id => {
    if (!window.confirm ('Remove this category/subcategory?')) return;
    try {
      const r = await fetch (`${API}/admin/categories/${id}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      const text = await r.text ();
      let d = {};
      try {
        d = JSON.parse (text);
      } catch (error) {
        throw new Error (
          'Server returned an invalid response. Please restart the backend.'
        );
      }
      if (!r.ok) throw new Error (d.message || 'Delete failed');
      localStorage.setItem ('eZyshop:categories', String (Date.now ()));
      window.dispatchEvent (new Event ('eZyshop:categories'));
      await load ();
    } catch (e) {
      alert (e.message);
    }
  };
  const removeCategory = async category => {
    if (
      !window.confirm (`Remove category "${category}" and its subcategories?`)
    )
      return;
    const ids = rows
      .filter (r => r.category === category)
      .map (r => r.category_id);
    try {
      for (const id of ids) {
        const r = await fetch (`${API}/admin/categories/${id}`, {
          method: 'DELETE',
          headers: {Authorization: `Bearer ${token}`},
        });
        if (!r.ok) throw new Error ('Category delete failed');
      }
      localStorage.setItem ('eZyshop:categories', String (Date.now ()));
      window.dispatchEvent (new Event ('eZyshop:categories'));
      await load ();
    } catch (e) {
      alert (e.message);
    }
  };
  const removeSubcategory = async subcategory => {
    const matches = rows.filter (r => r.subcategory === subcategory);
    if (!window.confirm (`Remove subcategory "${subcategory}"?`)) return;
    try {
      for (const row of matches) {
        const r = await fetch (`${API}/admin/categories/${row.category_id}`, {
          method: 'DELETE',
          headers: {Authorization: `Bearer ${token}`},
        });
        if (!r.ok) throw new Error ('Subcategory delete failed');
      }
      localStorage.setItem ('eZyshop:categories', String (Date.now ()));
      window.dispatchEvent (new Event ('eZyshop:categories'));
      await load ();
    } catch (e) {
      alert (e.message);
    }
  };
  return (
    <AdminLayout
      title="Categories & Subcategories"
      subtitle="Professionally manage the categories used by the store, home page and navigation dropdowns."
    >
      <section className="categoryManager">
        <div className="managerCards">
          <div className="managerCard categoryAccent">
            <div>
              <span>Total Categories</span><strong>{categories.length}</strong>
            </div>
            <button
              className="adminButton"
              onClick={() => openAdd ('category')}
            >
              <FiPlus /> Add Category
            </button>
          </div>
          <div className="managerCard subcategoryAccent">
            <div>
              <span>Total Subcategories</span>
              <strong>{subcategories.length}</strong>
            </div>
            <button
              className="adminButton"
              onClick={() => openAdd ('subcategory')}
            >
              <FiPlus /> Add Subcategory
            </button>
          </div>
        </div>

        <div className="adminDataPanel">
          <div className="adminToolbar">
            <h2>Category Management</h2>
            <div className="adminSearch">
              <input
                value={search}
                onChange={e => setSearch (e.target.value)}
                placeholder="Search category or subcategory..."
              />
            </div>
            <button className="adminButton" onClick={() => openAdd ('pair')}>
              <FiPlus /> Add Pair
            </button>
          </div>
          {loading
            ? <div className="adminEmpty">Loading...</div>
            : error
                ? <div className="adminError">{error}</div>
                : <div className="adminTableWrap">
                    <table className="adminTable categoryTable">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Category</th>
                          <th>Subcategory</th>
                          <th>Products</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map (r => (
                          <tr key={r.category_id}>
                            <td>#{r.category_id}</td>
                            <td><strong>{r.category}</strong></td>
                            <td>
                              {r.subcategory === 'General'
                                ? <span className="generalTag">
                                    Category only
                                  </span>
                                : r.subcategory}
                            </td>
                            <td>{r.product_count}</td>
                            <td>
                              <div className="inlineActions">
                                <button
                                  title="Edit"
                                  onClick={() => openEdit ('pair', r)}
                                >
                                  <FiEdit2 />
                                </button>
                                <button
                                  title="Remove"
                                  onClick={() => removeRow (r.category_id)}
                                >
                                  <FiTrash2 />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filtered.length === 0 &&
                      <div className="adminEmpty">No categories found.</div>}
                  </div>}
        </div>

        <div className="categoryLists">
          <div className="listCard">
            <div className="listHead">
              <div>
                <h3>Categories</h3>
                <small>Manage category names independently</small>
              </div>
              <button onClick={() => openAdd ('category')}>
                <FiPlus /> Add
              </button>
            </div>
            {categories.map (c => {
              const row = rows.find (x => x.category === c);
              return (
                <div className="listRow" key={c}>
                  <span>
                    {c}
                    <small>
                      {
                        rows.filter (
                          x => x.category === c && x.subcategory !== 'General'
                        ).length
                      }
                      {' '}
                      subcategories
                    </small>
                  </span>
                  <div>
                    <button
                      title="Edit category"
                      onClick={() => openEdit ('category', row)}
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      title="Remove category"
                      onClick={() => removeCategory (c)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="listCard">
            <div className="listHead">
              <div>
                <h3>Subcategories</h3>
                <small>Each subcategory belongs to a category</small>
              </div>
              <button onClick={() => openAdd ('subcategory')}>
                <FiPlus /> Add
              </button>
            </div>
            {subcategories.map (s => {
              const row = rows.find (x => x.subcategory === s);
              return (
                <div className="listRow" key={s}>
                  <span>
                    {s}
                    <small>
                      {[
                        ...new Set (
                          rows
                            .filter (x => x.subcategory === s)
                            .map (x => x.category)
                        ),
                      ].join (', ')}
                    </small>
                  </span>
                  <div>
                    <button
                      title="Edit subcategory"
                      onClick={() => openEdit ('subcategory', row)}
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      title="Remove subcategory"
                      onClick={() => removeSubcategory (s)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {showForm &&
        <div className="adminModal">
          <form className="adminModalCard categoryModal" onSubmit={save}>
            <div className="categoryModalHead">
              <div>
                <span>{editing ? 'EDIT' : 'ADD'}</span>
                <h2>
                  {mode === 'category'
                    ? 'Category'
                    : mode === 'subcategory'
                        ? 'Subcategory'
                        : 'Category & Subcategory'}
                </h2>
              </div>
              <button type="button" onClick={() => setShowForm (false)}>
                ×
              </button>
            </div>
            <label>
              Category
              {mode === 'category'
                ? <input
                    required
                    placeholder="e.g. Women"
                    value={form.category}
                    onChange={e =>
                      setForm ({...form, category: e.target.value})}
                  />
                : <select
                    required
                    value={form.category}
                    onChange={e =>
                      setForm ({...form, category: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    {categories.map (c => <option key={c}>{c}</option>)}
                  </select>}
            </label>
            {mode === 'category' &&
              !editing &&
              <label>
                Default Subcategory
                {' '}
                <span className="optional">(optional)</span>
                <input
                  placeholder="Optional"
                  value={form.subcategory}
                  onChange={e =>
                    setForm ({...form, subcategory: e.target.value})}
                />
              </label>}
            {mode !== 'category' &&
              <label>
                Subcategory
                <input
                  required
                  placeholder="e.g. Sportswear"
                  value={form.subcategory}
                  onChange={e =>
                    setForm ({...form, subcategory: e.target.value})}
                />
              </label>}
            <div className="adminModalActions">
              <button
                type="button"
                className="adminButton light"
                onClick={() => setShowForm (false)}
              >
                Cancel
              </button>
              <button className="adminButton">
                {editing ? 'Save Changes' : 'Add'}
              </button>
            </div>
          </form>
        </div>}
    </AdminLayout>
  );
}
