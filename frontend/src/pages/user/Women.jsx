import ProductListing from './ProductListing';
import p0 from '../../image/saree.png';
import p1 from '../../image/dress.png';
import p2 from '../../image/frok.png';
import p3 from '../../image/heels.png';
import p4 from '../../image/wcholi.png';
import p5 from '../../image/wsaresss.png';
import p6 from '../../image/wshoess.png';
import p7 from '../../image/wdress.png';
const products = [
  {product_id: 2, name: 'Saree', brand: 'Moda Rapido', price: 925, image: p0},
  {product_id: 4, name: 'Dress', brand: 'MABISH', price: 1262, image: p1},
  {
    product_id: 11,
    name: 'Women Ethnic Kurta',
    brand: 'HERE&NOW',
    price: 6299,
    image: p2,
  },
  {
    product_id: 12,
    name: 'Block Mules',
    brand: 'CHINRAAG',
    price: 549,
    image: p3,
  },
  {
    product_id: 18,
    name: 'Women Dress',
    brand: 'Women Rimeline',
    price: 1299,
    image: p4,
  },
  {
    product_id: 19,
    name: 'Women Saree',
    brand: 'Paramparik Textile',
    price: 1599,
    image: p5,
  },
  {
    product_id: 20,
    name: 'Women Shoes',
    brand: 'Denill',
    price: 1099,
    image: p6,
  },
  {
    product_id: 21,
    name: 'Dress',
    brand: 'Rain & Rainbow',
    price: 1499,
    image: p7,
  },
];
const Women = () => (
  <ProductListing products={products} title="Women's Collection" />
);
export default Women;
