import { test, expect, column, itemIn } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/trips/t1')
})

test('adds a flight to its departure day and keeps it marked as added', async ({ page, api }) => {
  await page.getByRole('button', { name: 'Find Flights', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Find flights' })
  await dialog.getByLabel('From').fill('JFK')
  await dialog.getByLabel('To').fill('HND')
  await dialog.getByRole('button', { name: 'Find flights' }).click()
  await dialog.getByRole('button', { name: 'Add TA101 to trip' }).click()

  await expect(dialog.getByRole('button', { name: 'TA101 added' })).toBeDisabled()
  expect(api.callsTo('CreateTripItem')[0].variables.input).toMatchObject({
    category: 'TRANSPORT', dayDate: '2026-05-01', startTime: '07:15', endTime: '11:15',
    endDate: '2026-05-02', cost: 1886,
  })

  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(itemIn(page, '2026-05-01', 'TA101')).toContainText('07:15 – 11:15 (+1 day) · $1,886.00')
  await expect(itemIn(page, '2026-05-02', 'TA101')).toContainText('until 11:15')
  await expect(page.getByText('Spent $1,886.00 of $3,200.00 · $1,314.00 left')).toBeVisible()

  await page.getByRole('button', { name: 'Find Flights', exact: true }).click()
  await expect(dialog.getByLabel('From')).toHaveValue('JFK')
  await expect(dialog.getByRole('button', { name: 'TA101 added' })).toBeVisible()
  expect(api.callsTo('FlightSearch')).toHaveLength(1)
})

test('adds accommodation to the check-in day at the check-in time', async ({ page, api }) => {
  await page.getByRole('button', { name: 'Find Accommodation' }).click()
  const dialog = page.getByRole('dialog', { name: 'Find accommodation' })
  await dialog.getByRole('button', { name: 'Find hotels' }).click()
  await dialog.getByRole('button', { name: 'Add Sample Shinjuku Inn to trip' }).click()

  await expect(dialog.getByRole('button', { name: 'Sample Shinjuku Inn added' })).toBeDisabled()
  expect(api.callsTo('CreateTripItem')[0].variables.input).toMatchObject({
    category: 'LODGING', dayDate: '2026-05-01', startTime: '15:00', cost: 280,
  })
})

test('saves an end time and cost and warns when over budget', async ({ page, api }) => {
  await column(page, '2026-05-02').getByRole('button', { name: 'Add New' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Trip Item Name').fill('Private tour')
  await dialog.getByLabel('Category').click()
  await page.getByRole('option', { name: 'ACTIVITY' }).click()
  await dialog.getByLabel('Start time').fill('10:00')
  await dialog.getByLabel('End time').fill('09:00')
  await dialog.getByLabel('Cost (USD)').fill('4000')
  await dialog.getByRole('button', { name: 'Submit' }).click()
  await expect(dialog.getByText('End time must be after the start time')).toBeVisible()

  await dialog.getByLabel('End time').fill('12:30')
  await dialog.getByRole('button', { name: 'Submit' }).click()

  await expect(itemIn(page, '2026-05-02', 'Private tour')).toContainText('10:00 – 12:30 · $4,000.00')
  await expect(page.getByText('Spent $4,000.00 of $3,200.00 · $800.00 over budget')).toBeVisible()
  expect(api.callsTo('CreateTripItem')[0].variables.input).toMatchObject({ endTime: '12:30', cost: 4000 })
})

test('has no Add New button on a travel day outside the trip', async ({ page, api }) => {
  api.trips[0].items.push({
    __typename: 'TripItem', id: 'i9', title: 'Early flight', category: 'TRANSPORT', position: 0,
    dayDate: '2026-04-30', startTime: '07:00', endTime: null, endDate: null, cost: null,
    description: null, sourceKey: null,
  })
  await page.reload()

  await expect(itemIn(page, '2026-04-30', 'Early flight')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Move Early flight' })).toHaveCount(0)
  await expect(column(page, '2026-04-30').getByRole('button', { name: 'Add New' })).toHaveCount(0)
  await expect(column(page, '2026-05-01').getByRole('button', { name: 'Add New' })).toBeVisible()
})

test('shows a search error again after it is closed and the search is retried', async ({ page, api }) => {
  api.failNext('FlightSearch', 'search is down')
  await page.getByRole('button', { name: 'Find Flights', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Find flights' })
  await dialog.getByLabel('From').fill('JFK')
  await dialog.getByLabel('To').fill('HND')
  await dialog.getByRole('button', { name: 'Find flights' }).click()

  await expect(dialog.getByRole('alert')).toContainText('search is down')
  await dialog.getByRole('button', { name: 'Dismiss error' }).click()
  await expect(dialog.getByRole('alert')).toHaveCount(0)

  api.failNext('FlightSearch', 'search is down')
  await dialog.getByRole('button', { name: 'Find flights' }).click()
  await expect(dialog.getByRole('alert')).toContainText('search is down')
})

test('saves the trip when a flight is just before it, but not when other items would be', async ({ page, api }) => {
  api.trips[0].items.push({
    __typename: 'TripItem', id: 'i9', title: 'Early flight', category: 'TRANSPORT', position: 0,
    dayDate: '2026-04-30', startTime: '07:00', endTime: null, endDate: null, cost: null,
    description: null, sourceKey: null,
  })
  await page.reload()

  await page.getByRole('button', { name: 'Edit Trip' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit Trip' })
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()
  expect(api.callsTo('UpdateTrip')).toHaveLength(1)

  api.trips[0].items.find((item) => item.id === 'i9')!.category = 'ACTIVITY'
  await page.reload()
  await page.getByRole('button', { name: 'Edit Trip' }).click()
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog.getByText('1 itinerary item falls outside these dates')).toBeVisible()
})
