export const ROLES = ['user', 'operator', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const APPOINTMENT_STATUSES = ['Pending', 'Confirmed', 'In-Progress', 'Completed', 'Cancelled'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Cancelled'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SLOT_STATUSES = ['available', 'held', 'booked'] as const;
export type SlotStatus = (typeof SLOT_STATUSES)[number];

export const ATTENDANCE_VALUES = ['Unmarked', 'Present', 'No-Show'] as const;
export type Attendance = (typeof ATTENDANCE_VALUES)[number];

export const MODES = ['In-Person', 'Online'] as const;
export type Mode = (typeof MODES)[number];

export const SORT_OPTIONS = ['fee_asc', 'fee_desc', 'rating'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
