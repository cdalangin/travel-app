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
  await page.getByRole('button', { name: 'Dismiss error' }).click()
  await expect(page.getByText('Trip not found')).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await expect(page).toHaveURL('/trips/t1')
})

test('adds a second city with its own dates', async ({ page, api }) => {
  await page.getByRole('button', { name: 'Edit Trip' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit Trip' })

  await expect(dialog.getByRole('combobox', { name: 'City 1' })).toHaveValue('Tokyo, Japan')
  await dialog.getByRole('button', { name: 'Add city' }).click()
  await dialog.getByRole('combobox', { name: 'City 2' }).fill('Kyo')
  await page.getByRole('option', { name: 'Kyoto, Japan' }).click()
  await dialog.getByLabel('Departure for city 1').fill('2026-05-02')
  await dialog.getByLabel('Arrival for city 2').fill('2026-05-01')
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog.getByText('Kyoto: dates overlap the previous city')).toBeVisible()
  expect(api.callsTo('UpdateTrip')).toHaveLength(0)

  await dialog.getByLabel('Arrival for city 2').fill('2026-05-02')
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByText('Tokyo → Kyoto')).toBeVisible()
  expect(api.callsTo('UpdateTrip')[0].variables.input.destinations).toEqual([
    { placeId: 'tokyo', arrivalDate: '2026-05-01', departureDate: '2026-05-02' },
    { placeId: 'kyoto', arrivalDate: '2026-05-02', departureDate: '2026-05-03' },
  ])
})

test('searches for flights', async ({ page, api }) => {
  await page.getByRole('button', { name: 'Find Flights' }).click()
  const flights = page.getByRole('dialog', { name: 'Find flights' })
  await flights.getByLabel('From').fill('jfk')
  await flights.getByLabel('To').fill('hnd')
  await flights.getByRole('button', { name: 'Find flights' }).click()

  await expect(flights.getByRole('listitem')).toContainText('$1,886.00')
  expect(api.callsTo('FlightSearch')[0].variables).toEqual({
    origin: 'JFK', destination: 'HND', date: '2026-05-01', travelers: 1,
  })
})

test('searches for hotels in a destination', async ({ page, api }) => {
  await page.getByRole('button', { name: 'Find Accommodation' }).click()
  const hotels = page.getByRole('dialog', { name: 'Find accommodation' }).getByRole('region', { name: 'Hotels in Tokyo' })
  await hotels.getByRole('button', { name: 'Find hotels' }).click()

  await expect(hotels.getByRole('listitem')).toContainText('Sample Shinjuku Inn')
  expect(api.callsTo('HotelSearch')[0].variables).toEqual({ tripId: 't1', destinationId: 'd1', guests: 2 })
})
