import React, { useState } from 'react';
import { apiService } from '../../services/api';

interface LoginProps {
  onLoginSuccess: (perfil: string, referenciaId: number) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { token, perfil, referencia_id } = await apiService.login({ nome_usuario: nomeUsuario, senha });
      
      // Armazena o token e o perfil no localStorage
      localStorage.setItem('authToken', token);
      localStorage.setItem('userProfile', perfil);
      localStorage.setItem('referenciaId', referencia_id.toString());
      
      // Configura o token no axios
      apiService.setAuthToken(token);

      onLoginSuccess(perfil, referencia_id);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Erro ao fazer login. Verifique suas credenciais.';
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
        <h2 className="section-title">Login</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="nomeUsuario">
              Nome de Usuário
            </label>
            <input
              id="nomeUsuario"
              name="nomeUsuario"
              type="text"
              required
              value={nomeUsuario}
              onChange={(e) => setNomeUsuario(e.target.value)}
              className="input"
            />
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
          {error && <p className="message-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p>
          Não tem conta? <a href="#" onClick={() => onLoginSuccess('register', 0)} className="font-medium text-indigo-600 hover:text-indigo-500">Cadastre-se</a>
        </p>
      </div>
      </div>
    </>
  );
};

export default Login;
