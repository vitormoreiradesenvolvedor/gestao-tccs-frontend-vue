// Funcoes de apoio dos testes E2E.

// PDF minimo valido, montado em memoria para nao precisar versionar um binario.
export function pdfDeTeste(texto = 'TCC de teste') {
  const conteudo = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 120]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 70>>stream
BT /F1 14 Tf 20 60 Td (${texto}) Tj ET
endstream
endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`
  return { name: 'tcc-teste.pdf', mimeType: 'application/pdf', buffer: Buffer.from(conteudo, 'latin1') }
}

// Garante que o Django esta no ar antes de comecar, com mensagem clara se nao estiver.
export async function exigirBackendNoAr(request) {
  const resposta = await request.get('/api/tccs/estatisticas/')
  if (!resposta.ok()) {
    throw new Error(
      'Backend Django indisponivel em http://127.0.0.1:8000. Suba o projeto projeto-gestao-tccs antes de rodar os testes.'
    )
  }
  return resposta.json()
}

// Seleciona a primeira opcao real (ignora o placeholder de valor vazio) de um select.
export async function escolherPrimeiraOpcao(pagina, testid) {
  const select = pagina.getByTestId(testid)
  const valor = await select.locator('option[value]:not([value=""])').first().getAttribute('value')
  await select.selectOption(valor)
  return valor
}
