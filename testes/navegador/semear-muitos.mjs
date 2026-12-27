// Põe 30 alunos variados (nomes longos, kids, faixas, pagamentos) no simulador.
import { gravar } from './lib.mjs';
const A = 'academies/tonicao-sul-ilha';
const nomes = ['Maximiliano Albuquerque de Souza Bittencourt', 'Ana', 'João Pedro Oliveira', 'Maria Eduarda dos Santos Ferreira Lima', 'Lucas', 'Gabriela Cristina Nascimento', 'Pedro Henrique Gonçalves', 'Isabela Rodrigues', 'Rafael Antônio Pereira da Silva Junior', 'Beatriz Costa', 'Thiago Almeida', 'Larissa Martins Carvalho', 'Felipe Rocha', 'Camila Ribeiro de Araújo', 'Bruno Barbosa', 'Juliana Teixeira', 'Gustavo Moreira Campos', 'Fernanda Dias', 'Rodrigo Cardoso', 'Letícia Mendes Vieira', 'Enzo Gabriel', 'Valentina Freitas', 'Davi Lucca Nogueira', 'Helena Castro', 'Arthur Miguel Pinto', 'Sophia Correia', 'Heitor Duarte', 'Alice Monteiro', 'Bernardo Cunha', 'Laura Lopes'];
const adulto = ['Branca', 'Azul', 'Roxa', 'Marrom', 'Preta'], kids = ['Branca', 'Cinza', 'Amarela', 'Laranja', 'Verde'];
let i = 0;
for (const nome of nomes) {
  const k = i % 4 === 0, id = 'm' + i;
  const st = { id, name: nome, nickname: nome.split(' ')[0], phone: '4899' + String(1000000 + i), belt: (k ? kids : adulto)[i % 5], stripes: i % 5, graduationTrack: k ? 'kids' : 'adulto', active: true, payment: ['liberado', 'pendente', 'verificar', 'liberado'][i % 4], birth: k ? '2016-0' + (1 + i % 9) + '-10' : '199' + (i % 10) + '-12-2' + (i % 8), classesInBelt: (i * 7) % 130, targetClasses: 120, points: (i * 37) % 500, streak: i % 9 };
  await gravar(`${A}/students/${id}`, { ...st, _srv: new Date(), _by: 'seed' });
  await gravar(`${A}/studentsPublic/${id}`, { id, json: JSON.stringify(st), _srv: new Date(), _by: 'seed' });
  i++;
}
console.log('alunos semeados', i);
