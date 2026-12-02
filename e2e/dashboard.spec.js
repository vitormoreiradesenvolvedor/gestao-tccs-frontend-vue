import { expect, test } from '@playwright/test'

// Criterio: dashboard de estatisticas consumindo /api/tccs/estatisticas/.
test.describe('Dashboard', () => {
  test('mostra indicadores coerentes com a API', async ({ page, request }) => {
    const estatisticas = await (await request.get('/api/tccs/estatisticas/')).json()

    await page.goto('/')
    await expect(page.getByTestId('indicadores')).toBeVisible()

    const indicadores = page.getByTestId('indicadores').locator('.indicador')
    await expect(indicadores.first()).toContainText(String(estatisticas.total_geral))
    await expect(indicadores).toHaveCount(5)
  })

  test('desenha todos os graficos', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('canvas').first()).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(8)

    // Chart.js so define largura real no canvas depois de renderizar.
    const largura = await page.locator('canvas').first().evaluate((elemento) => elemento.width)
    expect(largura).toBeGreaterThan(0)
  })

  test('nao registra erro de console nem falha de rede', async ({ page }) => {
    const problemas = []
    page.on('console', (mensagem) => {
      if (mensagem.type() === 'error') problemas.push(mensagem.text())
    })
    page.on('response', (resposta) => {
      if (resposta.url().includes('/api/') && resposta.status() >= 400) {
        problemas.push(`${resposta.status()} em ${resposta.url()}`)
      }
    })

    await page.goto('/')
    await expect(page.getByTestId('indicadores')).toBeVisible()
    expect(problemas).toEqual([])
  })
})
