import { test, expect, column, type Item } from './fixtures'

const item = (id: string, dayDate: string | null, cost: number | null, extra: Partial<Item> = {}): Item => ({
  __typename: 'TripItem', id, title: `Item ${id}`, category: 'ACTIVITY', position: 0, dayDate, cost,
  startTime: null, endTime: null, endDate: null, description: null, sourceKey: null, ...extra,
})

const flight = item('f1', '2026-05-01', 900, {
  category: 'TRANSPORT', startTime: '21:00', endTime: '06:00', endDate: '2026-05-02',
})

const total = (page: Parameters<typeof column>[0], heading: string) =>
  column(page, heading).getByTestId('column-total')

test.beforeEach(async ({ page }) => {
  await page.goto('/trips/t1')
  await expect(page.getByRole('heading', { name: 'Tokyo Food Tour' })).toBeVisible()
})

test('shows no total on empty columns or columns without costs', async ({ page }) => {
  for (const heading of ['Unscheduled', '2026-05-01', '2026-05-02', '2026-05-03'])
    await expect(total(page, heading)).toHaveCount(0)
})

test('totals the costs of each column, including Unscheduled', async ({ page, api }) => {
  api.trips[0].items = [
    item('a', '2026-05-01', 20.1),
    item('b', '2026-05-01', 0.2),
    item('c', '2026-05-01', null),
    item('d', null, 85),
  ]
  await page.reload()

  await expect(total(page, '2026-05-01')).toHaveText('$20.30')
  await expect(total(page, 'Unscheduled')).toHaveText('$85.00')
  await expect(total(page, '2026-05-02')).toHaveCount(0)
})

test('counts a multi-day item only on its first day', async ({ page, api }) => {
  api.trips[0].items = [flight]
  await page.reload()

  await expect(total(page, '2026-05-01')).toHaveText('$900.00')
  await expect(column(page, '2026-05-02')).toContainText('until 06:00')
  await expect(total(page, '2026-05-02')).toHaveCount(0)
})

test('column totals add up to the amount spent', async ({ page, api }) => {
  api.trips[0].items = [
    item('a', '2026-04-30', 120, { category: 'TRANSPORT' }),
    flight,
    item('b', '2026-05-02', 45.55),
    item('c', '2026-05-03', 10.45),
    item('d', null, 24),
  ]
  await page.reload()

  const totals = page.getByTestId('column-total')
  await expect(totals).toHaveCount(5)
  const sum = (await totals.allTextContents())
    .reduce((cents, text) => cents + Math.round(Number(text.replace(/[$,]/g, '')) * 100), 0)

  expect(sum).toBe(110000)
  await expect(page.getByText('Spent $1,100.00 of $3,200.00')).toBeVisible()
})
