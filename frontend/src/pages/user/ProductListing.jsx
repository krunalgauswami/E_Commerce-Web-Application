import {useEffect, useMemo, useState} from 'react';
import {useLocation} from 'react-router-dom';
import FilterSidebar from './FilterSidebar';
import ProductCard from './ProductCard';
import './product-listing.css';
const ProductListing = ({
  products: initialProducts = [],
  title = 'All Products',
}) => {
  const location = useLocation ();
  const [products, setProducts] = useState (
    Array.isArray (initialProducts) ? initialProducts : []
  );
  const [loading, setLoading] = useState (false);
  const [error, setError] = useState ('');
  const [filters, setFilters] = useState ({
    brand: [],
    color: [],
    price: 10400,
    discount: [],
    category: [],
  });
  const params = useMemo (() => new URLSearchParams (location.search), [
    location.search,
  ]);
  const search = params.get ('q') || params.get ('search') || '';
  const category = params.get ('category') || '';
  const subcategory = params.get ('subcategory') || '';
  const brand = params.get ('brand') || '';
  useEffect (
    () => {
      const controller = new AbortController ();
      const loadProducts = async () => {
        setLoading (true);
        setError ('');
        try {
          const query = new URLSearchParams ();
          if (search) query.set ('search', search);
          if (category) query.set ('category', category);
          if (subcategory) query.set ('subcategory', subcategory);
          if (brand) query.set ('brand', brand);
          const response = await fetch (
            `http://localhost:5000/api/products${query.toString () ? `?${query}` : ''}`,
            {signal: controller.signal}
          );
          if (!response.ok) throw new Error ('Products API is not available');
          const data = await response.json ();
          setProducts (Array.isArray (data) ? data : []);
        } catch (err) {
          if (err.name !== 'AbortError') {
            setError ('');
            setProducts (
              Array.isArray (initialProducts) ? initialProducts : []
            );
          }
        } finally {
          if (!controller.signal.aborted) setLoading (false);
        }
      };
      loadProducts ();
      return () => controller.abort ();
    },
    [location.search]
  );
  const normalizedProducts = products.map (product => ({
    ...product,
    category: String (product.category || '').toLowerCase () === 'child'
      ? 'Kids'
      : product.category,
  }));
  const filteredProducts = useMemo (
    () =>
      normalizedProducts.filter (product => {
        var _a;
        const priceOk = Number (product.price || 0) <= Number (filters.price);
        const categoryOk =
          !filters.category.length ||
          filters.category.some (
            c =>
              String (product.subcategory || '').toLowerCase () ===
              c.toLowerCase ()
          );
        const brandOk =
          !filters.brand.length ||
          filters.brand.some (
            b =>
              String (product.brand || '').toLowerCase () === b.toLowerCase ()
          );
        const mrp = Math.max (
          Number (product.price || 0) * 2.2,
          Number (product.price || 0)
        );
        const discountPct = Number (
          (_a = product.discount) !== null && _a !== void 0 ? _a : 0
        );
        const colorOk =
          !filters.color.length ||
          filters.color.some (
            c =>
              String (product.color || '').toLowerCase () === c.toLowerCase ()
          );
        const discountOk =
          !filters.discount.length ||
          filters.discount.some (
            start =>
              start === 20
                ? discountPct >= 20
                : discountPct >= start && discountPct < start + 5
          );
        return priceOk && categoryOk && brandOk && colorOk && discountOk;
      }),
    [normalizedProducts, filters]
  );
  const heading =
    subcategory ||
    (String (category).toLowerCase () === 'child' ? 'Kids' : category) ||
    (search ? `Search results for "${search}"` : title);
  return (
    <div className="listingPage">
      <div className="listingInner">
        <FilterSidebar products={products} onFilter={setFilters} />
        <main className="listingContent">
          <div className="listingHeading">
            <h1>{heading}</h1>
            <span>
              {loading ? 'Loading...' : `${filteredProducts.length} Products`}
            </span>
          </div>
          {error &&
            <div className="emptyProducts">
              <p>
                {error}. Please make sure the backend is running on port 5000.
              </p>
            </div>}
          {!loading && !error && filteredProducts.length
            ? <div className="product-grid">
                {filteredProducts.map (product => (
                  <ProductCard key={product.product_id} product={product} />
                ))}
              </div>
            : null}
          {!loading && !error && !filteredProducts.length
            ? <div className="emptyProducts">
                <h2>No products found</h2><p>Try changing the filters.</p>
              </div>
            : null}
        </main>
      </div>
    </div>
  );
};
export default ProductListing;
