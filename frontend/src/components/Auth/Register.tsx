import React, { useState } from 'react';
import { apiService } from '../../services/api';

interface RegisterProps {
  onRegisterSuccess: (perfil: string, referenciaId: number) => void;
  onGoToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess, onGoToLogin }) => {
  // const [email, setEmail] = useState(''); // Removido
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [perfil, setPerfil] = useState<'aluno' | 'professor'>('aluno');
  const [idade, setIdade] = useState<number | ''>('');
  const [disciplina, setDisciplina] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const data: any = { nome_usuario: nome, senha, perfil, nome };

    if (perfil === 'aluno') {
      if (idade === '') {
        setError('A idade é obrigatória para o perfil Aluno.');
        setLoading(false);
        return;
      }
      data.idade = idade;
    } else if (perfil === 'professor') {
      if (!disciplina) {
        setError('A disciplina é obrigatória para o perfil Professor.');
        setLoading(false);
        return;
      }
      data.disciplina = disciplina;
    }

    try {
      const { token, perfil: registeredPerfil, referencia_id } = await apiService.register(data);
      
      // Armazena o token e o perfil no localStorage
      localStorage.setItem('authToken', token);
      localStorage.setItem('userProfile', registeredPerfil);
      localStorage.setItem('referenciaId', referencia_id.toString());
      
      // Configura o token no axios
      apiService.setAuthToken(token);

      onRegisterSuccess(registeredPerfil, referencia_id);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Erro ao fazer cadastro.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="app-header auth-header">
        <h1>Sistema de Gerenciamento Escolar</h1>
      </header>
      <div className="auth-container">
      <div className="auth-card">
        <h2 className="section-title">Cadastro</h2>
        <form onSubmit={handleSubmit}>
          <div>
          </div>
          <div>
            <label htmlFor="password">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="nome">
              Nome de Usuário (para Login)
            </label>
            <input
              id="nome"
              name="nome"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="perfil" className="block text-sm font-medium text-gray-700">
              Perfil
            </label>
            <select
              id="perfil"
              name="perfil"
              required
              value={perfil}
              onChange={(e) => setPerfil(e.target.value as 'aluno' | 'professor')}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="aluno">Aluno</option>
              <option value="professor">Professor</option>
            </select>
          </div>

          {perfil === 'aluno' && (
            <div>
              <label htmlFor="idade" className="block text-sm font-medium text-gray-700">
                Idade
              </label>
              <input
                id="idade"
                name="idade"
                type="number"
                required
                value={idade}
                onChange={(e) => setIdade(Number(e.target.value))}
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          )}

          {perfil === 'professor' && (
            <div>
              <label htmlFor="disciplina" className="block text-sm font-medium text-gray-700">
                Disciplina
              </label>
              <input
                id="disciplina"
                name="disciplina"
                type="text"
                required
                value={disciplina}
                onChange={(e) => setDisciplina(e.target.value)}
                className="input"
              />
            </div>
          )}

          {error && <p className="message-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-success"
          >
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>
        <p>
          Já tem conta? <a href="#" onClick={onGoToLogin} className="font-medium text-indigo-600 hover:text-indigo-500">Faça Login</a>
        </p>
      </div>
      </div>
    </>
  );
};

export default Register;
