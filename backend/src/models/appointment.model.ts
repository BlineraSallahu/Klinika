export interface Appointment {
    id: number;
    patient_id: number;
    doctor_id: number;
    appointment_date: string;
    status: string;
    reason: string | null;
    created_at: string;
    service_id: number | null;
}

export interface AppointmentInput {
    patient_id: number;
    doctor_id: number;
    appointment_date: string;
    status?: string;
    reason?: string;
    service_id?: number | null;
}