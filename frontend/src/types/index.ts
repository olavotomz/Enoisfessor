export interface Aluno {
  id: number;
  nome: string;
  idade: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Professor {
  id: number;
  nome: string;
  disciplina: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Materia {
  id: number;
  nome: string;
  carga_horaria: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Nota {
  id: number;
  aluno_id: number;
  professor_id: number;
  materia_id?: number;
  valor: number;
  data_lancamento: string;
  Aluno?: { nome: string };
  Professor?: { nome: string };
  Materia?: { nome: string };
}

export interface Frequencia {
  id: number;
  aluno_id: number;
  materia_id?: number;
  porcentagem: number;
  data_atualizacao: string;
  Aluno?: { nome: string };
  Materia?: { nome: string };
}

export interface WebSocketMessage {
  id: number;
  nome: string;
  carga_horaria: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface WebSocketMessage {
  type: 'aluno_criado' | 'aluno_atualizado' | 'aluno_deletado' | 
         'professor_criado' | 'professor_atualizado' | 'professor_deletado' |
         'materia_criada' | 'materia_atualizada' | 'materia_deletada' | 'connect' | 'disconnect';
  data?: Aluno | Professor | Materia;
}
