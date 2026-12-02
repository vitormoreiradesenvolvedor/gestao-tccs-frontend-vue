// Listas fixas que espelham os choices declarados no model TCC do backend.
// Ficam centralizadas aqui para que formulario, filtros e tabela usem os mesmos rotulos.

export const STATUS = [
  { valor: '0', rotulo: 'Em Elaboração' },
  { valor: '1', rotulo: 'Enviado' },
  { valor: '2', rotulo: 'Aprovado' },
  { valor: '3', rotulo: 'Reprovado' }
]

export const TIPOS = [
  { valor: 'MONOGRAFIA', rotulo: 'Monografia' },
  { valor: 'RELATORIO_ESTAGIO', rotulo: 'Relatório de Estágio' },
  { valor: 'RELATORIO_TECNICO', rotulo: 'Relatório Técnico' },
  { valor: 'ARTIGO', rotulo: 'Artigo' }
]

export const IDIOMAS = [
  { valor: 'PT', rotulo: 'Português' },
  { valor: 'EN', rotulo: 'Inglês' }
]

export const SEMESTRES = [
  '2020/1', '2020/2',
  '2021/1', '2021/2',
  '2022/1', '2022/2',
  '2023/1', '2023/2',
  '2024/1', '2024/2',
  '2025/1', '2025/2',
  '2026/1'
]

export function rotuloStatus(valor) {
  return STATUS.find((item) => item.valor === String(valor))?.rotulo || '-'
}
