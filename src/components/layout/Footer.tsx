import { MapPin, Phone, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-navy-950 pt-16 pb-8 text-slate-400">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                    {/* Brand */}
                    <div className="space-y-4">
                        <Link to="/">
                            <Logo />
                        </Link>
                        <p className="text-sm leading-relaxed">
                            Your trusted partner for phone repairs, high-quality spare parts, and premium accessories.
                            Device support, clear communication, and repair guidance.
                        </p>
                    </div>

                    {/* Shop */}
                    <div>
                        <h3 className="mb-6 font-semibold text-white">Shop</h3>
                        <ul className="space-y-3">
                            <li><Link to="/shop?category=phones" className="hover:text-primary-400 transition-colors">Phones</Link></li>
                            <li><Link to="/shop?category=laptops" className="hover:text-primary-400 transition-colors">Laptops</Link></li>
                            <li><Link to="/shop?category=gaming" className="hover:text-primary-400 transition-colors">Gaming</Link></li>
                            <li><Link to="/shop?category=spare-parts" className="hover:text-primary-400 transition-colors">Spare Parts</Link></li>
                        </ul>
                    </div>

                    <div><h3 className="mb-6 font-semibold text-white">Repair</h3><ul className="space-y-3"><li><Link to="/repair/request?service=Screen%20Repair" className="hover:text-primary-400 transition-colors">Screen Repair</Link></li><li><Link to="/repair/request?service=Battery%20Replacement" className="hover:text-primary-400 transition-colors">Battery Repair</Link></li><li><Link to="/repair/request?service=Micro-Soldering" className="hover:text-primary-400 transition-colors">Micro-Soldering</Link></li><li><Link to="/repair/track" className="hover:text-primary-400 transition-colors">Track Repair</Link></li></ul></div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Contact Us</h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <MapPin className="w-5 h-5 text-primary-500 shrink-0 mt-0.5" />
                                <span>El Eulma, Sétif, Algeria</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone className="w-5 h-5 text-primary-500 shrink-0" />
                                <span>+213 775 669 489</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail className="w-5 h-5 text-primary-500 shrink-0" />
                                <span>support@noryfix.com</span>
                            </li>
                        </ul>
                    </div>

                    {/* Customer service */}
                    <div>
                        <h3 className="mb-6 font-semibold text-white">Customer Service</h3><ul className="space-y-3"><li><Link to="/contact" className="hover:text-primary-400 transition-colors">Contact</Link></li><li><Link to="/services#faq" className="hover:text-primary-400 transition-colors">FAQ</Link></li><li><span>Cash on Delivery</span></li></ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 text-center text-sm">
                    <p>&copy; {new Date().getFullYear()} Nory Fix. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
