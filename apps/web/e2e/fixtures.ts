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
}

const item = (id: string, title: string, dayDate: string | null, startTime: string | null, position = 0): Item => ({
  __typename: 'TripItem', id, title, category: 'ACTIVITY', startTime, description: null, dayDate, position,
})

const seedTrips = (): Trip[] => [
  {
    __typename: 'Trip', id: 't1', title: 'Tokyo Food Tour', type: 'FRIENDS',
    startDate: '2026-05-01', endDate: '2026-05-03', budget: 3200,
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
}

type Variables = { id: string; input: Input }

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

  private resolve(operation: string, { id, input }: Variables) {
    const trip = (tripId: string) => this.trips.find((t) => t.id === tripId) ?? null
    const owner = (itemId: string) => this.trips.find((t) => t.items.some((i) => i.id === itemId))!

    switch (operation) {
      case 'MyTrips':
        return { myTrips: this.trips }
      case 'Trip':
        return { trip: trip(id) }
      case 'CreateTrip': {
        const created: Trip = { __typename: 'Trip', id: `t${this.nextId++}`, items: [], ...input }
        this.trips.push(created)
        return { createTrip: created }
      }
      case 'UpdateTrip':
        return { updateTrip: Object.assign(trip(id)!, input) }
      case 'DeleteTrip':
        this.trips = this.trips.filter((t) => t.id !== id)
        return { deleteTrip: id }
      case 'CreateTripItem': {
        const { tripId, ...details } = input
        const created: Item = { __typename: 'TripItem', id: `i${this.nextId++}`, position: 99, ...details }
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
