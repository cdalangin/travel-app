import { test, expect, column, itemIn, dragItem } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/trips/t1')
  await expect(page.getByRole('heading', { name: 'Tokyo Food Tour' })).toBeVisible()
})

test('shows a column per day, sorted by start time with untimed items last', async ({ page }) => {
  for (const heading of ['Unscheduled', '2026-05-01', '2026-05-02', '2026-05-03'])
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()

  await expect(column(page, '2026-05-01').getByRole('listitem')).toContainText(
    ['Sushi breakfast', 'Ramen dinner', 'Untimed walk'])
  await expect(itemIn(page, 'Unscheduled', 'Museum idea')).toBeVisible()
  await expect(column(page, '2026-05-02')).toContainText('No items yet')
})

test('adds an item to the chosen day', async ({ page, api }) => {
  await column(page, '2026-05-02').getByRole('button', { name: 'Add New' }).click()
  const dialog = page.getByRole('dialog')

  await dialog.getByLabel('Trip Item Name').fill('Temple visit')
  await dialog.getByLabel('Category').click()
  await page.getByRole('option', { name: 'ACTIVITY' }).click()
  await dialog.getByRole('button', { name: 'Submit' }).click()

  await expect(dialog).toBeHidden()
  await expect(itemIn(page, '2026-05-02', 'Temple visit')).toBeVisible()
  expect(api.callsTo('CreateTripItem')[0].variables.input).toMatchObject({ tripId: 't1', dayDate: '2026-05-02' })
})

test('new item form requires a name and category', async ({ page, api }) => {
  await column(page, 'Unscheduled').getByRole('button', { name: 'Add New' }).click()
  await page.getByRole('button', { name: 'Submit' }).click()

  await expect(page.getByText('Trip item name is required')).toBeVisible()
  await expect(page.getByText('Pick a category')).toBeVisible()
  expect(api.callsTo('CreateTripItem')).toHaveLength(0)
})

test('edits an item and moves it to unscheduled', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit Ramen dinner' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit Trip Item' })

  await expect(dialog.getByLabel('Trip Item Name')).toHaveValue('Ramen dinner')
  await dialog.getByLabel('Trip Item Name').fill('Late ramen')
  await dialog.getByLabel('Unscheduled').check()
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog).toBeHidden()
  await expect(itemIn(page, 'Unscheduled', 'Late ramen')).toBeVisible()
})

test('removes a deleted item before the server replies', async ({ page, api }) => {
  const release = api.hold('DeleteTripItem')

  await page.getByRole('button', { name: 'Delete Ramen dinner' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()

  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByText('Ramen dinner')).toHaveCount(0)
  release()
  await expect(page.getByText('Ramen dinner')).toHaveCount(0)
})

test('brings an item back when deleting it fails', async ({ page, api }) => {
  const release = api.hold('DeleteTripItem')
  api.failNext('DeleteTripItem', 'server down')

  await page.getByRole('button', { name: 'Delete Ramen dinner' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('Ramen dinner')).toHaveCount(0)
  release()

  await expect(itemIn(page, '2026-05-01', 'Ramen dinner')).toBeVisible()
  await expect(page.getByText("Couldn't delete Ramen dinner: server down")).toBeVisible()
})

test('drags an item to another day before the server replies', async ({ page, api }) => {
  const release = api.hold('UpdateTripItem')

  await dragItem(page, 'Ramen dinner', '2026-05-02')

  await expect(itemIn(page, '2026-05-02', 'Ramen dinner')).toBeVisible()
  release()
  await expect(itemIn(page, '2026-05-02', 'Ramen dinner')).toBeVisible()
  expect(api.callsTo('UpdateTripItem')[0].variables.input).toMatchObject({ dayDate: '2026-05-02', startTime: '19:00' })
})

test('drags an item to unscheduled', async ({ page, api }) => {
  await dragItem(page, 'Sushi breakfast', 'Unscheduled')

  await expect(itemIn(page, 'Unscheduled', 'Sushi breakfast')).toBeVisible()
  expect(api.callsTo('UpdateTripItem')[0].variables.input.dayDate).toBeNull()
})

test('does not save when an item is dropped on its own day', async ({ page, api }) => {
  await dragItem(page, 'Ramen dinner', '2026-05-01')

  await expect(itemIn(page, '2026-05-01', 'Ramen dinner')).toBeVisible()
  expect(api.callsTo('UpdateTripItem')).toHaveLength(0)
})

test('returns a dragged item when saving fails', async ({ page, api }) => {
  api.failNext('UpdateTripItem', 'server down')

  await dragItem(page, 'Ramen dinner', '2026-05-02')

  await expect(page.getByText('server down')).toBeVisible()
  await expect(itemIn(page, '2026-05-01', 'Ramen dinner')).toBeVisible()
})
