import { Categoria } from './categoria';

export interface Client {
    id: string;
    nome: string;
    cpf_cnpj: string;
    telefone?: string;
    drive_folder_id?: string;
    observacoes?: string;
    categoria?: Categoria;
    created_at?: string;
    updated_at?: string;
    documentos_count?: number;
    tipos_count?: number;
}