import { test, expect } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('lists all trips and only future ones as upcoming', async ({ page }) => {
  const upcoming = page.locator('section', { has: page.getByRole('heading', { name: 'Upcoming Trips' }) }).last()
  const all = page.locator('section', { has: page.getByRole('heading', { name: 'All Trips' }) }).last()

  await expect(upcoming.getByText('Tokyo Food Tour')).toBeVisible()
  await expect(upcoming.getByText('30 days left')).toBeVisible()
  await expect(upcoming.getByText('Old Berlin Trip')).toHaveCount(0)
  await expect(all.getByText('Tokyo Food Tour')).toBeVisible()
  await expect(all.getByText('Old Berlin Trip')).toBeVisible()
})

test('new trip form reports missing fields without saving', async ({ page, api }) => {
  await page.getByRole('button', { name: 'New Trip' }).click()
  await page.getByRole('button', { name: 'Submit' }).click()

  await expect(page.getByText('Trip name is required')).toBeVisible()
  await expect(page.getByText('Pick a trip type')).toBeVisible()
  await expect(page.getByText('Start date is required')).toBeVisible()
  await expect(page.getByText('End date is required')).toBeVisible()
  await expect(page.getByText('Choose a city from the list')).toBeVisible()
  expect(api.callsTo('CreateTrip')).toHaveLength(0)
})

test('creates a trip and shows it in the list', async ({ page, api }) => {
  await page.getByRole('button', { name: 'New Trip' }).click()
  const dialog = page.getByRole('dialog', { name: 'New Trip' })

  await dialog.getByLabel('Trip Name').fill('Lisbon Weekend')
  await dialog.getByLabel('Trip Type').click()
  await page.getByRole('option', { name: 'SOLO' }).click()
  await dialog.getByLabel('Start Date').click()
  await page.locator('[data-day="4/10/2026"]').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-day]')).toHaveCount(0)
  await dialog.getByLabel('End Date').click()
  await page.locator('[data-day="4/12/2026"]').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-day]')).toHaveCount(0)
  await dialog.getByLabel('City 1').fill('Tok')
  await page.getByRole('option', { name: 'Tokyo, Japan' }).click()
  await dialog.getByLabel('Budget').fill('900')
  await dialog.getByRole('button', { name: 'Submit' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByRole('link', { name: /Lisbon Weekend/ }).first()).toBeVisible()
  expect(api.callsTo('CreateTrip')[0].variables.input).toEqual({
    title: 'Lisbon Weekend', type: 'SOLO', startDate: '2026-04-10', endDate: '2026-04-12', budget: 900,
    destinations: [{ placeId: 'tokyo', arrivalDate: '2026-04-10', departureDate: '2026-04-12' }],
  })
})
