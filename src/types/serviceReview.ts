export interface ServiceReview {
    id: string;
    repairId?: string;
    orderNumber?: string;
    userId: string;
    service: string;
    rating: number;
    comment: string;
    createdAt: string;
    verified: boolean;
}
