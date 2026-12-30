import { test, expect } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/trips/t1')
})

test('edits the trip', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit Trip' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit Trip' })

  await expect(dialog.getByLabel('Trip Name')).toHaveValue('Tokyo Food Tour')
  await dialog.getByLabel('Trip Name').fill('Tokyo Again')
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Tokyo Again' })).toBeVisible()
})

test('deletes the trip and returns home', async ({ page }) => {
  await page.getByRole('button', { name: 'Delete Trip' }).click()
  const dialog = page.getByRole('dialog')

  await expect(dialog).toContainText('its 4 itinerary items')
  await dialog.getByRole('button', { name: 'Delete' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'All Trips' })).toBeVisible()
  await expect(page.getByText('Tokyo Food Tour')).toHaveCount(0)
})

test('keeps the delete dialog open when deleting the trip fails', async ({ page, api }) => {
  api.failNext('DeleteTrip', 'Trip not found')

  await page.getByRole('button', { name: 'Delete Trip' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Delete' }).click()

  await expect(dialog.getByText('Trip not found')).toBeVisible()
  await expect(page).toHaveURL('/trips/t1')
})
