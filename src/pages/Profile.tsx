import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { User, Package, Wrench, Heart, LogOut } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { profileRequestError } from '../api/profileApi';

const Profile = () => {
    const { user, logout, updateProfile, refreshUser } = useAuth();
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ fullName: '', email: '', phone: '' });
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        void refreshUser().catch((error) => setMessage(profileRequestError(error, 'Unable to load your profile.'))).finally(() => setLoading(false));
    }, [refreshUser]);

    if (!user) return <Navigate to="/login" replace />;

    const openEditor = () => {
        setForm({ fullName: user.fullName, email: user.email, phone: user.phone ?? '' });
        setMessage('');
        setEditing(true);
    };

    const save = async () => {
        setSaving(true);
        setMessage('');
        const result = await updateProfile({ fullName: form.fullName, phone: form.phone });
        setMessage(result.success ? 'Profile updated successfully.' : result.error ?? 'Unable to update profile.');
        if (result.success) setEditing(false);
        setSaving(false);
    };

    const links = [[Package, 'My Orders', '/orders'], [Wrench, 'My Repairs', '/repairs'], [Heart, 'Wishlist', '/wishlist']] as const;

    return (
        <div className="min-h-screen bg-white py-16 dark:bg-navy-950"><div className="container mx-auto max-w-3xl px-4">
            {loading && <p className="mt-6 text-sm text-slate-500">Loading profile...</p>}<div className="flex items-center justify-between gap-4 rounded-2xl bg-navy-900 p-8 text-white dark:bg-navy-800"><div className="flex items-center gap-4"><div className="rounded-full bg-primary-600 p-4"><User className="h-8 w-8" /></div><div><h1 className="text-2xl font-bold">My Account</h1><p className="mt-1 text-slate-300">{user.fullName} · {user.email}</p></div></div><button type="button" onClick={openEditor} className="rounded-lg border border-white/30 px-3 py-2 text-sm" disabled={loading}>Edit Profile</button></div>
            {editing && <div className="mt-6 rounded-xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">Full Name<input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="mt-2 w-full rounded-lg border p-3 dark:border-navy-700 dark:bg-navy-800" /></label><label className="text-sm">Email<input readOnly type="email" value={form.email} className="mt-2 w-full rounded-lg border bg-slate-100 p-3 text-slate-500 dark:border-navy-700 dark:bg-navy-800" /></label><label className="text-sm">Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-2 w-full rounded-lg border p-3 dark:border-navy-700 dark:bg-navy-800" /></label></div><button type="button" onClick={() => void save()} disabled={saving} className="mt-5 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white disabled:opacity-60">{saving ? 'Saving...' : 'Save changes'}</button></div>}
            {message && <p className="mt-4 text-sm text-primary-600">{message}</p>}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">{links.map(([Icon, label, path]) => <Link key={path} to={path} className="flex items-center gap-4 rounded-xl border border-slate-200 p-5 text-navy-900 hover:border-primary-400 dark:border-navy-700 dark:bg-navy-900 dark:text-white"><Icon className="h-6 w-6 text-primary-600" /><span className="font-semibold">{label}</span></Link>)}</div>
            <button type="button" onClick={logout} className="mt-8 flex items-center gap-2 text-red-600 hover:text-red-500"><LogOut className="h-4 w-4" /> Logout</button>
        </div></div>
    );
};

export default Profile;
