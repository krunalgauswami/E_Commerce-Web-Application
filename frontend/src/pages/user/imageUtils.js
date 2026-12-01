const PRODUCT_IMAGE_MAP = {
  1: 'tshirt.png',
  2: 'saree.png',
  3: 'ktop.png',
  4: 'dress.png',
  5: 'shirt.png',
  6: 'kfrok.png',
  7: 'shoes.png',
  8: 'pent.png',
  9: 'kshoes.png',
  10: 'ktshirt.png',
  11: 'frok.png',
  12: 'heels.png',
  13: 'knight.png',
  14: 'mtisht.png',
  15: 'mshirtt.png',
  16: 'mshoess.png',
  17: 'mpent.png',
  18: 'wcholi.png',
  19: 'wsaresss.png',
  20: 'wshoess.png',
  21: 'wdress.png',
  22: 'kbshoes.png',
  23: 'kbnight.png',
  24: 'kbshirt.png',
};
export const resolveProductImage = (image, productId) => {
  if (!image)
    return productId && PRODUCT_IMAGE_MAP[Number (productId)]
      ? `/images/${PRODUCT_IMAGE_MAP[Number (productId)]}`
      : '/images/online.jpg';
  if (/^(https?:|data:|blob:)/i.test (String (image))) return image;
  const clean = String (image)
    .replace (/\\/g, '/')
    .replace (/^\/+/, '')
    .replace (/^src\/image\//i, '')
    .replace (/^src\/images\//i, '')
    .replace (/^images\//i, '');
  const file = clean.split ('/').pop ();
  return file
    ? `/images/${file}`
    : productId && PRODUCT_IMAGE_MAP[Number (productId)]
        ? `/images/${PRODUCT_IMAGE_MAP[Number (productId)]}`
        : '/images/online.jpg';
};
export const getProductFallbackImage = productId =>
  PRODUCT_IMAGE_MAP[Number (productId)]
    ? `/images/${PRODUCT_IMAGE_MAP[Number (productId)]}`
    : '/images/online.jpg';
