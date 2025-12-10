import React, { useState, useEffect } from 'react';
import { Professor } from '../types';
import { apiService } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import ProfessorForm from './ProfessorForm';
import '../styles/Crud.css';

const ProfessorCrud: React.FC = () => {
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { subscribe, unsubscribe, emit } = useWebSocket();

  // Carregar lista de professores
  const loadProfessores = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getAllProfessores();
      setProfessores(data);
    } catch (err) {
      setError('Erro ao carregar professores');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfessores();

    // Subscrever a eventos WebSocket
    subscribe('professor_criado', (data: Professor) => {
      console.log('Novo professor criado via WebSocket:', data);
      setProfessores((prev) => [...prev, data]);
    });

    subscribe('professor_atualizado', (data: Professor) => {
      console.log('Professor atualizado via WebSocket:', data);
      setProfessores((prev) =>
        prev.map((professor) => (professor.id === data.id ? data : professor))
      );
      setEditingId(null);
    });

    subscribe('professor_deletado', (data: { id: number }) => {
      console.log('Professor deletado via WebSocket:', data);
      setProfessores((prev) => prev.filter((professor) => professor.id !== data.id));
    });

    return () => {
      unsubscribe('professor_criado');
      unsubscribe('professor_atualizado');
      unsubscribe('professor_deletado');
    };
  }, [subscribe, unsubscribe]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem certeza que deseja deletar este professor?')) {
      try {
        await apiService.deleteProfessor(id);
        emit('professor_deletado', { id });
        setProfessores((prev) => prev.filter((professor) => professor.id !== id));
      } catch (err) {
        setError('Erro ao deletar professor');
        console.error(err);
      }
    }
  };

  const handleEdit = (professor: Professor) => {
    setEditingId(professor.id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="crud-container">
      <h1>Gerenciamento de Professores</h1>

      {error && <div className="error-message">{error}</div>}

      <button
        className="btn btn-primary"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Cancelar' : 'Novo Professor'}
      </button>

      {showForm && (
        <ProfessorForm
          editingId={editingId}
          onClose={handleCloseForm}
          onSuccess={(professor) => {
            if (editingId) {
              emit('professor_atualizado', professor);
              // Não adiciona aqui, deixa o WebSocket fazer
            } else {
              emit('professor_criado', professor);
              // Não adiciona aqui, deixa o WebSocket fazer
            }
            setShowForm(false);
            setEditingId(null);
          }}
        />
      )}

      {loading ? (
        <p>Carregando professores...</p>
      ) : professores.length === 0 ? (
        <p>Nenhum professor cadastrado.</p>
      ) : (
        <table className="crud-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Disciplina</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {professores.map((professor) => (
              <tr key={professor.id}>
                <td>{professor.id}</td>
                <td>{professor.nome}</td>
                <td>{professor.disciplina}</td>
                <td>
                  <button
                    className="btn btn-edit"
                    onClick={() => handleEdit(professor)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(professor.id)}
                  >
                    Deletar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ProfessorCrud;
