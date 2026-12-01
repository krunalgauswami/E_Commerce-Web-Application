import {useMemo, useState} from 'react';
import {FaSearch} from 'react-icons/fa';
import './filter-sidebar.css';
const FilterSidebar = ({products = [], onFilter}) => {
  const [brand, setBrand] = useState ([]);
  const [color, setColor] = useState ([]);
  const [price, setPrice] = useState (10400);
  const [discount, setDiscount] = useState ([]);
  const [category, setCategory] = useState ([]);
  const brands = useMemo (
    () => {
      const counts = {};
      products.forEach (p => {
        if (p.brand) counts[p.brand] = (counts[p.brand] || 0) + 1;
      });
      return Object.entries (counts).sort ((a, b) => a[0].localeCompare (b[0]));
    },
    [products]
  );
  const colors = [
    ['Pink', '#f2a7c3'],
    ['Purple', '#8e008f'],
    ['Green', '#55b35f'],
    ['Teal', '#138f91'],
    ['Red', '#d84c58'],
    ['Blue', '#1478d4'],
    ['Black', '#39434a'],
    ['Brown', '#8b5e3c'],
    ['White', '#f7f7f7'],
    ['Yellow', '#eab308'],
  ];
  // Four requested ranges only.
  const discounts = [
    ['5% to 10%', [5, 10]],
    ['10% to 15%', [10, 15]],
    ['15% to 20%', [15, 20]],
    ['20%+', [20, Infinity]],
  ];
  const categories = useMemo (
    () =>
      [
        ...new Set (
          products
            .map (p => String (p.subcategory || '').trim ())
            .filter (Boolean)
        ),
      ].sort (),
    [products]
  );
  const emit = next =>
    onFilter ({brand, color, price, discount, category, ...next});
  const handleBrand = value => {
    const next = brand.includes (value)
      ? brand.filter (x => x !== value)
      : [...brand, value];
    setBrand (next);
    emit ({brand: next});
  };
  // Color is intentionally single-select: clicking a color shows that color only.
  const handleColor = value => {
    const next = color[0] === value ? [] : [value];
    setColor (next);
    emit ({color: next});
  };
  const handleDiscount = range => {
    const next = discount.includes (range)
      ? discount.filter (x => x !== range)
      : [...discount, range];
    setDiscount (next);
    emit ({discount: next});
  };
  const handleCategory = value => {
    const next = category.includes (value)
      ? category.filter (x => x !== value)
      : [...category, value];
    setCategory (next);
    emit ({category: next});
  };
  return (
    <aside className="filterSidebar">
      <div className="filterTitleRow"><h2>FILTERS</h2></div>

      <section className="filterSection">
        <h3>BRAND</h3>
        {brands.length
          ? brands.map (([item, count]) => (
              <label className="checkRow" key={item}>
                <input
                  type="checkbox"
                  checked={brand.includes (item)}
                  onChange={() => handleBrand (item)}
                />
                <span>{item}</span>
                <small>({count})</small>
              </label>
            ))
          : <small>No brands available</small>}
      </section>

      <section className="filterSection">
        <h3>PRICE</h3>
        <input
          className="priceRange"
          type="range"
          min="200"
          max="10400"
          step="100"
          value={price}
          onChange={e => {
            const value = Number (e.target.value);
            setPrice (value);
            emit ({price: value});
          }}
        />
        <div className="priceText">
          ₹200 - ₹{price.toLocaleString ('en-IN')}+
        </div>
      </section>

      <section className="filterSection">
        <div className="filterHeadingWithIcon">
          <h3>COLOR</h3><span><FaSearch /></span>
        </div>
        {colors.map (([name, code]) => (
          <label className="checkRow" key={name}>
            <input
              type="checkbox"
              checked={color.includes (name)}
              onChange={() => handleColor (name)}
            />
            <i className="colorDot" style={{backgroundColor: code}} />
            <span>{name}</span>
          </label>
        ))}
      </section>

      <section className="filterSection">
        <h3>DISCOUNT RANGE</h3>
        {discounts.map (([label, range]) => (
          <label className="checkRow" key={label}>
            <input
              type="checkbox"
              checked={discount.includes (range[0])}
              onChange={() => handleDiscount (range[0])}
            />
            <span>{label}</span>
          </label>
        ))}
      </section>

      <section className="filterSection">
        <h3>SHOP BY CATEGORY</h3>
        <div className="categoryChips">
          {categories.map (item => (
            <button
              className={category.includes (item) ? 'active' : ''}
              key={item}
              type="button"
              onClick={() => handleCategory (item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};
export default FilterSidebar;
