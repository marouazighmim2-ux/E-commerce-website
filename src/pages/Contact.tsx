import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';
import { API_URL } from '../config/api';

const Contact = () => {
    const [sent, setSent] = useState(false);
    const [form, setForm] = useState({ name: '', phone: '', email: '', issue: '', message: '' });
    const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); try { const response = await fetch(`${API_URL}/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); if (!response.ok) throw new Error('Unable to send message.'); setSent(true); } catch { setSent(false); } };
    return (
        <div className="bg-white dark:bg-navy-950 min-h-screen py-24 transition-colors">
            <div className="container mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl md:text-5xl font-bold text-navy-900 dark:text-white mb-4">Get in Touch</h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                        Have a broken device or need a quote? Visit us, call us, or send a message.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Contact Info & Map */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-8"
                    >
                        <div className="bg-slate-50 dark:bg-navy-900 p-8 rounded-3xl border border-slate-200 dark:border-navy-700">
                            <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-6">Contact Information</h3>
                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-100 dark:bg-primary-500/20 rounded-xl text-primary-600 dark:text-primary-400">
                                        <MapPin className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-navy-900 dark:text-white">Visit Us</h4>
                                        <p className="text-slate-500 dark:text-slate-400">El Eulma, Sétif, Algeria</p>
                                        <p className="text-sm text-primary-600 dark:text-primary-400 mt-1">Open Mon-Sat: 9AM - 7PM</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-100 dark:bg-primary-500/20 rounded-xl text-primary-600 dark:text-primary-400">
                                        <Phone className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-navy-900 dark:text-white">Call Us</h4>
                                        <p className="text-slate-500 dark:text-slate-400">+213 775 669 489</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-100 dark:bg-primary-500/20 rounded-xl text-primary-600 dark:text-primary-400">
                                        <Mail className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-navy-900 dark:text-white">Email Us</h4>
                                        <p className="text-slate-500 dark:text-slate-400">support@noryfix.com</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-slate-200 dark:border-navy-700">
                                <a
                                    href="https://wa.me/213775669489"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    Chat on WhatsApp
                                </a>
                            </div>
                        </div>

                        <div className="h-64 bg-slate-50 dark:bg-navy-900 rounded-3xl border border-slate-200 dark:border-navy-700 overflow-hidden relative group">
                            <div className="absolute inset-0 bg-slate-100 dark:bg-navy-800 flex items-center justify-center group-hover:bg-slate-200 dark:group-hover:bg-navy-800/80 transition-colors">
                                <span className="px-6 text-center text-slate-400 dark:text-slate-500 flex items-center justify-center gap-2">
                                    <MapPin className="w-5 h-5" />
                                    Contact us for location details and availability.
                                </span>
                            </div>
                            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]"></div>
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-slate-50 dark:bg-navy-900 p-8 rounded-3xl border border-slate-200 dark:border-navy-700"
                    >
                        <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-6">Send a Message</h3>
                        <form className="space-y-6" onSubmit={submit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Name</label>
                                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} type="text" className="w-full bg-white dark:bg-navy-950 border border-slate-200 dark:border-navy-700 rounded-xl px-4 py-3 text-navy-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors" placeholder="Your name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Phone</label>
                                    <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} type="tel" className="w-full bg-white dark:bg-navy-950 border border-slate-200 dark:border-navy-700 rounded-xl px-4 py-3 text-navy-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors" placeholder="05 XX XX XX XX" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Email</label>
                                <input required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" className="w-full bg-white dark:bg-navy-950 border border-slate-200 dark:border-navy-700 rounded-xl px-4 py-3 text-navy-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors" placeholder="you@example.com" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Device / Issue</label>
                                <input required value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} type="text" className="w-full bg-white dark:bg-navy-950 border border-slate-200 dark:border-navy-700 rounded-xl px-4 py-3 text-navy-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors" placeholder="iPhone 13 screen crack" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Message</label>
                                <textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} className="w-full bg-white dark:bg-navy-950 border border-slate-200 dark:border-navy-700 rounded-xl px-4 py-3 text-navy-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors" placeholder="Tell us more about the issue..."></textarea>
                            </div>

                            {sent && <p role="status" className="text-center text-sm font-semibold text-emerald-600">Message sent successfully. We will contact you soon.</p>}<button type="submit" className="w-full py-4 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-primary-600/20">
                                <Send className="w-5 h-5" />
                                Send Message
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
