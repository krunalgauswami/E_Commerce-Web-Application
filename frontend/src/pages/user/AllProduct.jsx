import {useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import ProductListing from './ProductListing';
const AllProduct = () => {
  const [params] = useSearchParams ();
  const query = params.get ('q') || '';
  const category = params.get ('category') || '';
  const subcategory = params.get ('subcategory') || '';
  const brand = params.get ('brand') || '';
  const [products, setProducts] = useState ([]);
  const [loading, setLoading] = useState (true);
  useEffect (
    () => {
      const qs = new URLSearchParams ();
      if (query.trim ()) qs.set ('search', query.trim ());
      if (category) qs.set ('category', category);
      if (subcategory) qs.set ('subcategory', subcategory);
      if (brand) qs.set ('brand', brand);
      setLoading (true);
      fetch (`http://localhost:5000/api/products?${qs.toString ()}`)
        .then (r => r.json ())
        .then (rows => setProducts (Array.isArray (rows) ? rows : []))
        .catch (() => setProducts ([]))
        .finally (() => setLoading (false));
    },
    [query, category, subcategory, brand]
  );
  const title = brand
    ? brand
    : subcategory
        ? `${category} • ${subcategory}`
        : category || (query ? `Search: ${query}` : 'All Products');
  if (loading)
    return <div className="emptyProducts"><h2>Loading products...</h2></div>;
  return <ProductListing products={products} title={title} />;
};
export default AllProduct;
