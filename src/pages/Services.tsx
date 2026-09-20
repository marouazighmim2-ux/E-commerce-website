import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
    ArrowRight, Battery, BatteryCharging, Camera, Check, ChevronDown, Clock3, Cpu, Droplets,
    Gamepad2, Laptop, LifeBuoy, Search, ShieldCheck, Smartphone, Speaker, Star, Tablet, Wrench, Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPublicServiceReviews, type ServiceReview } from '../api/serviceReviewApi';

type DeviceType = 'Phones' | 'Laptops' | 'Tablets' | 'Gaming';
type Icon = ComponentType<{ className?: string }>;

interface RepairService {
    icon: Icon;
    title: string;
    description: string;
    devices: DeviceType[];
    compatibility: string;
    features: string[];
    price: string;
    time: string;
}

const devices: { name: DeviceType; icon: Icon; description: string }[] = [
    { name: 'Phones', icon: Smartphone, description: 'Screens, batteries, ports and board repairs' },
    { name: 'Laptops', icon: Laptop, description: 'Displays, keyboards, power and logic boards' },
    { name: 'Tablets', icon: Tablet, description: 'Glass, charging, battery and software support' },
    { name: 'Gaming', icon: Gamepad2, description: 'Consoles, controllers and overheating issues' },
];

const services: RepairService[] = [
    { icon: Smartphone, title: 'Screen Repair', description: 'Cracked, broken or unresponsive display replacement with touch testing.', devices: ['Phones', 'Tablets'], compatibility: 'iPhone • Samsung • Xiaomi • Huawei', features: ['Parts options explained', 'Touch tested', 'Repair estimate available'], price: 'From 49,000 DA', time: 'Timing after diagnosis' },
    { icon: Battery, title: 'Battery Replacement', description: 'Restore reliable power with a tested replacement battery.', devices: ['Phones', 'Laptops', 'Tablets'], compatibility: 'iPhone • Samsung • MacBook • Lenovo', features: ['Battery health checked', 'Safe installation', 'Repair estimate available'], price: 'From 39,000 DA', time: 'Timing after diagnosis' },
    { icon: Droplets, title: 'Water Damage Fix', description: 'Board cleaning and diagnostics for devices exposed to liquid.', devices: ['Phones', 'Laptops', 'Tablets', 'Gaming'], compatibility: 'All major brands', features: ['Ultrasonic cleaning', 'Board inspection', 'Diagnosis before repair'], price: 'Diagnosis: FREE', time: '1–3 days' },
    { icon: Laptop, title: 'Laptop & PC Repair', description: 'Keyboard, display, power and performance diagnostics for everyday computers.', devices: ['Laptops', 'Gaming'], compatibility: 'MacBook • Dell • HP • Lenovo • Asus', features: ['Parts compatibility check', 'Data-conscious service', 'Testing after repair'], price: 'From 79,000 DA', time: 'Timing after diagnosis' },
    { icon: Cpu, title: 'Micro-Soldering', description: 'Board-level repair for charging faults, Touch IC and other complex failures.', devices: ['Phones', 'Laptops', 'Gaming'], compatibility: 'Advanced board repairs', features: ['Microscope inspection', 'Detailed diagnosis', 'Approval before repair'], price: 'Custom quote', time: '2–5 days' },
    { icon: Wrench, title: 'Software & Setup', description: 'Troubleshooting, updates, data-safe setup and software support.', devices: ['Phones', 'Laptops', 'Tablets', 'Gaming'], compatibility: 'Android • iOS • Windows • macOS', features: ['Issue diagnosis', 'Privacy-conscious service', 'Clear handover'], price: 'From 19,000 DA', time: 'Timing after diagnosis' },
];

const problems = [
    { icon: Smartphone, title: 'Broken Screen', description: 'Cracked or unresponsive display' },
    { icon: BatteryCharging, title: 'Battery Draining', description: 'Short battery life or shutdowns' },
    { icon: Zap, title: 'Not Charging', description: 'Loose port or no power input' },
    { icon: Droplets, title: 'Water Damage', description: 'Liquid exposure or corrosion' },
    { icon: Speaker, title: 'Speaker Problem', description: 'Low, distorted or missing sound' },
    { icon: Camera, title: 'Camera Problem', description: 'Blurred, broken or black camera' },
];

const steps = [
    ['01', 'Request', 'Choose your device and describe the problem.'],
    ['02', 'Diagnosis', 'Our technician inspects the device carefully.'],
    ['03', 'Approval', 'We explain the repair and price before work begins.'],
    ['04', 'Repair', 'We repair, test and prepare your device for pickup.'],
];

const advantages = [
    { icon: ShieldCheck, title: 'Clear Estimates', description: 'Review the repair details and estimate before work begins.' },
    { icon: Clock3, title: 'Availability', description: 'Timing depends on diagnosis and parts availability.' },
    { icon: Wrench, title: 'Device Support', description: 'Diagnostics and repair for supported devices and boards.' },
    { icon: Check, title: 'Repair Checks', description: 'Testing can be discussed as part of the repair process.' },
];

const brands = ['Apple', 'Samsung', 'Xiaomi', 'Huawei', 'Oppo', 'Lenovo', 'Dell', 'HP', 'Asus'];

const Services = () => {
    const [selectedDevice, setSelectedDevice] = useState<DeviceType>('Phones');
    const [trackingId, setTrackingId] = useState('');
    const [reviews, setReviews] = useState<ServiceReview[]>([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState('');
    const filteredServices = useMemo(() => services.filter((service) => service.devices.includes(selectedDevice)), [selectedDevice]);

    useEffect(() => {
        getPublicServiceReviews().then(setReviews).catch(() => setReviewsError('Unable to load reviews.')).finally(() => setReviewsLoading(false));
    }, []);

    const averageRating = reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
    const visibleReviews = reviews.slice(0, 4);

    return (
        <div className="min-h-screen bg-white text-navy-900 transition-colors dark:bg-navy-950 dark:text-white">
            <section className="relative isolate overflow-hidden bg-navy-950 py-24 text-white lg:py-32">
                <div className="absolute inset-0 -z-20 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1600&auto=format&fit=crop')] bg-cover bg-center opacity-35" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/40" />
                <div className="container mx-auto grid items-center gap-12 px-4 lg:grid-cols-[1.1fr_.9fr]">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-primary-300">NORYFIX REPAIR CENTER</p>
                        <h1 className="max-w-3xl text-4xl font-black leading-tight md:text-6xl">Your Device. Our Expertise.</h1>
                        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200">Professional repair services for phones, laptops, tablets and electronic devices.</p>
                        <div className="mt-8 flex flex-wrap gap-3"><Link to="/repair/request" className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500">Book a Repair <ArrowRight className="h-4 w-4" /></Link><Link to="/repair/track" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-semibold text-white hover:bg-white/10">Track My Repair</Link></div>
                        <div className="mt-10 grid gap-3 text-sm text-slate-200 sm:grid-cols-2">{['Device diagnostics', 'Parts availability', 'Clear estimates', 'Repair updates'].map((item) => <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-300" />{item}</span>)}</div>
                    </motion.div>
                    <div className="hidden lg:block"><div className="ml-auto max-w-md rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md"><Wrench className="h-12 w-12 text-primary-300" /><p className="mt-6 text-2xl font-bold">Precision repair, clearly explained.</p><p className="mt-3 text-slate-300">Diagnosis first. Approval next. A tested device at the end.</p></div></div>
                </div>
            </section>

            <section className="border-b border-slate-200 bg-slate-50 py-16 dark:border-navy-800 dark:bg-navy-900"><div className="container mx-auto px-4"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-sm font-bold uppercase tracking-widest text-primary-600">Start here</p><h2 className="mt-2 text-3xl font-bold">What device needs repair?</h2></div><p className="max-w-md text-sm text-slate-500 dark:text-slate-400">Select a device to see the repairs most relevant to it.</p></div><div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{devices.map(({ name, icon: Icon, description }) => <button key={name} type="button" onClick={() => setSelectedDevice(name)} className={`min-w-0 rounded-xl border p-5 text-left transition-all ${selectedDevice === name ? 'border-primary-500 bg-primary-50 shadow-md dark:bg-primary-950/40' : 'border-slate-200 bg-white hover:border-primary-300 dark:border-navy-700 dark:bg-navy-950'}`}><Icon className={`h-8 w-8 ${selectedDevice === name ? 'text-primary-600' : 'text-slate-400'}`} /><span className="mt-4 block font-bold">{name}</span><span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</span></button>)}</div></div></section>

            <section className="container mx-auto px-4 py-16"><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-widest text-primary-600">Choose a problem</p><h2 className="mt-2 text-3xl font-bold">What&apos;s wrong with your device?</h2></div><Link to="/repair/request" className="hidden text-sm font-semibold text-primary-600 sm:inline-flex sm:items-center sm:gap-2">I don&apos;t know <ArrowRight className="h-4 w-4" /></Link></div><div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{problems.map(({ icon: Icon, title, description }) => <Link key={title} to={`/repair/request?problem=${encodeURIComponent(title)}`} className="rounded-xl border border-slate-200 p-4 transition hover:-translate-y-1 hover:border-primary-400 hover:shadow-md dark:border-navy-700 dark:bg-navy-900"><Icon className="h-6 w-6 text-primary-600" /><p className="mt-4 font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</p></Link>)}</div></section>

            <section className="bg-slate-50 py-16 dark:bg-navy-900"><div className="container mx-auto px-4"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-sm font-bold uppercase tracking-widest text-primary-600">{selectedDevice} repair</p><h2 className="mt-2 text-3xl font-bold">Our Repair Services</h2></div><p className="max-w-md text-sm text-slate-500 dark:text-slate-400">Estimated times are guides. Final timing depends on diagnosis and parts availability.</p></div><div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filteredServices.map((service, index) => { const Icon = service.icon; return <motion.article key={service.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .05 }} className="min-w-0 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-700 dark:bg-navy-950"><div className="flex items-start justify-between gap-4"><div className="rounded-lg bg-primary-100 p-3 text-primary-600 dark:bg-primary-500/20 dark:text-primary-300"><Icon className="h-6 w-6" /></div><span className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400"><Clock3 className="h-4 w-4" />{service.time}</span></div><h3 className="mt-5 text-xl font-bold">{service.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{service.description}</p><p className="mt-4 text-xs font-semibold text-primary-600 dark:text-primary-300">{service.compatibility}</p><ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">{service.features.map((feature) => <li key={feature} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />{feature}</li>)}</ul><div className="mt-6 border-t border-slate-200 pt-5 dark:border-navy-700"><p className="text-xs text-slate-500 dark:text-slate-400">{service.price === 'Diagnosis: FREE' ? 'Diagnosis' : 'Starting from'}</p><p className="mt-1 text-lg font-bold">{service.price}</p>{service.price === 'Diagnosis: FREE' && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Final price after inspection</p>}<Link to={`/repair/request?service=${encodeURIComponent(service.title)}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-primary-600 hover:text-primary-500">Request Repair <ArrowRight className="h-4 w-4" /></Link></div></motion.article>; })}</div></div></section>

            <section className="container mx-auto px-4 py-16"><div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-primary-600">Simple process</p><h2 className="mt-2 text-3xl font-bold">How NoryFix Repair Works</h2></div><div className="mt-10 grid gap-8 md:grid-cols-4">{steps.map(([number, title, description], index) => <div key={number} className="relative text-center md:text-left"><span className="text-5xl font-black text-slate-200 dark:text-navy-700">{number}</span><h3 className="mt-3 text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>{index < steps.length - 1 && <ArrowRight className="absolute right-0 top-5 hidden h-5 w-5 text-primary-300 md:block" />}</div>)}</div></section>

            <section className="bg-navy-900 py-16 text-white dark:bg-navy-800"><div className="container mx-auto px-4"><div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-primary-300">The NoryFix difference</p><h2 className="mt-2 text-3xl font-bold">Why Choose NoryFix?</h2></div><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{advantages.map(({ icon: Icon, title, description }) => <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-6"><Icon className="h-7 w-7 text-primary-300" /><h3 className="mt-5 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{description}</p></div>)}</div></div></section>

            <section className="container mx-auto grid gap-12 px-4 py-16 lg:grid-cols-[1fr_.8fr]"><div><p className="text-sm font-bold uppercase tracking-widest text-primary-600">Stay informed</p><h2 className="mt-2 text-3xl font-bold">Track Your Repair</h2><p className="mt-4 max-w-xl text-slate-500 dark:text-slate-400">Already left your device with us? Use your Repair ID to see the latest status.</p><form onSubmit={(event) => event.preventDefault()} className="mt-6 flex flex-col gap-3 sm:flex-row"><input value={trackingId} onChange={(event) => setTrackingId(event.target.value)} placeholder="REP-2026-00001" aria-label="Repair ID" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary-500 dark:border-navy-700 dark:bg-navy-900" /><Link to={trackingId.trim() ? `/repair/track?repairId=${encodeURIComponent(trackingId.trim())}` : '/repair/track'} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500"><Search className="h-4 w-4" />Track Repair</Link></form></div><div className="rounded-xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex items-center gap-3"><LifeBuoy className="h-6 w-6 text-primary-600" /><h3 className="font-bold">Repair status guide</h3></div><div className="mt-6 space-y-4 text-sm"><p className="flex items-center gap-3"><Check className="h-5 w-5 text-emerald-500" />Received</p><p className="flex items-center gap-3"><Search className="h-5 w-5 text-primary-600" />Diagnosing</p><p className="flex items-center gap-3 text-slate-400"><Wrench className="h-5 w-5" />In Repair</p><p className="flex items-center gap-3 text-slate-400"><Check className="h-5 w-5" />Ready for pickup</p></div></div></section>

            <section className="bg-slate-50 py-16 dark:bg-navy-900"><div className="container mx-auto px-4"><div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-primary-600">Brands we repair</p><h2 className="mt-2 text-3xl font-bold">Trusted with many major brands</h2></div><div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">{brands.map((brand) => <div key={brand} className="rounded-lg border border-slate-200 bg-white px-3 py-4 text-center text-sm font-semibold dark:border-navy-700 dark:bg-navy-950">{brand}</div>)}</div></div></section>

            <section className="bg-slate-50 py-16 dark:bg-navy-900">
                <div className="container mx-auto px-4">
                    <div className="text-center">
                        <p className="text-sm font-bold uppercase tracking-widest text-primary-600">Customer feedback</p>
                        <h2 className="mt-2 text-3xl font-bold">Customer Reviews</h2>
                    </div>

                    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-navy-700 dark:bg-navy-950">
                        <div className="flex flex-col items-center justify-center gap-3 text-center">
                            <div className="flex items-center gap-1 text-amber-400">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-6 w-6 ${star <= Math.round(averageRating) ? 'fill-current' : 'text-slate-300 dark:text-slate-600'}`} />)}</div>
                            <div className="text-4xl font-black text-navy-900 dark:text-white">{averageRating > 0 ? averageRating.toFixed(1) : '0.0'} <span className="text-xl text-slate-500">/ 5</span></div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Based on {reviews.length} verified repairs</p>
                        </div>

                        {reviewsLoading && <p className="mt-8 text-center text-sm text-slate-500">Loading reviews...</p>}{reviewsError && <p role="alert" className="mt-8 text-center text-sm text-red-600">{reviewsError}</p>}<div className="mt-8 grid gap-5 lg:grid-cols-2">
                            {visibleReviews.length > 0 ? visibleReviews.map((review) => (
                                <article key={review.id} className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-navy-700 dark:bg-navy-900">
                                    <div className="flex items-center gap-1 text-amber-400">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-5 w-5 ${star <= review.rating ? 'fill-current' : 'text-slate-300 dark:text-slate-600'}`} />)}</div>
                                    <p className="mt-4 text-lg font-semibold text-navy-900 dark:text-white">{review.service}</p>
                                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">“{review.comment}”</p>
                                    <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                                        <span>Verified customer</span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"><Check className="h-3.5 w-3.5" /> Verified Repair</span>
                                    </div>
                                </article>
                            )) : (
                                <div className="lg:col-span-2 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-400">
                                    No verified reviews yet. Once a repair is delivered and reviewed, feedback will appear here.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <section className="container mx-auto max-w-4xl px-4 py-16"><div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-primary-600">Need to know</p><h2 className="mt-2 text-3xl font-bold">Repair FAQ</h2></div><div className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-navy-700 dark:border-navy-700">{[['How long does a repair take?', 'Timing depends on the problem, diagnosis and parts availability.'], ['Do you provide a warranty?', 'Ask us about any coverage applicable to the selected service and parts.'], ['Can I track my repair?', 'Yes. Use the Repair ID from your request through the tracking page.'], ['Do I need an appointment?', 'You can submit a request online and we will confirm the details with you.'], ['Do you repair water-damaged devices?', 'Yes. A diagnosis is required before the repair and final price can be determined.']].map(([question, answer]) => <details key={question} className="group p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{question}<ChevronDown className="h-5 w-5 shrink-0 text-primary-600 transition-transform group-open:rotate-180" /></summary><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">{answer}</p></details>)}</div></section>

            <section className="bg-primary-600 py-16 text-white"><div className="container mx-auto flex flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center"><div><h2 className="text-3xl font-bold">Is your device not working?</h2><p className="mt-2 text-primary-100">Let our technicians take a look at it.</p></div><div className="flex flex-wrap gap-3"><Link to="/repair/request" className="rounded-lg bg-white px-5 py-3 font-semibold text-primary-700 hover:bg-primary-50">Request a Repair</Link><Link to="/repair/track" className="rounded-lg border border-white/50 px-5 py-3 font-semibold text-white hover:bg-white/10">Track My Repair</Link></div></div></section>
        </div>
    );
};

export default Services;

