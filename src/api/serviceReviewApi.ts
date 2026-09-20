import { API_URL } from '../config/api';

export interface ServiceReview {
    id: string;
    repairId: string;
    service: string;
    rating: number;
    comment: string | null;
    verified: boolean;
    createdAt: string;
}

type RequestError = Error & { status?: number };

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers ?? {}),
        },
    });
    const result = await response.json() as { message?: string; data?: T };
    if (!response.ok) {
        const error = new Error(result.message ?? 'Unable to complete the review request.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const createRepairReview = (repairId: string, data: { rating: number; comment: string }) => request<ServiceReview>(`/repairs/${encodeURIComponent(repairId)}/review`, {
    method: 'POST',
    body: JSON.stringify(data),
});

export const getRepairReview = (repairId: string) => request<ServiceReview>(`/repairs/${encodeURIComponent(repairId)}/review`);

export const getPublicServiceReviews = () => request<ServiceReview[]>('/services/reviews');

export const reviewRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Please sign in to submit a review.';
    if (requestError.status === 404) return 'Review or repair not found.';
    if (requestError.status === 409) return 'You have already reviewed this repair.';
    return requestError.message || fallback;
};
