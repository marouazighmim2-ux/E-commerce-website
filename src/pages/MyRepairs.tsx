import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getMyRepairs, repairRequestError, type RepairRecord } from '../api/repairApi';

const MyRepairs = () => {
    const { user } = useAuth();
    const [repairs, setRepairs] = useState<RepairRecord[]>([]);
    const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const loading = Boolean(user) && loadedUserId !== user?.id;

    useEffect(() => {
        if (!user) return;
        getMyRepairs().then(setRepairs).catch((requestError) => setError(repairRequestError(requestError, 'Unable to load your repairs.'))).finally(() => setLoadedUserId(user.id));
    }, [user]);

    return <div className="min-h-screen bg-white py-16 dark:bg-navy-950"><div className="container mx-auto max-w-4xl px-4"><h1 className="text-3xl font-bold text-navy-900 dark:text-white">My Repairs</h1>{loading && <p className="mt-8 text-slate-500">Loading repairs...</p>}{error && <p role="alert" className="mt-8 text-red-600">{error}</p>}{!loading && !error && repairs.length === 0 ? <div className="py-20 text-center"><Wrench className="mx-auto h-12 w-12 text-slate-300" /><p className="mt-4 text-slate-500 dark:text-slate-400">No repair requests yet.</p><Link to="/repair/request" className="mt-6 inline-block rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white">Request a repair</Link></div> : <div className="mt-8 space-y-4">{repairs.map((repair) => <div key={repair.id} className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 dark:border-navy-700 dark:bg-navy-900 sm:flex-row sm:items-center"><div><p className="font-bold text-navy-900 dark:text-white">{repair.repairNumber}</p><p className="mt-1 text-slate-500 dark:text-slate-400">{repair.deviceBrand} {repair.deviceModel} · {repair.service}</p><p className="mt-1 text-xs text-slate-400">{new Date(repair.createdAt).toLocaleDateString('en-GB')}</p></div><p className="text-amber-600">Status: {repair.status.replaceAll('_', ' ')}</p><Link to={`/repair/track?repairId=${encodeURIComponent(repair.repairNumber)}`} className="rounded-lg bg-primary-600 px-4 py-2 text-center text-sm font-semibold text-white">Track Repair</Link></div>)}</div>}</div></div>;
};

export default MyRepairs;
