export type RepairStatus =
    | 'PENDING'
    | 'CONFIRMED'
    | 'DEVICE_RECEIVED'
    | 'DIAGNOSING'
    | 'WAITING_APPROVAL'
    | 'IN_REPAIR'
    | 'READY'
    | 'DELIVERED'
    | 'CANCELLED';

export interface RepairStatusHistoryEntry {
    oldStatus: RepairStatus;
    newStatus: RepairStatus;
    changedBy: 'customer' | 'admin' | 'technician';
    changedAt: string;
    note?: string;
}

export interface RepairRecord {
    repairId: string;
    userId: string;
    userEmail: string;
    deviceType: string;
    brand: string;
    model: string;
    problem: string;
    service: string;
    description: string;
    condition: string;
    customerName: string;
    phone: string;
    contact: string;
    preferredDate: string;
    preferredTime: string;
    pickupMethod: string;
    photos: string[];
    status: RepairStatus;
    createdAt: string;
    statusHistory?: RepairStatusHistoryEntry[];
}
