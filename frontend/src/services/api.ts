import axios, { AxiosInstance } from 'axios';
import { Aluno, Professor, Materia, Nota, Frequencia } from '../types';
import { config } from '../config';

const API_BASE_URL = config.apiUrl;

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // ===== ALUNOS =====
  
  async getAllAlunos(): Promise<Aluno[]> {
    const response = await this.client.get<Aluno[]>('/alunos');
    return response.data;
  }

  async getAlunoById(id: number): Promise<Aluno> {
    const response = await this.client.get<Aluno>(`/alunos/${id}`);
    return response.data;
  }

  async createAluno(aluno: Omit<Aluno, 'id' | 'createdAt' | 'updatedAt'>): Promise<Aluno> {
    const response = await this.client.post<Aluno>('/alunos', aluno);
    return response.data;
  }

  async updateAluno(id: number, aluno: Partial<Aluno>): Promise<Aluno> {
    const response = await this.client.put<Aluno>(`/alunos/${id}`, aluno);
    return response.data;
  }

  async deleteAluno(id: number): Promise<void> {
    await this.client.delete(`/alunos/${id}`);
  }

  // ===== PROFESSORES =====

  async getAllProfessores(): Promise<Professor[]> {
    const response = await this.client.get<Professor[]>('/professores');
    return response.data;
  }

  async getProfessorById(id: number): Promise<Professor> {
    const response = await this.client.get<Professor>(`/professores/${id}`);
    return response.data;
  }

  async createProfessor(professor: Omit<Professor, 'id' | 'createdAt' | 'updatedAt'>): Promise<Professor> {
    const response = await this.client.post<Professor>('/professores', professor);
    return response.data;
  }

  async updateProfessor(id: number, professor: Partial<Professor>): Promise<Professor> {
    const response = await this.client.put<Professor>(`/professores/${id}`, professor);
    return response.data;
  }

  async deleteProfessor(id: number): Promise<void> {
    await this.client.delete(`/professores/${id}`);
  }

  // ===== MATÉRIAS =====

  async getAllMaterias(): Promise<Materia[]> {
    const response = await this.client.get<Materia[]>('/materias');
    return response.data;
  }

  async getMateriaById(id: number): Promise<Materia> {
    const response = await this.client.get<Materia>(`/materias/${id}`);
    return response.data;
  }

  async createMateria(materia: Omit<Materia, 'id' | 'createdAt' | 'updatedAt'>): Promise<Materia> {
    const response = await this.client.post<Materia>('/materias', materia);
    return response.data;
  }

  async updateMateria(id: number, materia: Partial<Materia>): Promise<Materia> {
    const response = await this.client.put<Materia>(`/materias/${id}`, materia);
    return response.data;
  }

  async deleteMateria(id: number): Promise<void> {
    await this.client.delete(`/materias/${id}`);
  }

  // ===== NOTAS E FREQUÊNCIAS (PROFESSOR) =====

  async createNota(nota: Omit<Nota, 'id' | 'data_lancamento' | 'Aluno' | 'Professor' | 'Materia'>): Promise<Nota> {
    const response = await this.client.post<Nota>('/api/notas', nota);
    return response.data;
  }

  async createFrequencia(frequencia: Omit<Frequencia, 'id' | 'data_atualizacao' | 'Aluno' | 'Materia'>): Promise<Frequencia> {
    const response = await this.client.post<Frequencia>('/api/frequencias', frequencia);
    return response.data;
  }

  // ===== NOTAS E FREQUÊNCIAS (ALUNO) =====

  async getNotasByAluno(alunoId: number): Promise<Nota[]> {
    const response = await this.client.get<Nota[]>(`/api/alunos/${alunoId}/notas`);
    return response.data;
  }

  async getFrequenciasByAluno(alunoId: number): Promise<Frequencia[]> {
    const response = await this.client.get<Frequencia[]>(`/api/alunos/${alunoId}/frequencias`);
    return response.data;
  }

  // ===== AUTENTICAÇÃO =====

  async register(data: any): Promise<{ token: string, perfil: string, referencia_id: number }> {
    const response = await this.client.post('/api/auth/register', data);
    return response.data;
  }

  async login(data: any): Promise<{ token: string, perfil: string, referencia_id: number }> {
    const response = await this.client.post('/api/auth/login', data);
    return response.data;
  }

  // Método para configurar o token de autenticação
  setAuthToken(token: string | null) {
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }
}

export const apiService = new ApiService();
