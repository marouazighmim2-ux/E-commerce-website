import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const Login = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const result = await login({ email, password });
        if (!result.success) {
            setError(result.error ?? 'Unable to log in.');
            return;
        }
        navigate(searchParams.get('redirect') || '/profile');
    };

    return <div className="min-h-screen bg-white px-4 py-16 dark:bg-navy-950"><form onSubmit={handleSubmit} className="mx-auto max-w-md rounded-2xl border border-slate-200 p-8 dark:border-navy-700 dark:bg-navy-900"><LogIn className="h-10 w-10 text-primary-600" /><h1 className="mt-5 text-3xl font-bold text-navy-900 dark:text-white">Login</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to access your account and orders.</p><label className="mt-6 block text-sm font-medium text-navy-800 dark:text-slate-200">Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 dark:border-navy-700 dark:bg-navy-800 dark:text-white" /></label><label className="mt-4 block text-sm font-medium text-navy-800 dark:text-slate-200">Password<input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 dark:border-navy-700 dark:bg-navy-800 dark:text-white" /></label>{error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}<button className="mt-6 w-full rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500">Login</button><p className="mt-5 text-sm text-slate-500 dark:text-slate-400">New customer? <Link to="/register" className="font-medium text-primary-600">Register</Link></p></form></div>;
};

export default Login;
