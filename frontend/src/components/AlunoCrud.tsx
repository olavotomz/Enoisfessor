import React, { useState, useEffect } from 'react';
import { Aluno } from '../types';
import { apiService } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import AlunoForm from './AlunoForm';
import '../styles/Crud.css';

const AlunoCrud: React.FC = () => {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { subscribe, unsubscribe, emit } = useWebSocket();

  // Carregar lista de alunos
  const loadAlunos = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getAllAlunos();
      setAlunos(data);
    } catch (err) {
      setError('Erro ao carregar alunos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlunos();

    // Subscrever a eventos WebSocket
    subscribe('aluno_criado', (data: Aluno) => {
      console.log('Novo aluno criado via WebSocket:', data);
      setAlunos((prev) => [...prev, data]);
    });

    subscribe('aluno_atualizado', (data: Aluno) => {
      console.log('Aluno atualizado via WebSocket:', data);
      setAlunos((prev) =>
        prev.map((aluno) => (aluno.id === data.id ? data : aluno))
      );
      setEditingId(null);
    });

    subscribe('aluno_deletado', (data: { id: number }) => {
      console.log('Aluno deletado via WebSocket:', data);
      setAlunos((prev) => prev.filter((aluno) => aluno.id !== data.id));
    });

    return () => {
      unsubscribe('aluno_criado');
      unsubscribe('aluno_atualizado');
      unsubscribe('aluno_deletado');
    };
  }, [subscribe, unsubscribe]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem certeza que deseja deletar este aluno?')) {
      try {
        await apiService.deleteAluno(id);
        emit('aluno_deletado', { id });
        setAlunos((prev) => prev.filter((aluno) => aluno.id !== id));
      } catch (err) {
        setError('Erro ao deletar aluno');
        console.error(err);
      }
    }
  };

  const handleEdit = (aluno: Aluno) => {
    setEditingId(aluno.id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="crud-container">
      <h1>Gerenciamento de Alunos</h1>

      {error && <div className="error-message">{error}</div>}

      <button
        className="btn btn-primary"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Cancelar' : 'Novo Aluno'}
      </button>

      {showForm && (
        <AlunoForm
          editingId={editingId}
          onClose={handleCloseForm}
          onSuccess={(aluno) => {
            if (editingId) {
              emit('aluno_atualizado', aluno);
              // Não adiciona aqui, deixa o WebSocket fazer
            } else {
              emit('aluno_criado', aluno);
              // Não adiciona aqui, deixa o WebSocket fazer
            }
            setShowForm(false);
            setEditingId(null);
          }}
        />
      )}

      {loading ? (
        <p>Carregando alunos...</p>
      ) : alunos.length === 0 ? (
        <p>Nenhum aluno cadastrado.</p>
      ) : (
        <table className="crud-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Idade</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {alunos.map((aluno) => (
              <tr key={aluno.id}>
                <td>{aluno.id}</td>
                <td>{aluno.nome}</td>
                <td>{aluno.idade}</td>
                <td>
                  <button
                    className="btn btn-edit"
                    onClick={() => handleEdit(aluno)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(aluno.id)}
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

export default AlunoCrud;
