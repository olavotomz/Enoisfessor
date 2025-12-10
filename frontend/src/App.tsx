import React, { useState, useEffect } from 'react';
import AlunoCrud from './components/AlunoCrud';
import ProfessorCrud from './components/ProfessorCrud';
import CadastrarNotaFrequencia from './components/Professor/CadastrarNotaFrequencia';
import ConsultarNotasFrequencia from './components/Aluno/ConsultarNotasFrequencia';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import { apiService } from './services/api';
import './App.css';

type Perfil = 'aluno' | 'professor' | 'public' | 'register';
type CrudType = 'alunos' | 'professores' | 'cadastrar' | 'consultar' | null;

const App: React.FC = () => {
  const [perfil, setPerfil] = useState<Perfil>('public');
  const [referenciaId, setReferenciaId] = useState<number | null>(null);
  const [currentView, setCurrentView] = useState<CrudType>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userProfile = localStorage.getItem('userProfile') as Perfil;
    const refId = localStorage.getItem('referenciaId');

    if (token && userProfile && refId) {
      apiService.setAuthToken(token);
      setPerfil(userProfile);
      setReferenciaId(Number(refId));
      // Define a view inicial baseada no perfil
      if (userProfile === 'professor') {
        setCurrentView('alunos'); // Professores começam no CRUD de Alunos
      } else if (userProfile === 'aluno') {
        setCurrentView('consultar'); // Alunos começam na consulta
      }
    }
    setIsAuthLoading(false);
  }, []);

  const handleLoginSuccess = (newPerfil: Perfil, newReferenciaId: number) => {
    setPerfil(newPerfil);
    setReferenciaId(newReferenciaId);
    if (newPerfil === 'professor') {
      setCurrentView('alunos');
    } else if (newPerfil === 'aluno') {
      setCurrentView('consultar');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userProfile');
    localStorage.removeItem('referenciaId');
    apiService.setAuthToken(null);
    setPerfil('public');
    setReferenciaId(null);
    setCurrentView(null);
  };

  if (isAuthLoading) {
    return <div className="text-center p-8">Carregando autenticação...</div>;
  }

  if (perfil === 'public') {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (perfil === 'register') {
    return <Register onRegisterSuccess={handleLoginSuccess} onGoToLogin={() => setPerfil('public')} />;
  }

  // Renderização da Aplicação Principal
  return (
    <div className="app">
      <header className="app-header">
        <h1>Sistema de Gerenciamento Escolar</h1>
        <nav className="app-nav">
          {/* Opções para Professor (CRUDs) */}
          {perfil === 'professor' && (
            <>
              <button
                className={`nav-btn ${currentView === 'alunos' ? 'active' : ''}`}
                onClick={() => setCurrentView('alunos')}
              >
                CRUD Alunos
              </button>
              <button
                className={`nav-btn ${currentView === 'professores' ? 'active' : ''}`}
                onClick={() => setCurrentView('professores')}
              >
                CRUD Professores
              </button>
              <button
                className={`nav-btn ${currentView === 'cadastrar' ? 'active' : ''}`}
                onClick={() => setCurrentView('cadastrar')}
              >
                Lançar Notas/Freq.
              </button>
            </>
          )}

          {/* Opção para Aluno (Consulta) */}
          {perfil === 'aluno' && (
            <button
              className={`nav-btn ${currentView === 'consultar' ? 'active' : ''}`}
              onClick={() => setCurrentView('consultar')}
            >
              Consultar Notas/Freq.
            </button>
          )}
          
          <button className="nav-btn logout-btn" onClick={handleLogout}>
            Sair
          </button>
        </nav>
      </header>

      <main className="app-main">
        {perfil === 'professor' && currentView === 'alunos' && <AlunoCrud />}
        {perfil === 'professor' && currentView === 'professores' && <ProfessorCrud />}
        {perfil === 'professor' && currentView === 'cadastrar' && <CadastrarNotaFrequencia />}
        
        {perfil === 'aluno' && currentView === 'consultar' && <ConsultarNotasFrequencia alunoId={referenciaId!} />}
        
        {currentView === null && (
          <div className="welcome">
            <h2>Bem-vindo ao Sistema de Gerenciamento Escolar</h2>
            <p>Selecione uma opção no menu acima para começar.</p>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2024 Sistema de Gerenciamento Escolar - Unifaat DevWeb</p>
      </footer>
    </div>
  );
};

export default App;
