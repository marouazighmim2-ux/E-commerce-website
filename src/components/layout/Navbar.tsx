import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Menu, X, Phone, Search, User, ShoppingCart, Heart, MapPin, ChevronDown,
    Sun, Moon, Smartphone, Laptop, Tablet, Headphones, Monitor, Cable, BatteryCharging, ShoppingBag, Watch, Gamepad2, Wrench,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import Image from '../ui/Image';
import Logo from '../ui/Logo';
import { categories, type Category } from '../../data/products';
import { useTheme } from '../../context/useTheme';
import { useCart } from '../../context/useCart';
import { useAuth } from '../../context/useAuth';
import { useWishlist } from '../../context/useWishlist';

const categoryIcons: Record<Category['icon'], typeof Smartphone> = {
    Smartphone, Laptop, Tablet, Headphones, Monitor, Cable, BatteryCharging, ShoppingBag, Watch, Gamepad2, Wrench,
};

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const { cartCount } = useCart();
    const { user, logout } = useAuth();
    const { wishlistItems } = useWishlist();
    const [accountOpenPath, setAccountOpenPath] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const accountRef = useRef<HTMLDivElement>(null);
    const isDark = theme === 'dark';

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
                setAccountOpenPath(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        { name: 'Services', path: '/services' },
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <header dir="ltr" className="sticky top-0 z-50 font-arabic shadow-lg shadow-navy-950/10">
            {/* Tier 1 — dark navy utility bar: logo, search, account actions */}
            <div className="bg-navy-900 dark:bg-navy-950">
                <div className="container mx-auto px-4 py-2.5 flex items-center gap-4">
                    {/* Logo + location */}
                    <div className="flex items-center gap-5 shrink-0">
                        <Link to="/">
                            <Logo />
                        </Link>
                        <Link to="/checkout" className="hidden lg:flex items-center gap-1.5 text-slate-300 text-xs hover:text-white transition-colors">
                            <MapPin className="w-4 h-4" />
                            <div className="leading-tight">
                                <p className="text-[10px] text-slate-400">Delivery location</p>
                                <p className="font-medium">El Eulma, Setif</p>
                            </div>
                        </Link>
                    </div>

                    {/* Search bar */}
                    <form onSubmit={(event) => { event.preventDefault(); navigate(searchQuery.trim() ? `/shop?search=${encodeURIComponent(searchQuery.trim())}` : '/shop'); }} className="flex-1 flex items-center bg-white rounded-lg overflow-hidden h-9">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search products..."
                            className="flex-1 h-full px-4 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none min-w-0"
                        />
                        <button
                            aria-label="بحث"
                            className="h-full px-4 bg-slate-100 hover:bg-slate-200 transition-colors text-navy-700 flex items-center justify-center shrink-0"
                        >
                            <Search className="w-4 h-4" />
                        </button>
                    </form>

                    {/* Account actions */}
                    <div className="hidden md:flex items-center gap-4 shrink-0 text-white text-sm">
                        {user ? (
                            <div ref={accountRef} className="relative">
                                <button type="button" onClick={() => setAccountOpenPath((path) => path === location.pathname ? null : location.pathname)} className="flex items-center gap-2 hover:text-primary-300 transition-colors">
                                    <User className="w-5 h-5" /><span>My Account</span><ChevronDown className="w-4 h-4" />
                                </button>
                                {accountOpenPath === location.pathname && <div className="absolute right-0 top-8 z-50 w-44 rounded-lg border border-slate-200 bg-white py-2 text-sm text-navy-900 shadow-xl dark:border-navy-700 dark:bg-navy-800 dark:text-white">
                                    <Link to="/profile" onClick={() => setAccountOpenPath(null)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-navy-700">My Profile</Link>
                                    <Link to="/orders" onClick={() => setAccountOpenPath(null)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-navy-700">My Orders</Link>
                                    <Link to="/repairs" onClick={() => setAccountOpenPath(null)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-navy-700">My Repairs</Link>
                                    <Link to="/wishlist" onClick={() => setAccountOpenPath(null)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-navy-700">Wishlist</Link>
                                    <button type="button" onClick={() => { setAccountOpenPath(null); logout(); }} className="w-full px-4 py-2 text-left text-red-600 hover:bg-slate-100 dark:hover:bg-navy-700">Logout</button>
                                </div>}
                            </div>
                        ) : <Link to="/login" className="flex items-center gap-2 hover:text-primary-300 transition-colors"><User className="w-5 h-5" /><span>Login</span></Link>}

                        {/* Working day/night toggle */}
                        <button
                            type="button"
                            role="switch"
                            aria-checked={isDark}
                            aria-label="تبديل الوضع الليلي/النهاري"
                            onClick={toggleTheme}
                            className={clsx(
                                'relative w-12 h-6 rounded-full border transition-colors flex items-center px-1',
                                isDark ? 'bg-navy-600 border-navy-400 justify-start' : 'bg-blue-100 border-blue-200 justify-end'
                            )}
                        >
                            <motion.span
                                layout
                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                className="w-4.5 h-4.5 rounded-full bg-white shadow flex items-center justify-center"
                            >
                                {isDark ? <Moon className="w-3 h-3 text-navy-700" /> : <Sun className="w-3 h-3 text-amber-500" />}
                            </motion.span>
                        </button>

                        <Link to="/wishlist" className="relative flex items-center gap-1 hover:text-primary-300 transition-colors" aria-label="Wishlist">
                            <Heart className="w-5 h-5" />
                            <span className="absolute -top-2 -left-2 bg-red-500 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{wishlistItems.length}</span>
                            <span className="hidden lg:inline">Wishlist</span>
                        </Link>
                        <Link to="/cart" className="relative flex items-center gap-1 hover:text-primary-300 transition-colors" aria-label="Cart">
                            <ShoppingCart className="w-5 h-5" />
                            <span className="absolute -top-2 -left-2 bg-primary-500 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{cartCount}</span>
                            <span className="hidden lg:inline">Cart</span>
                        </Link>
                    </div>

                    {/* Mobile toggle */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors shrink-0"
                    >
                        {isOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Tier 2 — light bar: nav links + Book Repair CTA (slimmer) */}
            <div className="hidden md:block bg-white dark:bg-navy-800 border-b border-slate-200 dark:border-navy-700 transition-colors">
                <div className="container mx-auto px-4 py-1.5 flex items-center justify-between">
                    <Link
                        to="/repair/request"
                        className="bg-navy-900 dark:bg-primary-600 hover:bg-navy-800 dark:hover:bg-primary-500 text-white text-xs px-4 py-1.5 rounded-full font-medium transition-all flex items-center gap-1.5"
                    >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Book Repair</span>
                    </Link>

                    <nav className="flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={clsx(
                                    "text-sm font-medium transition-colors hover:text-primary-600 dark:hover:text-primary-400",
                                    location.pathname === link.path
                                        ? "text-primary-600 dark:text-primary-400"
                                        : "text-navy-700 dark:text-slate-300"
                                )}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Tier 3 — circular category shortcuts (slimmer) */}
            <div className="hidden md:block bg-slate-50 dark:bg-navy-900 border-b border-slate-200 dark:border-navy-700 transition-colors">
                <div className="container mx-auto px-4 py-2 flex items-center justify-center gap-6 overflow-x-auto">
                    {categories.map((cat) => {
                        const Icon = categoryIcons[cat.icon];
                        return (
                            <Link
                                key={cat.key}
                                to={`/shop?category=${cat.key}`}
                                className="flex flex-col items-center gap-1 shrink-0 group"
                            >
                                <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-transparent group-hover:border-primary-400 transition-colors bg-white dark:bg-navy-800 flex items-center justify-center">
                                    <Image src={cat.image} alt={cat.name} className="w-full h-full object-cover" fallbackText={cat.name} />
                                    <span className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-primary-600 text-white flex items-center justify-center ring-2 ring-white dark:ring-navy-900">
                                        <Icon className="w-2 h-2" />
                                    </span>
                                </div>
                                <span className="text-[11px] text-navy-700 dark:text-slate-300 font-medium">{cat.name}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-navy-700 overflow-hidden"
                    >
                        <div className="container mx-auto px-4 py-6 flex flex-col gap-5">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={clsx(
                                        "text-base font-medium transition-colors hover:text-primary-600",
                                        location.pathname === link.path ? "text-primary-600" : "text-navy-700 dark:text-slate-200"
                                    )}
                                >
                                    {link.name}
                                </Link>
                            ))}

                            <div className="grid grid-cols-4 gap-4">
                                {categories.map((cat) => {
                                    const Icon = categoryIcons[cat.icon];
                                    return (
                                        <Link key={cat.key} to={`/shop?category=${cat.key}`} className="flex flex-col items-center gap-1">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-navy-800 flex items-center justify-center text-navy-700 dark:text-slate-200">
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <span className="text-[10px] text-navy-700 dark:text-slate-300">{cat.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Link to="/wishlist" className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-3 text-sm text-navy-700 dark:border-navy-700 dark:text-slate-200"><Heart className="h-4 w-4 text-red-500" /> Wishlist ({wishlistItems.length})</Link>
                                <Link to="/cart" className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-3 text-sm text-navy-700 dark:border-navy-700 dark:text-slate-200"><ShoppingCart className="h-4 w-4" /> Cart ({cartCount})</Link>
                            </div>
                            <Link to={user ? '/profile' : '/login'} className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-3 text-navy-700 dark:border-navy-700 dark:text-slate-200"><User className="h-4 w-4" /> {user ? 'My Account' : 'Login'}</Link>

                            <button
                                onClick={toggleTheme}
                                className="flex items-center justify-center gap-2 border border-slate-200 dark:border-navy-700 rounded-xl py-3 text-navy-700 dark:text-slate-200 font-medium"
                            >
                                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                                <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
                            </button>

                            <Link
                                to="/repair/request"
                                className="bg-navy-900 dark:bg-primary-600 text-white px-5 py-3 rounded-xl font-medium text-center flex items-center justify-center gap-2"
                            >
                                <Phone className="w-5 h-5" />
                                <span>Book Repair</span>
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;
