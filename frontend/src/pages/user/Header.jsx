import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiSearch, FiUser, FiHeart, FiShoppingBag, FiChevronDown, FiLogOut, FiGrid } from "react-icons/fi";
import { HiMiniShoppingBag } from "react-icons/hi2";
import "./header.css";
const defaultMenuData = {
    Men: ["T-Shirts", "Shirts", "Jeans", "Shoes"],
    Women: ["Sarees", "Dresses", "Kurtas", "Footwear"],
    Kids: ["T-Shirts", "Dresses", "Shoes", "Nightwear"]
};
const Header = () => {
    var _a;
    const [q, setQ] = useState("");
    const [openMenu, setOpenMenu] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const [suggestions, setSuggestions] = useState([]);
    const [profileOpen, setProfileOpen] = useState(false);
    const [menuData, setMenuData] = useState(defaultMenuData);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const loadCategories = () => {
        fetch("http://localhost:5000/api/products/categories")
            .then(r => r.ok ? r.json() : Promise.reject())
            .then(data => {
            const groupedRaw = (data === null || data === void 0 ? void 0 : data.grouped) || {};
            const grouped = {};
            Object.entries(groupedRaw).forEach(([name, items]) => {
                const safeName = String(name).toLowerCase() === "child" ? "Kids" : name;
                grouped[safeName] = [...(grouped[safeName] || []), ...(items || [])];
            });
            const apiNames = ((data === null || data === void 0 ? void 0 : data.categories) || []).map((name) => String(name).toLowerCase() === "child" ? "Kids" : name);
            const merged = {};
            const names = [...new Set([...Object.keys(defaultMenuData), ...apiNames, ...Object.keys(grouped)])];
            names.forEach(name => {
                const combined = [...(defaultMenuData[name] || []), ...(grouped[name] || [])];
                merged[name] = [...new Set(combined)];
            });
            setMenuData(merged);
        })
            .catch(() => setMenuData(defaultMenuData));
    };
    useEffect(() => {
        loadCategories();
        const refresh = () => loadCategories();
        window.addEventListener("storage", refresh);
        window.addEventListener("eZyshop:categories", refresh);
        return () => {
            window.removeEventListener("storage", refresh);
            window.removeEventListener("eZyshop:categories", refresh);
        };
    }, []);
    useEffect(() => {
        const value = q.trim();
        if (value.length < 1) {
            setSuggestions([]);
            return;
        }
        const timer = setTimeout(() => {
            fetch(`http://localhost:5000/api/products?search=${encodeURIComponent(value)}`)
                .then(r => r.ok ? r.json() : [])
                .then(rows => setSuggestions(Array.isArray(rows) ? rows.slice(0, 6) : []))
                .catch(() => setSuggestions([]));
        }, 180);
        return () => clearTimeout(timer);
    }, [q]);
    const loadCartCount = () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setCartCount(0);
            return;
        }
        fetch("http://localhost:5000/api/cart/count", { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.ok ? r.json() : { count: 0 })
            .then((d) => setCartCount(Number(d.count || 0)))
            .catch(() => setCartCount(0));
    };
    useEffect(() => {
        loadCartCount();
        window.addEventListener("eZyshop:cart", loadCartCount);
        window.addEventListener("storage", loadCartCount);
        return () => {
            window.removeEventListener("eZyshop:cart", loadCartCount);
            window.removeEventListener("storage", loadCartCount);
        };
    }, []);
    const submit = (event) => {
        event.preventDefault();
        const value = q.trim();
        navigate(value ? `/products?q=${encodeURIComponent(value)}` : "/products");
        setOpenMenu(null);
    };
    const openSearch = (value) => {
        navigate(`/products?q=${encodeURIComponent(value)}`);
        setOpenMenu(null);
    };
    const openCategory = (category, subcategory = "") => {
        const params = new URLSearchParams({ category });
        if (subcategory)
            params.set("subcategory", subcategory);
        navigate(`/products?${params.toString()}`);
        setOpenMenu(null);
    };
    const toggleMenu = (label) => {
        setOpenMenu((current) => current === label ? null : label);
    };
    const closeMenu = () => { setOpenMenu(null); setProfileOpen(false); };
    const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("user"); setProfileOpen(false); navigate("/login"); };
    return (<header className="siteHeader">
      <div className="headerTop">
        <Link to="/" className="brand" aria-label="eZyshop home" onClick={closeMenu}>
          <HiMiniShoppingBag />
          <span>eZy<span>Shop</span></span>
        </Link>

        <div className="searchWrap">
          <form className="searchBox" onSubmit={submit}>
            <FiSearch className="searchIcon"/>
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search for products, brands and more" aria-label="Search products" onFocus={() => q.trim() && setSuggestions(suggestions)}/>
            <button type="submit" className="searchButton"><FiSearch /></button>
          </form>
          {suggestions.length > 0 && <div className="searchSuggestions">
            {suggestions.map(item => <button type="button" key={item.product_id} onClick={() => { setQ(item.name); setSuggestions([]); navigate(`/products?q=${encodeURIComponent(item.name)}`); }}>
              <span>{item.name}</span><small>{item.brand || ""} {item.category ? `• ${item.category}` : ""}</small>
            </button>)}
          </div>}
        </div>

        <nav className="headerActions">
          <div className="profileMenuWrap">
            <button type="button" className="headerAction profileTrigger" onClick={() => { setProfileOpen(v => !v); setOpenMenu(null); }}>
              <FiUser /><span>Profile</span>
            </button>
            {profileOpen && <div className="profileDropdown">
              {user ? <>
                <div className="profileDropdownHead"><div className="profileAvatar">{(_a = user.name) === null || _a === void 0 ? void 0 : _a.charAt(0).toUpperCase()}</div><div><strong>{user.name}</strong><small>{user.email}</small></div></div>
                <Link to="/orders" onClick={closeMenu}>My Orders</Link>
                <Link to="/profile" onClick={closeMenu}>Profile & Address</Link>
                <button type="button" onClick={logout}><FiLogOut /> Logout</button>
              </> : <Link to="/login" onClick={closeMenu}>Login</Link>}
            </div>}
          </div>
          <Link to="/wishlist" className="headerAction" onClick={closeMenu}>
            <FiHeart /><span>Wishlist</span>
          </Link>
          <Link to="/cart" className="headerAction bagAction" onClick={closeMenu}>
           <span className="bagIconWrap"><FiShoppingBag />{cartCount > 0 && <b className="cartBadge">{cartCount > 99 ? "99+" : cartCount}</b>}</span> <span>Bag</span>
          </Link>
        </nav>
      </div>

      <div className="categoryNav">
        <Link to="/home" onClick={closeMenu}>Home</Link>

        {Object.entries(menuData).map(([label, items]) => (<div className={`navDropdown ${openMenu === label ? "open" : ""}`} key={label}>
            <button type="button" className="navDropdownTrigger" onClick={() => toggleMenu(label)} aria-expanded={openMenu === label}>
              {label} <FiChevronDown />
            </button>

            <div className="dropdownMenu">
              <div className="dropdownTitle">Shop {label}</div>
              {items.map((item) => (<button type="button" key={item} onClick={() => openCategory(label, item)}>
                  {item}
                </button>))}
              <button type="button" className="dropdownAll" onClick={() => openCategory(label)}>
                View All {label}
              </button>
            </div>
          </div>))}

        <Link to="/products" onClick={closeMenu}>All Products</Link>
        <Link to="/about" onClick={closeMenu}>About Us</Link>
        <Link to="/contact" onClick={closeMenu}>Contact</Link>
      </div>
    </header>);
};
export default Header;
