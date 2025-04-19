import axios from 'axios';

export async function calcularEAtualizarInscritos(alunos, ucs) {
  try {
    for (let uc of ucs) {
      for (let turno of uc.turnos) {
        const alunosInscritos = contarAlunosNoTurno(alunos, uc.id, turno.nome);
        turno.alunosInscritos = alunosInscritos;
      }

      await axios.put(`http://localhost:3001/ucs/${uc.id}`, uc);
    }
    
  } catch (error) {
    console.error('Erro ao atualizar número de inscritos: ', error);
  }
}

function contarAlunosNoTurno(alunos, ucId, turnoNome) {

  const alunosInscritos = alunos.filter(aluno => {
    const inscricao = aluno.inscricoes.find(insc => 
      String(insc.ucId) === String(ucId)
    );
    
    return inscricao && (inscricao.teorico === turnoNome || inscricao.pratico === turnoNome);
  });

  return alunosInscritos.length;
}