import { useState, type FormEvent } from 'react';
import { Search, Star, Wrench } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getMyRepair, repairRequestError, trackRepair, type RepairRecord, type RepairStatus } from '../api/repairApi';
import { createRepairReview, getRepairReview, reviewRequestError } from '../api/serviceReviewApi';

const RepairTracking = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get('repairId') ?? '');
    const [repair, setRepair] = useState<RepairRecord | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [phone, setPhone] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [reviewSubmitted, setReviewSubmitted] = useState(false);
    const [reviewSaving, setReviewSaving] = useState(false);
    const timeline = ['Request Submitted', 'Confirmed', 'Device Received', 'Diagnosis', 'Waiting for Approval', 'In Repair', 'Ready', 'Delivered'];
    const statusIndex: Record<RepairStatus, number> = { PENDING: 0, CONFIRMED: 1, DEVICE_RECEIVED: 2, DIAGNOSING: 3, WAITING_APPROVAL: 4, IN_REPAIR: 5, READY: 6, DELIVERED: 7, CANCELLED: -1 };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setError('');
        setNotFound(false);
        try {
            const loadedRepair = user ? await getMyRepair(query.trim()) : await trackRepair(query.trim(), phone.trim());
            setRepair(loadedRepair);
            setReviewSubmitted(false);
            if (user && loadedRepair.status === 'DELIVERED') {
                try {
                    await getRepairReview(loadedRepair.id);
                    setReviewSubmitted(true);
                } catch (reviewRequest) {
                    if ((reviewRequest as Error & { status?: number }).status !== 404) setError(reviewRequestError(reviewRequest, 'Unable to load your review.'));
                }
            }
        } catch (requestError) {
            setRepair(null);
            setNotFound(true);
            setError(repairRequestError(requestError, 'Unable to load this repair.'));
        } finally {
            setLoading(false);
        }
    };

    const submitReview = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!repair || repair.status !== 'DELIVERED' || !user || reviewSaving) return;
        setReviewSaving(true);
        setError('');
        try {
            await createRepairReview(repair.id, { rating, comment });
            setReviewSubmitted(true);
        } catch (requestError) {
            setError(reviewRequestError(requestError, 'Unable to submit your review.'));
        } finally {
            setReviewSaving(false);
        }
    };

    const canReview = repair?.status === 'DELIVERED';

    return (
        <div className="min-h-screen bg-white py-12 dark:bg-navy-950">
            <div className="container mx-auto max-w-2xl px-4">
                <div className="text-center"><Wrench className="mx-auto h-10 w-10 text-primary-600" /><h1 className="mt-4 text-3xl font-bold text-navy-900 dark:text-white">Track Your Repair</h1><p className="mt-2 text-slate-500 dark:text-slate-400">Enter the Repair ID you received after submitting your request.</p></div>
                <form onSubmit={handleSubmit} className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><input required value={query} onChange={(event) => setQuery(event.target.value)} placeholder="REP-2026-X8K4Q9" className="min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 text-navy-900 outline-none focus:border-primary-500 dark:border-navy-700 dark:bg-navy-900 dark:text-white" />{!user && <input required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" className="min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 text-navy-900 outline-none focus:border-primary-500 dark:border-navy-700 dark:bg-navy-900 dark:text-white" />}<button type="submit" className="flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500"><Search className="h-4 w-4" />Track</button></form>
                {loading && <p className="mt-5 text-center text-slate-500">Loading repair...</p>}{notFound && <p className="mt-5 text-center text-red-600">{error || 'No repair request found for that ID.'}</p>}
                {repair && <section className="mt-8 rounded-2xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex items-center justify-between gap-4"><h2 className="text-xl font-bold text-navy-900 dark:text-white">Repair {repair.repairId}</h2><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{repair.status.replace('_', ' ')}</span></div><p className="mt-6 font-semibold text-navy-900 dark:text-white">{repair.brand} {repair.model}</p><p className="mt-1 text-slate-500 dark:text-slate-400">{repair.problem} problem</p><div className="mt-8 space-y-4">{timeline.map((step, index) => <div key={step} className="flex items-center gap-3"><span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${index < statusIndex[repair.status] ? 'bg-emerald-500 text-white' : index === statusIndex[repair.status] ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-500 dark:bg-navy-700 dark:text-slate-400'}`}>{index <= statusIndex[repair.status] ? '✓' : '○'}</span><span className={index <= statusIndex[repair.status] ? 'font-medium text-navy-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}>{step}</span></div>)}</div>{canReview && !reviewSubmitted && <form onSubmit={submitReview} className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-800/60 dark:bg-amber-950/30"><p className="text-lg font-bold text-navy-900 dark:text-white">How was your repair experience?</p><div className="mt-4 flex gap-2 text-3xl text-amber-400">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" onClick={() => setRating(star)} className="transition-transform hover:scale-110" aria-label={`Rate ${star} out of 5`}><Star className={`h-8 w-8 ${star <= rating ? 'fill-current' : ''}`} /></button>)}</div><div className="mt-6"><label className="block text-sm font-medium text-navy-900 dark:text-white">What did you think about our service?</label><textarea required value={comment} onChange={(event) => setComment(event.target.value)} rows={4} placeholder="Write your comment..." className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-navy-900 outline-none focus:border-primary-500 dark:border-navy-700 dark:bg-navy-900 dark:text-white" /></div><div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-700 dark:text-slate-200"><label className="flex items-center gap-2"><input type="checkbox" /> Service quality</label><label className="flex items-center gap-2"><input type="checkbox" /> Repair speed</label><label className="flex items-center gap-2"><input type="checkbox" /> Staff communication</label><label className="flex items-center gap-2"><input type="checkbox" /> Price/value</label></div><button type="submit" className="mt-6 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500">Submit Review</button></form>}{reviewSubmitted && <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">Your verified review has been submitted.</div>}{!canReview && <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-300">Reviews are only available after the repair is delivered.</div>}</section>}
            </div>
        </div>
    );
};

export default RepairTracking;
