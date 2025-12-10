import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Aluno, Professor, Materia } from '../../types';

const CadastrarNotaFrequencia: React.FC = () => {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [materias, setMaterias] = useState<Materia[]>([]);
  
  const [alunoId, setAlunoId] = useState<number | ''>('');
  const [professorId, setProfessorId] = useState<number | ''>('');
  const [filteredMaterias, setFilteredMaterias] = useState<Materia[]>([]);
  const [materiaId, setMateriaId] = useState<number | ''>('');
  const [notaValor, setNotaValor] = useState<number | ''>('');
  const [frequenciaPorcentagem, setFrequenciaPorcentagem] = useState<number | ''>('');
  
  const [message, setMessage] = useState<string>('');

  // Lógica para filtrar matérias quando o professor muda
  const handleProfessorChange = (id: number) => {
    setProfessorId(id);
    setMateriaId(''); // Limpa a matéria anterior

    if (id) {
      const professor = professores.find(p => p.id === id);
      if (professor) {
        // Encontra a matéria que corresponde à disciplina do professor
        const materiaCorrespondente = materias.find(m => m.nome === professor.disciplina);
        
        if (materiaCorrespondente) {
          setFilteredMaterias([materiaCorrespondente]);
          setMateriaId(materiaCorrespondente.id);
        } else {
          // Se não encontrar, filtra para que o usuário possa selecionar manualmente
          setFilteredMaterias(materias.filter(m => m.nome === professor.disciplina));
        }
      }
    } else {
      setFilteredMaterias(materias);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [alunosData, professoresData, materiasData] = await Promise.all([
          apiService.getAllAlunos(),
          apiService.getAllProfessores(),
          apiService.getAllMaterias(),
        ]);
        setAlunos(alunosData);
        setProfessores(professoresData);
        setMaterias(materiasData);
        setFilteredMaterias(materiasData); // Inicializa com todas as matérias
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
        setMessage('Erro ao carregar dados para o formulário.');
      }
    };
    fetchData();
  }, []);

  const handleSubmitNota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alunoId || !professorId || notaValor === '') {
      setMessage('Preencha todos os campos para cadastrar a nota.');
      return;
    }

    try {
      const payload: any = {
        aluno_id: alunoId as number,
        professor_id: professorId as number,
        valor: notaValor as number,
      };
      if (materiaId) {
        payload.materia_id = materiaId as number;
      }
      await apiService.createNota(payload);
      setMessage('Nota cadastrada com sucesso!');
      setNotaValor('');
    } catch (error) {
      console.error('Erro ao cadastrar nota:', error);
      setMessage('Erro ao cadastrar nota.');
    }
  };

  const handleSubmitFrequencia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alunoId || frequenciaPorcentagem === '') {
      setMessage('Preencha todos os campos para cadastrar a frequência.');
      return;
    }

    try {
      const payload: any = {
        aluno_id: alunoId as number,
        porcentagem: frequenciaPorcentagem as number,
      };
      if (materiaId) {
        payload.materia_id = materiaId as number;
      }
      await apiService.createFrequencia(payload);
      setMessage('Frequência atualizada com sucesso!');
      setFrequenciaPorcentagem('');
    } catch (error) {
      console.error('Erro ao cadastrar frequência:', error);
      setMessage('Erro ao cadastrar frequência.');
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Cadastro de Notas e Frequência</h2>
      
      {message && <p className="mb-4 text-green-600">{message}</p>}

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Aluno</label>
        <select
          value={alunoId}
          onChange={(e) => setAlunoId(Number(e.target.value))}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
        >
          <option value="">Selecione o Aluno</option>
          {alunos.map((aluno) => (
            <option key={aluno.id} value={aluno.id}>
              {aluno.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Matéria</label>
        <select
          value={materiaId}
          onChange={(e) => setMateriaId(Number(e.target.value))}
          disabled={!!professorId} // Desabilita se um professor estiver selecionado
          className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md ${professorId ? 'bg-gray-100' : ''}`}
        >
          <option value="">Selecione a Matéria</option>
          {filteredMaterias.map((materia) => (
            <option key={materia.id} value={materia.id}>
              {materia.nome}
            </option>
          ))}
        </select>
      </div>

      {/* Formulário de Nota */}
      <form onSubmit={handleSubmitNota} className="p-4 border rounded-lg mb-6">
        <h3 className="text-xl font-semibold mb-3">Lançar Nota</h3>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Professor</label>
          <select
            value={professorId}
            onChange={(e) => handleProfessorChange(Number(e.target.value))}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="">Selecione o Professor</option>
            {professores.map((professor) => (
              <option key={professor.id} value={professor.id}>
                {professor.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Valor da Nota (0.00 a 10.00)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="10"
            value={notaValor}
            onChange={(e) => setNotaValor(Number(e.target.value))}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Cadastrar Nota
        </button>
      </form>

      {/* Formulário de Frequência */}
      <form onSubmit={handleSubmitFrequencia} className="p-4 border rounded-lg">
        <h3 className="text-xl font-semibold mb-3">Lançar Frequência</h3>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Porcentagem de Presença (0 a 100)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={frequenciaPorcentagem}
            onChange={(e) => setFrequenciaPorcentagem(Number(e.target.value))}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          Atualizar Frequência
        </button>
      </form>
    </div>
  );
};

export default CadastrarNotaFrequencia;
