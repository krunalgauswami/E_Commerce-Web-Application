import ProductListing from './ProductListing';
import p0 from '../../image/ktop.png';
import p1 from '../../image/kfrok.png';
import p2 from '../../image/kshoes.png';
import p3 from '../../image/ktshirt.png';
import p4 from '../../image/knight.png';
import p5 from '../../image/kbshoes.png';
import p6 from '../../image/kbnight.png';
import p7 from '../../image/kbshirt.png';
const products = [
  {
    product_id: 3,
    name: 'Girls Oversize Shirt',
    brand: 'KEESOR',
    price: 275,
    image: p0,
  },
  {
    product_id: 6,
    name: 'One Shoulder Dress',
    brand: 'ER LIFE style',
    price: 262,
    image: p1,
  },
  {
    product_id: 9,
    name: 'Girls Fisherman Sandals',
    brand: 'BAESD',
    price: 435,
    image: p2,
  },
  {
    product_id: 10,
    name: 'Boys Printed T-shirt',
    brand: 'NEXT',
    price: 649,
    image: p3,
  },
  {
    product_id: 13,
    name: 'Printed Nightdress',
    brand: 'KEESOR',
    price: 549,
    image: p4,
  },
  {product_id: 22, name: 'Kids Shoes', brand: 'ASIAN', price: 699, image: p5},
  {
    product_id: 23,
    name: 'Kids Nightwear',
    brand: 'Sahu Trendz',
    price: 599,
    image: p6,
  },
  {
    product_id: 24,
    name: 'Kids Shirt',
    brand: 'Purple United Kids',
    price: 649,
    image: p7,
  },
];
const Child = () => (
  <ProductListing products={products} title="Kids Collection" />
);
export default Child;
