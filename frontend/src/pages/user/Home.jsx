import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {FiArrowRight} from 'react-icons/fi';
import './home.css';
import banner1 from '../../image/online.jpg';
import banner2 from '../../image/easter.jpg';
import banner3 from '../../image/big.avif';
import imgh from '../../image/homesaree.png';
import imghm from '../../image/mencloth.png';
import imghw from '../../image/womencloth.png';
import imghk from '../../image/kidscloth.png';
import imghf from '../../image/menshoes.png';
import imghh from '../../image/womenheels.png';
import imgws from '../../image/womenkruti.png';
import imgmb from '../../image/menjeans.png';
import imgkn from '../../image/kidsnight.png';
import imgkf from '../../image/kidsfoot.png';
import imgmt from '../../image/menti.png';
const Home = () => {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
  const [slide, setSlide] = useState (0);
  const [categoryData, setCategoryData] = useState ({});
  const [categoryNames, setCategoryNames] = useState ([]);
  const [storeBanners, setStoreBanners] = useState ({
    hero1: {
      image: banner2,
      eyebrow: 'NEW SEASON',
      title: 'Big Fashion Sale',
      text: 'Fresh styles with up to 70% OFF',
    },
    hero2: {
      image: banner1,
      eyebrow: 'eZyshop SPECIAL',
      title: 'Shop More, Save More',
      text: 'Fresh styles • Great prices • Easy shopping',
    },
    hero3: {
      image: banner3,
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
  });
  const navigate = useNavigate ();
  const loadCategories = () => {
    fetch ('http://localhost:5000/api/products/categories')
      .then (r => (r.ok ? r.json () : Promise.reject ()))
      .then (d => {
        const grouped = {};
        Object.entries (
          (d === null || d === void 0 ? void 0 : d.grouped) || {}
        ).forEach (([name, items]) => {
          const safeName = String (name).toLowerCase () === 'child'
            ? 'Kids'
            : name;
          grouped[safeName] = [...(grouped[safeName] || []), ...(items || [])];
        });
        setCategoryData (grouped);
        setCategoryNames (
          ((d === null || d === void 0 ? void 0 : d.categories) || [])
            .map (
              name => (String (name).toLowerCase () === 'child' ? 'Kids' : name)
            )
        );
      })
      .catch (() => setCategoryData ({}));
  };
  useEffect (() => {
    loadCategories ();
    const refresh = () => loadCategories ();
    window.addEventListener ('storage', refresh);
    window.addEventListener ('eZyshop:categories', refresh);
    return () => {
      window.removeEventListener ('storage', refresh);
      window.removeEventListener ('eZyshop:categories', refresh);
    };
  }, []);
  const fallbackBanners = [banner2, banner1, banner3];
  const banners = [
    ((_a = storeBanners.hero1) === null || _a === void 0 ? void 0 : _a.image) ||
      fallbackBanners[0],
    ((_b = storeBanners.hero2) === null || _b === void 0 ? void 0 : _b.image) ||
      fallbackBanners[1],
    ((_c = storeBanners.hero3) === null || _c === void 0 ? void 0 : _c.image) ||
      fallbackBanners[2],
  ];
  useEffect (() => {
    const timer = setInterval (() => setSlide (value => (value + 1) % 3), 3500);
    return () => clearInterval (timer);
  }, []);
  useEffect (() => {
    const load = () =>
      fetch ('http://localhost:5000/api/banners')
        .then (r => (r.ok ? r.json () : Promise.reject ()))
        .then (d => setStoreBanners (prev => ({...prev, ...d})))
        .catch (() => {});
    load ();
    window.addEventListener ('eZyshop:banners', load);
    window.addEventListener ('storage', load);
    return () => {
      window.removeEventListener ('eZyshop:banners', load);
      window.removeEventListener ('storage', load);
    };
  }, []);
  const cats = [
    [
      imgh,
      'Sarees',
      '20-40% OFF',
      '/products?category=Women&subcategory=Sarees',
    ],
    [
      imghm,
      'Men T-Shirts',
      '40-80% OFF',
      '/products?category=Men&subcategory=T-Shirts',
    ],
    [
      imghw,
      'Women Dresses',
      '30-50% OFF',
      '/products?category=Women&subcategory=Dresses',
    ],
    [imghk, 'Kids Wear', '50-70% OFF', '/products?category=Kids'],
    [
      imghf,
      'Men Shoes',
      '60-90% OFF',
      '/products?category=Men&subcategory=Shoes',
    ],
    [
      imgws,
      'Women Kurtas',
      '20-40% OFF',
      '/products?category=Women&subcategory=Kurtas',
    ],
    [
      imghh,
      'Women Footwear',
      '10-40% OFF',
      '/products?category=Women&subcategory=Footwear',
    ],
    [
      imgmb,
      'Men Jeans',
      '40-75% OFF',
      '/products?category=Men&subcategory=Jeans',
    ],
    [
      imgkf,
      'Kids Shoes',
      '20-30% OFF',
      '/products?category=Kids&subcategory=Shoes',
    ],
    [
      imgkn,
      'Kids Nightwear',
      '50-80% OFF',
      '/products?category=Kids&subcategory=Nightwear',
    ],
    [imgmt, 'Men Wear', '40-80% OFF', '/products?category=Men'],
  ];
  const existingCategoryKeys = new Set (
    cats.map (c => {
      var _a;
      return `${((_a = c[3].split ('category=')[1]) === null || _a === void 0 ? void 0 : _a.split ('&')[0]) || ''}|${c[3].includes ('subcategory=') ? c[3].split ('subcategory=')[1] : ''}`;
    })
  );
  const dynamicCats = Object.entries (categoryData)
    .flatMap (([category, subs]) =>
      (subs || []).map (sub => ({category, sub, key: `${category}|${sub}`}))
    )
    .filter (item => !existingCategoryKeys.has (item.key));
  const dynamicCategoryOnly = categoryNames
    .filter (category => !(categoryData[category] || []).length)
    .filter (
      category =>
        ![
          ...cats.map (c => {
            var _a;
            return (
              ((_a = c[3].split ('category=')[1]) === null || _a === void 0
                ? void 0
                : _a.split ('&')[0]) || ''
            );
          }),
        ].includes (category)
    )
    .map (category => ({category, sub: '', key: `${category}|`}));
  const categoryImage = (category, sub) => {
    const text = `${category} ${sub}`.toLowerCase ();
    if (text.includes ('saree')) return imgh;
    if (category === 'Men' && text.includes ('shoe')) return imghf;
    if (
      category === 'Women' &&
      (text.includes ('footwear') || text.includes ('shoe'))
    )
      return imghh;
    if (category === 'Women') return imghw;
    if (category === 'Kids') return imghk;
    if (category === 'Men') return imghm;
    return imgh;
  };
  const dynamicCategoryCards = [
    ...dynamicCats,
    ...dynamicCategoryOnly,
  ].map (({category, sub}) => [
    categoryImage (category, sub),
    sub ? `${category} ${sub}` : category,
    'Shop Now',
    sub
      ? `/products?category=${encodeURIComponent (category)}&subcategory=${encodeURIComponent (sub)}`
      : `/products?category=${encodeURIComponent (category)}`,
  ]);
  return (
    <div className="homePage">
      <div className="homePageInner">
        <div className="slider">
          <img src={banners[slide]} alt="eZyshop sale" />
          <div className="bannerOverlay">
            <span>
              {((_d = storeBanners[`hero${slide + 1}`]) === null ||
                _d === void 0
                ? void 0
                : _d.eyebrow) || 'NEW SEASON'}
            </span>
            <h1>
              {((_e = storeBanners[`hero${slide + 1}`]) === null ||
                _e === void 0
                ? void 0
                : _e.title) || 'Big Fashion Sale'}
            </h1>
            <p>
              {((_f = storeBanners[`hero${slide + 1}`]) === null ||
                _f === void 0
                ? void 0
                : _f.text) || 'Fresh styles with up to 70% OFF'}
            </p>
            <button onClick={() => navigate ('/products')}>
              Shop Now <FiArrowRight />
            </button>
          </div>
          <div className="dots">
            {banners.map ((_, i) => (
              <button
                key={i}
                className={i === slide ? 'active' : ''}
                onClick={() => setSlide (i)}
                aria-label={`Slide ${i + 1}`}
              >
                ●
              </button>
            ))}
          </div>
        </div>
        <h2>Shop by Category</h2>
        <div className="homeCategories">
          {[...cats, ...dynamicCategoryCards].map ((c, i) => (
            <div
              className="homeboxs"
              key={`${c[1]}-${i}`}
              onClick={() => navigate (c[3])}
            >
              <img className="homeimg" src={c[0]} alt={c[1]} />
              <div className="homeCatText">
                <h3>{c[1]}</h3><p>{c[2]}</p><b>Shop Now <FiArrowRight /></b>
              </div>
            </div>
          ))}
        </div>
        <div
          className="footerOffer"
          style={
            ((_g = storeBanners.offer) === null || _g === void 0
              ? void 0
              : _g.image)
              ? {
                  backgroundImage: `linear-gradient(90deg,rgba(255,255,255,.9),rgba(255,255,255,.35)),url(${storeBanners.offer.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          <div>
            <span>
              {((_h = storeBanners.offer) === null || _h === void 0
                ? void 0
                : _h.eyebrow) || 'LIMITED TIME OFFER'}
            </span>
            <h2>
              {((_j = storeBanners.offer) === null || _j === void 0
                ? void 0
                : _j.title) || 'Up to 70% OFF'}
            </h2>
            <p>
              {((_k = storeBanners.offer) === null || _k === void 0
                ? void 0
                : _k.text) || 'Fresh fashion • Easy returns • Secure shopping'}
            </p>
          </div>
          <button onClick={() => navigate ('/products')}>SHOP NOW</button>
        </div>
      </div>
    </div>
  );
};
export default Home;
