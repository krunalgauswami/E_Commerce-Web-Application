import ProductListing from './ProductListing';
import p0 from '../../image/tshirt.png';
import p1 from '../../image/shirt.png';
import p2 from '../../image/shoes.png';
import p3 from '../../image/pent.png';
import p4 from '../../image/mtisht.png';
import p5 from '../../image/mshirtt.png';
import p6 from '../../image/mshoess.png';
import p7 from '../../image/mpent.png';
const products = [
  {
    product_id: 1,
    name: 'Men Polo Collar T-shirt',
    brand: 'SZN',
    price: 374,
    image: p0,
  },
  {
    product_id: 5,
    name: 'Formal Plain Shirt',
    brand: 'RARE RABBIT',
    price: 1819,
    image: p1,
  },
  {
    product_id: 7,
    name: 'Mesh Running Shoes',
    brand: 'bacca bucci',
    price: 1319,
    image: p2,
  },
  {
    product_id: 8,
    name: 'Men Relaxed Fit Jeans',
    brand: 'The Indian Garage Co',
    price: 767,
    image: p3,
  },
  {
    product_id: 14,
    name: 'Men T-shirt',
    brand: 'SF JEANS',
    price: 999,
    image: p4,
  },
  {product_id: 15, name: 'Men Shirt', brand: 'PERCH', price: 899, image: p5},
  {product_id: 16, name: 'Men Shoes', brand: 'Bata', price: 1199, image: p6},
  {
    product_id: 17,
    name: 'Men Bottomwear',
    brand: 'FABRIPPLE',
    price: 799,
    image: p7,
  },
];
const Men = () => (
  <ProductListing products={products} title="Men's Collection" />
);
export default Men;
