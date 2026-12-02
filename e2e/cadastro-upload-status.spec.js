import { expect, test } from '@playwright/test'
import { escolherPrimeiraOpcao, pdfDeTeste } from './apoio.js'

// Criterios: cadastramento de TCC, upload de PDF e interface para alterar o status.
const TITULO = `TCC E2E ${Date.now()}`

test.describe.configure({ mode: 'serial' })

test.describe('Cadastro, upload e status', () => {
  test('cadastra um TCC com upload de PDF', async ({ page }) => {
    await page.goto('/tccs')
    await page.getByTestId('botao-novo-tcc').click()
    await expect(page.getByTestId('formulario-tcc')).toBeVisible()

    await page.getByTestId('campo-titulo').fill(TITULO)
    await page.getByTestId('campo-resumo').fill('Resumo gerado pelo teste automatizado de ponta a ponta.')
    await page.getByTestId('campo-palavras').fill('teste, e2e, playwright')
    await page.getByTestId('campo-tipo').selectOption('MONOGRAFIA')
    await page.getByTestId('campo-idioma').selectOption('PT')
    await page.getByTestId('campo-semestre').selectOption('2026/1')
    await page.getByTestId('campo-status').selectOption('0')

    await escolherPrimeiraOpcao(page, 'campo-aluno')
    await escolherPrimeiraOpcao(page, 'campo-orientador')
    await escolherPrimeiraOpcao(page, 'campo-presidente')
    await escolherPrimeiraOpcao(page, 'campo-membro1')
    await escolherPrimeiraOpcao(page, 'campo-membro2')

    await page.getByTestId('campo-arquivo').setInputFiles(pdfDeTeste(TITULO))
    await page.getByTestId('botao-salvar').click()

    await expect(page).toHaveURL(/\/tccs\?salvo=\d+/)

    await page.getByTestId('campo-busca').fill(TITULO)
    await expect(page.getByTestId('linha-tcc').first()).toContainText(TITULO)
  })

  test('o PDF enviado abre pelo link da listagem', async ({ page, request }) => {
    await page.goto('/tccs')
    await page.getByTestId('campo-busca').fill(TITULO)
    const linha = page.getByTestId('linha-tcc').first()
    await expect(linha).toContainText(TITULO)

    const link = linha.getByTestId('link-arquivo')
    await expect(link).toBeVisible()

    const url = await link.getAttribute('href')
    expect(url).toContain('.pdf')

    const resposta = await request.get(url)
    expect(resposta.status()).toBe(200)
    expect(resposta.headers()['content-type']).toContain('pdf')
  })

  test('altera o status pela listagem e a mudanca persiste', async ({ page }) => {
    await page.goto('/tccs')
    await page.getByTestId('campo-busca').fill(TITULO)
    const linha = page.getByTestId('linha-tcc').first()
    await expect(linha).toContainText(TITULO)
    await expect(linha.locator('.etiqueta')).toHaveText('Em Elaboração')

    await linha.getByTestId('select-status').selectOption('2')
    await expect(page.getByTestId('aviso-ok')).toContainText('Aprovado')
    await expect(linha.locator('.etiqueta')).toHaveText('Aprovado')

    await page.reload()
    await page.getByTestId('campo-busca').fill(TITULO)
    await expect(page.getByTestId('linha-tcc').first().locator('.etiqueta')).toHaveText('Aprovado')
  })

  test('edita o TCC cadastrado', async ({ page }) => {
    await page.goto('/tccs')
    await page.getByTestId('campo-busca').fill(TITULO)
    const linha = page.getByTestId('linha-tcc').first()
    // Espera o debounce da busca terminar, senao o clique cai na linha errada.
    await expect(linha).toContainText(TITULO)
    await linha.getByRole('link', { name: 'Editar' }).click()

    await expect(page.getByTestId('campo-titulo')).toHaveValue(TITULO)
    await page.getByTestId('campo-palavras').fill('teste, e2e, editado')
    await page.getByTestId('botao-salvar').click()

    await expect(page).toHaveURL(/\/tccs\?salvo=\d+/)
  })

  test('exclui o TCC criado pelo teste', async ({ page }) => {
    await page.goto('/tccs')
    await page.getByTestId('campo-busca').fill(TITULO)
    await expect(page.getByTestId('linha-tcc').first()).toContainText(TITULO)

    page.once('dialog', (dialogo) => dialogo.accept())
    await page.getByTestId('linha-tcc').first().getByRole('button', { name: 'Excluir' }).click()

    await expect(page.getByTestId('aviso-ok')).toContainText('excluido')
  })
})
