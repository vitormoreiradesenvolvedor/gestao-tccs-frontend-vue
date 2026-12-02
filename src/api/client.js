// Unico ponto do projeto que fala HTTP com o backend Django REST Framework.
// Nenhum componente usa fetch direto, todos passam por aqui.

const BASE = import.meta.env.VITE_API_BASE || '/api'

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, options)

  if (!response.ok) {
    let detalhe = `HTTP ${response.status}`
    try {
      const corpo = await response.json()
      detalhe = typeof corpo === 'string' ? corpo : JSON.stringify(corpo)
    } catch {
      // resposta sem JSON, mantem o detalhe padrao
    }
    throw new Error(detalhe)
  }

  if (response.status === 204) return null
  return response.json()
}

function querystring(params = {}) {
  const limpos = Object.entries(params).filter(([, valor]) => valor !== '' && valor != null)
  if (!limpos.length) return ''
  return `?${new URLSearchParams(limpos).toString()}`
}

// Fabrica de recurso REST. O DefaultRouter do DRF expoe sempre as mesmas rotas,
// entao cada entidade reaproveita este mesmo conjunto de metodos.
function recurso(nome) {
  return {
    listar: (params) => request(`/${nome}/${querystring(params)}`),
    buscarPorId: (id) => request(`/${nome}/${id}/`),
    criar: (dados) =>
      request(`/${nome}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      }),
    atualizarParcial: (id, dados) =>
      request(`/${nome}/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      }),
    remover: (id) => request(`/${nome}/${id}/`, { method: 'DELETE' })
  }
}

export const unidadesAcademicas = recurso('unidades-academicas')
export const departamentos = recurso('departamentos')
export const cursos = recurso('cursos')
export const alunos = recurso('alunos')
export const professores = recurso('professores')

export const tccs = {
  ...recurso('tccs'),

  // Upload de PDF exige multipart/form-data, por isso nao reaproveita o criar() JSON.
  // O Content-Type nao e definido na mao: o navegador precisa gerar o boundary.
  criarComArquivo: (formData) => request('/tccs/', { method: 'POST', body: formData }),
  atualizarComArquivo: (id, formData) =>
    request(`/tccs/${id}/`, { method: 'PATCH', body: formData }),

  alterarStatus: (id, status) =>
    request(`/tccs/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }),

  estatisticas: () => request('/tccs/estatisticas/')
}
