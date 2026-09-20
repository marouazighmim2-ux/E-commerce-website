import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [form, setForm] = useState({ fullName: '', email: '', phone: '' });
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const result = await register({ ...form, role: 'CUSTOMER' }, password);
        if (!result.success) {
            setError(result.error ?? 'Unable to create account.');
            return;
        }
        navigate('/profile');
    };

    return <div className="min-h-screen bg-white px-4 py-16 dark:bg-navy-950"><form onSubmit={handleSubmit} className="mx-auto max-w-md rounded-2xl border border-slate-200 p-8 dark:border-navy-700 dark:bg-navy-900"><UserPlus className="h-10 w-10 text-primary-600" /><h1 className="mt-5 text-3xl font-bold text-navy-900 dark:text-white">Create Account</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Create a separate account for your orders and repairs.</p>{(['fullName', 'email', 'phone'] as const).map((field) => <label key={field} className="mt-5 block text-sm font-medium capitalize text-navy-800 dark:text-slate-200">{field === 'fullName' ? 'Full Name' : field}<input required={field !== 'phone'} type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'} value={form[field]} onChange={(event) => update(field, event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 dark:border-navy-700 dark:bg-navy-800 dark:text-white" /></label>)}<label className="mt-5 block text-sm font-medium text-navy-800 dark:text-slate-200">Password<input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 dark:border-navy-700 dark:bg-navy-800 dark:text-white" /></label>{error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}<button className="mt-7 w-full rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500">Register</button><p className="mt-5 text-sm text-slate-500 dark:text-slate-400">Already registered? <Link to="/login" className="font-medium text-primary-600">Login</Link></p></form></div>;
};

export default Register;
