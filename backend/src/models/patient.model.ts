// Pacienti ruhet ne dy tabela: users (emri, mbiemri, email, telefoni)
// dhe patients (numri personal, datelindja, etj.)
export interface Patient {
    id: number;
    user_id: number | null;
    emri: string;
    mbiemri: string;
    email: string;
    telefoni: string | null;
    personal_number: string;
    date_of_birth: string;
    gender: string | null;
    address: string | null;
    blood_group: string | null;
    created_at: string;
}

export interface PatientInput {
    emri: string;
    mbiemri: string;
    email?: string;
    telefoni?: string;
    personal_number: string;
    date_of_birth: string;
    gender?: string;
    address?: string;
    blood_group?: string;
}
