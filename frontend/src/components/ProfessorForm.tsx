import React, { useState, useEffect } from 'react';
import { Professor } from '../types';
import { apiService } from '../services/api';
import '../styles/Form.css';

interface ProfessorFormProps {
  editingId: number | null;
  onClose: () => void;
  onSuccess: (professor: Professor) => void;
}

const ProfessorForm: React.FC<ProfessorFormProps> = ({ editingId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    nome: '',
    disciplina: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingId) {
      loadProfessor(editingId);
    }
  }, [editingId]);

  const loadProfessor = async (id: number) => {
    try {
      const professor = await apiService.getProfessorById(id);
      setFormData({
        nome: professor.nome,
        disciplina: professor.disciplina,
      });
    } catch (err) {
      setError('Erro ao carregar professor');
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
      let professor: Professor;
      if (editingId) {
        professor = await apiService.updateProfessor(editingId, {
          nome: formData.nome,
          disciplina: formData.disciplina,
        });
      } else {
        professor = await apiService.createProfessor({
          nome: formData.nome,
          disciplina: formData.disciplina,
        });
      }

      onSuccess(professor);
      setFormData({ nome: '', disciplina: '' });
    } catch (err) {
      setError('Erro ao salvar professor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form-container" onSubmit={handleSubmit}>
      <h2>{editingId ? 'Editar Professor' : 'Novo Professor'}</h2>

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
          placeholder="Digite o nome do professor"
        />
      </div>

      <div className="form-group">
        <label htmlFor="disciplina">Disciplina:</label>
        <input
          type="text"
          id="disciplina"
          name="disciplina"
          value={formData.disciplina}
          onChange={handleChange}
          required
          placeholder="Digite a disciplina"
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

export default ProfessorForm;
