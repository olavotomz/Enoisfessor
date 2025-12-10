import React, { useState, useEffect } from 'react';
import { Aluno } from '../types';
import { apiService } from '../services/api';
import '../styles/Form.css';

interface AlunoFormProps {
  editingId: number | null;
  onClose: () => void;
  onSuccess: (aluno: Aluno) => void;
}

const AlunoForm: React.FC<AlunoFormProps> = ({ editingId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    nome: '',
    idade: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingId) {
      loadAluno(editingId);
    }
  }, [editingId]);

  const loadAluno = async (id: number) => {
    try {
      const aluno = await apiService.getAlunoById(id);
      setFormData({
        nome: aluno.nome,
        idade: String(aluno.idade),
      });
    } catch (err) {
      setError('Erro ao carregar aluno');
      console.error(err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const idade = parseInt(formData.idade);
      if (isNaN(idade)) {
        setError('A idade deve ser um número válido');
        setLoading(false);
        return;
      }

      let aluno: Aluno;
      if (editingId) {
        aluno = await apiService.updateAluno(editingId, {
          nome: formData.nome,
          idade,
        });
      } else {
        aluno = await apiService.createAluno({
          nome: formData.nome,
          idade,
        });
      }

      onSuccess(aluno);
      setFormData({ nome: '', idade: '' });
    } catch (err) {
      setError('Erro ao salvar aluno');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form-container" onSubmit={handleSubmit}>
      <h2>{editingId ? 'Editar Aluno' : 'Novo Aluno'}</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="form-group">
        <label htmlFor="nome">Nome:</label>
        <input
          type="text"
          id="nome"
          name="nome"
          value={formData.nome}
          onChange={handleChange}
          required
          placeholder="Digite o nome do aluno"
        />
      </div>

      <div className="form-group">
        <label htmlFor="idade">Idade:</label>
        <input
          type="number"
          id="idade"
          name="idade"
          value={formData.idade}
          onChange={handleChange}
          required
          min="1"
          max="120"
          placeholder="Digite a idade"
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default AlunoForm;
