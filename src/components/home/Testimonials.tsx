import { Check, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getPublicServiceReviews, type ServiceReview } from '../../api/serviceReviewApi';

const Testimonials = () => {
    const [reviews, setReviews] = useState<ServiceReview[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getPublicServiceReviews().then((loadedReviews) => setReviews(loadedReviews.slice(0, 3))).catch(() => setError('Unable to load reviews.')).finally(() => setLoading(false));
    }, []);

    const displayReviews = reviews;

    return (
        <section className="border-t border-slate-100 bg-white py-24 transition-colors dark:border-navy-800 dark:bg-navy-950">
            <div className="container mx-auto px-4">
                <div className="mb-16 text-center">
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary-600">Customer feedback</p>
                    <h2 className="mt-3 text-3xl font-bold text-navy-900 dark:text-white">Trusted by Thousands</h2>
                </div>

                {loading && <p className="text-center text-sm text-slate-500">Loading reviews...</p>}{error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}{!loading && !error && displayReviews.length === 0 && <p className="text-center text-sm text-slate-500">No verified reviews yet.</p>}<div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {displayReviews.map((review) => (
                        <div key={review.id} className="relative rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-navy-700 dark:bg-navy-900">
                            <div className="mb-4 flex gap-1 text-yellow-500">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'fill-current' : 'text-slate-300 dark:text-slate-600'}`} />
                                ))}
                            </div>

                            <p className="mb-3 text-lg font-semibold text-navy-900 dark:text-white">{review.service}</p>
                            <p className="mb-6 text-slate-600 italic dark:text-slate-300">“{review.comment}”</p>

                            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-navy-700">
                                <div>
                                    <h4 className="font-semibold text-navy-900 dark:text-white">Verified customer</h4>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">{review.service}</p>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                    <Check className="h-3.5 w-3.5" />
                                    Verified Repair
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
