import { useState, type FormEvent } from 'react';
import { CheckCircle, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { createRepair, repairRequestError } from '../api/repairApi';

const inputClass = 'mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-navy-900 outline-none transition-colors focus:border-primary-500 dark:border-navy-700 dark:bg-navy-800 dark:text-white';

const RepairRequest = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const [repairId, setRepairId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
    const [form, setForm] = useState({ deviceType: 'Smartphone', brand: 'Samsung', model: 'Galaxy A55', problem: searchParams.get('problem') ?? 'Charging', service: searchParams.get('service') ?? '', description: '', condition: 'Used - working before issue', preferredDate: '', preferredTime: '', pickupMethod: 'Drop off', customerName: user?.fullName ?? '', phone: user?.phone ?? '', contact: 'Phone' });

    const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!user) return;
        setSaving(true);
        setError('');
        try {
            const created = await createRepair({ ...form, deviceBrand: form.brand, deviceModel: form.model });
            setRepairId(created.repairNumber);
        } catch (requestError) {
            setError(repairRequestError(requestError, 'Unable to submit the repair request.'));
        } finally {
            setSaving(false);
        }
    };

    if (!user) return <div className="min-h-screen bg-white px-4 py-24 text-center dark:bg-navy-950"><Wrench className="mx-auto h-16 w-16 text-primary-600" /><h1 className="mt-6 text-3xl font-bold text-navy-900 dark:text-white">Sign in to request a repair</h1><p className="mt-4 text-slate-500 dark:text-slate-400">Your repair requests are linked to your customer account.</p><Link to="/login" className="mt-8 inline-block rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white">Sign in</Link></div>;

    if (repairId) {
        return (
            <div className="min-h-screen bg-white px-4 py-24 text-center dark:bg-navy-950">
                <CheckCircle className="mx-auto h-16 w-16 text-emerald-500" />
                <h1 className="mt-6 text-3xl font-bold text-navy-900 dark:text-white">Repair request submitted successfully!</h1>
                <p className="mt-4 text-slate-500 dark:text-slate-400">Repair ID:</p>
                <p className="mt-1 text-2xl font-bold text-primary-600">{repairId}</p>
                <p className="mt-3 text-slate-500 dark:text-slate-400">Keep this number to track your repair.</p>
                <Link to="/repair/track" className="mt-8 inline-block rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-500">Track repair</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white py-12 dark:bg-navy-950">
            <div className="container mx-auto max-w-3xl px-4">
                <div className="mb-8 text-center"><Wrench className="mx-auto h-10 w-10 text-primary-600" /><h1 className="mt-4 text-3xl font-bold text-navy-900 dark:text-white">REQUEST A REPAIR</h1><p className="mt-2 text-slate-500 dark:text-slate-400">Tell us what needs fixing and our team will contact you.</p></div>
                <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 p-6 shadow-sm dark:border-navy-700 dark:bg-navy-900">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Device Type *<select value={form.deviceType} onChange={(event) => update('deviceType', event.target.value)} className={inputClass}><option>Smartphone</option><option>Laptop</option><option>Tablet</option><option>Other</option></select></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Brand *<select value={form.brand} onChange={(event) => update('brand', event.target.value)} className={inputClass}><option>Samsung</option><option>Apple</option><option>Lenovo</option><option>Dell</option><option>Other</option></select></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Model *<input required value={form.model} onChange={(event) => update('model', event.target.value)} className={inputClass} /></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Problem *<select value={form.problem} onChange={(event) => update('problem', event.target.value)} className={inputClass}><option>Screen</option><option>Battery</option><option>Charging</option><option>Other</option></select></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Requested Service<input value={form.service} onChange={(event) => update('service', event.target.value)} placeholder="Screen Repair" className={inputClass} /></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Device Condition<select value={form.condition} onChange={(event) => update('condition', event.target.value)} className={inputClass}><option>Used - working before issue</option><option>Water or liquid exposed</option><option>Physically damaged</option><option>Does not power on</option></select></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200 sm:col-span-2">Problem Description<textarea required value={form.description} onChange={(event) => update('description', event.target.value)} rows={4} className={inputClass} /></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Customer Name *<input required value={form.customerName} onChange={(event) => update('customerName', event.target.value)} className={inputClass} /></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Phone Number *<input required type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} /></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Preferred Date<input type="date" value={form.preferredDate} onChange={(event) => update('preferredDate', event.target.value)} className={inputClass} /></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Preferred Time<select value={form.preferredTime} onChange={(event) => update('preferredTime', event.target.value)} className={inputClass}><option value="">Choose a time</option><option>10:00 - 12:00</option><option>12:00 - 14:00</option><option>14:00 - 16:00</option><option>16:00 - 18:00</option></select></label>
                        <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Device Photos<input type="file" accept="image/*" multiple onChange={(event) => { const files = Array.from(event.target.files ?? []); setPhotoPreviews(files.map((file) => URL.createObjectURL(file))); }} className={inputClass} />{photoPreviews.length > 0 && <div className="mt-3 flex flex-wrap gap-2"><p className="w-full text-xs text-slate-500">Photo previews are not uploaded yet.</p>{photoPreviews.map((preview) => <img key={preview} src={preview} alt="Device preview" className="h-16 w-16 rounded-lg object-cover" />)}</div>}</label>
                    </div>
                    <fieldset className="mt-6"><legend className="text-sm font-medium text-navy-800 dark:text-slate-200">Preferred Contact</legend><div className="mt-3 flex gap-6 text-sm text-slate-600 dark:text-slate-300"><label><input type="radio" name="contact" value="Phone" checked={form.contact === 'Phone'} onChange={(event) => update('contact', event.target.value)} className="mr-2" />Phone</label><label><input type="radio" name="contact" value="WhatsApp" checked={form.contact === 'WhatsApp'} onChange={(event) => update('contact', event.target.value)} className="mr-2" />WhatsApp</label></div></fieldset>
                    <fieldset className="mt-6"><legend className="text-sm font-medium text-navy-800 dark:text-slate-200">Device handover</legend><div className="mt-3 flex gap-6 text-sm text-slate-600 dark:text-slate-300"><label><input type="radio" name="pickupMethod" value="Drop off" checked={form.pickupMethod === 'Drop off'} onChange={(event) => update('pickupMethod', event.target.value)} className="mr-2" />Drop off</label><label><input type="radio" name="pickupMethod" value="Pickup" checked={form.pickupMethod === 'Pickup'} onChange={(event) => update('pickupMethod', event.target.value)} className="mr-2" />Pickup</label></div></fieldset>
                    {error && <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>}<button type="submit" disabled={saving} className="mt-7 w-full rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500 disabled:opacity-60">{saving ? 'Submitting...' : 'Submit Repair Request'}</button>
                </form>
            </div>
        </div>
    );
};

export default RepairRequest;
