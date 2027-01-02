import { test as base, expect, type Page, type Route } from '@playwright/test'

export interface Item {
  __typename: 'TripItem'
  id: string
  title: string
  category: string
  startTime: string | null
  description: string | null
  dayDate: string | null
  position: number
  endTime: string | null
  endDate: string | null
  cost: number | null
  sourceKey: string | null
}

export interface Destination {
  __typename: 'Destination'
  id: string
  placeId: string
  city: string
  country: string
  arrivalDate: string
  departureDate: string
}

const cities = [
  { __typename: 'City', placeId: 'tokyo', city: 'Tokyo', country: 'Japan' },
  { __typename: 'City', placeId: 'kyoto', city: 'Kyoto', country: 'Japan' },
  { __typename: 'City', placeId: 'berlin', city: 'Berlin', country: 'Germany' },
]

const destination = (id: string, placeId: string, arrivalDate: string, departureDate: string): Destination => {
  const { city, country } = cities.find((c) => c.placeId === placeId)!
  return { __typename: 'Destination', id, placeId, city, country, arrivalDate, departureDate }
}

export interface Trip {
  __typename: 'Trip'
  id: string
  title: string
  type: string
  startDate: string
  endDate: string
  budget: number | null
  items: Item[]
  destinations: Destination[]
}

const item = (id: string, title: string, dayDate: string | null, startTime: string | null, position = 0): Item => ({
  __typename: 'TripItem', id, title, category: 'ACTIVITY', startTime, description: null, dayDate, position,
  endTime: null, endDate: null, cost: null, sourceKey: null,
})

const seedTrips = (): Trip[] => [
  {
    __typename: 'Trip', id: 't1', title: 'Tokyo Food Tour', type: 'FRIENDS',
    startDate: '2026-05-01', endDate: '2026-05-03', budget: 3200,
    destinations: [destination('d1', 'tokyo', '2026-05-01', '2026-05-03')],
    items: [
      item('i1', 'Untimed walk', '2026-05-01', null),
      item('i2', 'Ramen dinner', '2026-05-01', '19:00', 1),
      item('i3', 'Sushi breakfast', '2026-05-01', '08:00', 2),
      item('i4', 'Museum idea', null, null),
    ],
  },
  {
    __typename: 'Trip', id: 't2', title: 'Old Berlin Trip', type: 'WORK',
    startDate: '2026-01-10', endDate: '2026-01-12', budget: null, items: [],
    destinations: [destination('d2', 'berlin', '2026-01-10', '2026-01-12')],
  },
]

interface Input {
  tripId: string
  title: string
  type: string
  category: string
  startDate: string
  endDate: string
  budget: number | null
  startTime: string | null
  description: string | null
  dayDate: string | null
  endTime: string | null
  cost: number | null
  sourceKey: string | null
  destinations: { placeId: string; arrivalDate: string; departureDate: string }[]
  query: string
}

type Variables = { id: string; input: Input; query: string }

export class FakeApi {
  trips = seedTrips()
  calls: { operation: string; variables: Variables }[] = []
  private failures = new Map<string, string>()
  private holds = new Map<string, Promise<void>>()
  private nextId = 100

  failNext(operation: string, message: string) {
    this.failures.set(operation, message)
  }

  hold(operation: string) {
    let release = () => {}
    this.holds.set(operation, new Promise<void>((resolve) => { release = resolve }))
    return release
  }

  callsTo(operation: string) {
    return this.calls.filter((call) => call.operation === operation)
  }

  handle = async (route: Route) => {
    const { operationName, variables } = route.request().postDataJSON()
    this.calls.push({ operation: operationName, variables })

    await this.holds.get(operationName)

    const message = this.failures.get(operationName)
    if (message) {
      this.failures.delete(operationName)
      return route.fulfill({ json: { errors: [{ message }] } })
    }
    return route.fulfill({ json: { data: this.resolve(operationName, variables) } })
  }

  private toDestinations(inputs: Input['destinations']) {
    return inputs.map((i) => destination(`d${this.nextId++}`, i.placeId, i.arrivalDate, i.departureDate))
  }

  private resolve(operation: string, { id, input, query }: Variables) {
    const trip = (tripId: string) => this.trips.find((t) => t.id === tripId) ?? null
    const owner = (itemId: string) => this.trips.find((t) => t.items.some((i) => i.id === itemId))!

    switch (operation) {
      case 'CitySearch':
        return { citySearch: cities.filter((c) => c.city.toLowerCase().startsWith(query.toLowerCase())) }
      case 'FlightSearch':
        return { flightSearch: [{
          __typename: 'FlightOffer', airline: 'Test Air', flightNumber: 'TA101', origin: 'JFK', destination: 'HND',
          durationMinutes: 840,
          departure: '2026-05-01T07:15:00', arrival: '2026-05-02T11:15:00', stops: 0, totalPrice: 1886, currency: 'USD',
        }] }
      case 'HotelSearch':
        return { hotelSearch: [{
          __typename: 'HotelOffer', name: 'Sample Shinjuku Inn', stars: 3, rating: 8.1, rooms: 1,
          totalPrice: 280, currency: 'USD', checkInTime: '15:00',
        }] }
      case 'MyTrips':
        return { myTrips: this.trips }
      case 'Trip':
        return { trip: trip(id) }
      case 'CreateTrip': {
        const created: Trip = {
          ...input, __typename: 'Trip', id: `t${this.nextId++}`, items: [],
          destinations: this.toDestinations(input.destinations),
        }
        this.trips.push(created)
        return { createTrip: created }
      }
      case 'UpdateTrip':
        return { updateTrip: Object.assign(trip(id)!, input, { destinations: this.toDestinations(input.destinations) }) }
      case 'DeleteTrip':
        this.trips = this.trips.filter((t) => t.id !== id)
        return { deleteTrip: id }
      case 'CreateTripItem': {
        const { tripId, ...details } = input
        const created: Item = { __typename: 'TripItem', id: `i${this.nextId++}`, position: 99, ...details, sourceKey: details.sourceKey ?? null }
        trip(tripId)!.items.push(created)
        return { createTripItem: created }
      }
      case 'UpdateTripItem':
        return { updateTripItem: Object.assign(owner(id).items.find((i) => i.id === id)!, input) }
      case 'DeleteTripItem': {
        const found = owner(id)
        found.items = found.items.filter((i) => i.id !== id)
        return { deleteTripItem: id }
      }
      default:
        throw new Error(`Unhandled operation ${operation}`)
    }
  }
}

const signIn = (page: Page) =>
  page.addInitScript(() => {
    const encode = (value: object) =>
      btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
    const claims = { sub: 'test-user', username: 'test-user', 'cognito:username': 'test-user', iat: 1700000000, exp: 4102444800 }
    const token = `${encode({ alg: 'RS256' })}.${encode(claims)}.signature`
    const prefix = 'CognitoIdentityServiceProvider.testclient'

    localStorage.setItem(`${prefix}.LastAuthUser`, 'test-user')
    localStorage.setItem(`${prefix}.test-user.accessToken`, token)
    localStorage.setItem(`${prefix}.test-user.idToken`, token)
    localStorage.setItem(`${prefix}.test-user.refreshToken`, 'refresh')
    localStorage.setItem(`${prefix}.test-user.clockDrift`, '0')
  })

export const test = base.extend<{ api: FakeApi }>({
  api: [async ({ page }, use) => {
    const api = new FakeApi()
    await signIn(page)
    await page.clock.setFixedTime(new Date('2026-04-01T12:00:00'))
    await page.route(/amazonaws\.com/, (route) => route.abort())
    await page.route('**/graphql', api.handle)
    await use(api)
  }, { auto: true }],
})

export const column = (page: Page, heading: string) =>
  page.locator('section', { has: page.getByRole('heading', { name: heading, exact: true }) }).last()

export const itemIn = (page: Page, heading: string, title: string) =>
  column(page, heading).getByRole('listitem').filter({ hasText: title })

export async function dragItem(page: Page, title: string, toHeading: string) {
  const from = (await page.getByRole('button', { name: `Move ${title}` }).boundingBox())!
  const to = (await column(page, toHeading).boundingBox())!

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + 40, { steps: 15 })
  await page.mouse.up()
}

export { expect }
