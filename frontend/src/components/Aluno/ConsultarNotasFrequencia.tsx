import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Aluno, Nota, Frequencia } from '../../types';

interface ConsultarNotasFrequenciaProps {
  alunoId?: number; // Opcional para o professor, obrigatório para o aluno
}

const ConsultarNotasFrequencia: React.FC<ConsultarNotasFrequenciaProps> = ({ alunoId: alunoIdProp }) => {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [alunoId, setAlunoId] = useState<number | ''>(alunoIdProp || '');
  const [notas, setNotas] = useState<Nota[]>([]);
  const [frequencias, setFrequencias] = useState<Frequencia[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    if (alunoIdProp) {
      handleConsulta(alunoIdProp);
    } else {
      // Se não for passado, carrega a lista de alunos (para o professor)
      const fetchAlunos = async () => {
        try {
          const alunosData = await apiService.getAllAlunos();
          setAlunos(alunosData);
        } catch (error) {
          console.error('Erro ao buscar alunos:', error);
          setMessage('Erro ao carregar a lista de alunos.');
        }
      };
      fetchAlunos();
    }
  }, [alunoIdProp]);

  const handleConsulta = async (id: number) => {
    setLoading(true);
    setMessage('');
    setNotas([]);
    setFrequencias([]);
    try {
      const [notasData, frequenciasData] = await Promise.all([
        apiService.getNotasByAluno(id),
        apiService.getFrequenciasByAluno(id),
      ]);
      setNotas(notasData);
      setFrequencias(frequenciasData);
      if (notasData.length === 0 && frequenciasData.length === 0) {
        setMessage('Nenhuma nota ou frequência encontrada para este aluno.');
      }
    } catch (error) {
      console.error('Erro ao consultar dados:', error);
      setMessage('Erro ao consultar notas e frequências.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAluno = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    setAlunoId(id);
    if (id) {
      handleConsulta(id);
    } else {
      setNotas([]);
      setFrequencias([]);
      setMessage('');
    }
  };

  return (
    <div className="p-4">
      <h2 className="section-title">Consulta de Notas e Frequência</h2>

      {!alunoIdProp && (
        <div className="card">
          <label className="block text-sm font-medium text-gray-700">Selecione o Aluno</label>
          <select
            value={alunoId}
            onChange={handleSelectAluno}
            className="input"
          >
            <option value="">Selecione o Aluno</option>
            {alunos.map((aluno) => (
              <option key={aluno.id} value={aluno.id}>
                {aluno.nome}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading && <p className="text-center text-indigo-600">Carregando dados...</p>}
      {message && <p className="text-center text-red-600">{message}</p>}

      {alunoId && !loading && (
        <>
          {/* Tabela de Notas */}
          <div className="card">
            <h3 className="section-title">Notas Lançadas</h3>
            {notas.length > 0 ? (
              <div>
                <table className="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matéria</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Professor</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nota</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                    </tr>
                  </thead>
                <tbody>
                  {notas.map((nota) => (
                    <tr key={nota.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{nota.Materia?.nome || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{nota.Professor?.nome || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold">{Number(nota.valor).toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{new Date(nota.data_lancamento).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            ) : (
              <p className="text-gray-500">Nenhuma nota encontrada.</p>
            )}
          </div>

          {/* Tabela de Frequências */}
          <div className="card">
            <h3 className="section-title">Frequência por Matéria</h3>
            {frequencias.length > 0 ? (
              <div>
                <table className="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matéria</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Porcentagem</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Atualização</th>
                    </tr>
                  </thead>
                <tbody>
                  {frequencias.map((freq) => (
                    <tr key={freq.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{freq.Materia?.nome || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-green-600">{Number(freq.porcentagem).toFixed(2)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap">{new Date(freq.data_atualizacao).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            ) : (
              <p className="text-gray-500">Nenhuma frequência encontrada.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ConsultarNotasFrequencia;
