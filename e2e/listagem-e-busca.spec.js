import { expect, test } from '@playwright/test'
import { exigirBackendNoAr } from './apoio.js'

// Criterio: listagem e busca de entidades.
test.describe('Listagem e busca', () => {
  test('backend responde antes de tudo', async ({ request }) => {
    const estatisticas = await exigirBackendNoAr(request)
    expect(estatisticas.total_geral).toBeGreaterThan(0)
  })

  test('lista de TCCs carrega e a busca no backend filtra', async ({ page }) => {
    await page.goto('/tccs')
    await expect(page.getByTestId('tabela-tccs')).toBeVisible()

    const totalInicial = await page.getByTestId('linha-tcc').count()
    expect(totalInicial).toBeGreaterThan(0)

    const primeiroTitulo = await page.getByTestId('linha-tcc').first().locator('td').nth(1).innerText()
    const termo = primeiroTitulo.split(' ').slice(0, 2).join(' ')

    await page.getByTestId('campo-busca').fill(termo)
    await expect
      .poll(async () => page.getByTestId('linha-tcc').count(), { timeout: 10_000 })
      .toBeLessThanOrEqual(totalInicial)

    await expect(page.getByTestId('linha-tcc').first()).toContainText(termo)
  })

  test('filtro local de status reduz a lista de TCCs', async ({ page }) => {
    await page.goto('/tccs')
    await expect(page.getByTestId('linha-tcc').first()).toBeVisible()
    const totalInicial = await page.getByTestId('linha-tcc').count()

    await page.getByTestId('filtro-status').selectOption('2')
    const totalAprovados = await page.getByTestId('linha-tcc').count()
    expect(totalAprovados).toBeLessThanOrEqual(totalInicial)

    for (const linha of await page.getByTestId('linha-tcc').all()) {
      await expect(linha).toContainText('Aprovado')
    }
  })

  test('busca de alunos usa o filtro do backend', async ({ page }) => {
    await page.goto('/alunos')
    await expect(page.getByTestId('linha').first()).toBeVisible()

    const nome = await page.getByTestId('linha').first().locator('td').nth(1).innerText()
    const termo = nome.split(' ')[0]

    await page.getByTestId('campo-busca').fill(termo)
    await expect.poll(async () => page.getByTestId('linha').count(), { timeout: 10_000 }).toBeGreaterThan(0)
    await expect(page.getByTestId('linha').first()).toContainText(termo)
  })

  test('busca de professores funciona', async ({ page }) => {
    await page.goto('/professores')
    await expect(page.getByTestId('linha').first()).toBeVisible()

    const nome = await page.getByTestId('linha').first().locator('td').nth(1).innerText()
    await page.getByTestId('campo-busca').fill(nome.split(' ')[0])
    await expect.poll(async () => page.getByTestId('linha').count(), { timeout: 10_000 }).toBeGreaterThan(0)
  })

  test('cursos, departamentos e unidades academicas listam e filtram localmente', async ({ page }) => {
    for (const rota of ['/cursos', '/departamentos', '/unidades-academicas']) {
      await page.goto(rota)
      await expect(page.getByTestId('linha').first()).toBeVisible()
      expect(await page.getByTestId('linha').count()).toBeGreaterThan(0)

      await page.getByTestId('campo-busca').fill('zzzzzzzz')
      await expect(page.getByTestId('lista-vazia')).toBeVisible()
    }
  })

  test('menu lateral navega entre todas as telas', async ({ page }) => {
    await page.goto('/')
    for (const [item, titulo] of [
      ['menu-tccs', 'TCCs'],
      ['menu-alunos', 'Alunos'],
      ['menu-professores', 'Professores'],
      ['menu-cursos', 'Cursos'],
      ['menu-departamentos', 'Departamentos'],
      ['menu-unidades', 'Unidades Acadêmicas'],
      ['menu-dashboard', 'Dashboard']
    ]) {
      await page.getByTestId(item).click()
      await expect(page.locator('h1')).toHaveText(titulo)
    }
  })
})
