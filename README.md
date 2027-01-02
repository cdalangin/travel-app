# Travel App Project
Travel App (name in progress) is a trip planner that keeps your plans in one place. Create a trip with its dates, type and budget, then build a day-by-day itinerary of food, activities, transport and lodging. Keep ideas unscheduled until you're ready, then drag them onto a day.

Built with React, TypeScript and Apollo Client on the front end, and Spring Boot, GraphQL and PostgreSQL on the back end, with sign-in through AWS Cognito.


### How to run app:
```bash
docker compose up -d db

# in apps/api
./gradlew bootRun
./gradlew test # Docker must be running

# in apps/web
pnpm install 
pnpm dev
pnpm codegen # If schema/schema.graphqls changes
```

## Milestone 1
### Trips
- Create, view, edit and delete trips
- Home Page contains upcoming trips and all trips
- Trip page with an Unscheduled column and one column per day

### Trip Items
- Add, edit and delete items, with a confirmation before deleting
- Drag and drop between days and Unscheduled
- Trip Items are sorted by start time, with untimed items at the bottom
- Drag and drop and item deletion update the screen immediately and roll back if the save fails

### API
- GraphQL queries: `myTrips`, `trip`
- GraphQL mutations: create, update and delete for trips and trip items
- Users can only read and change their own trips
- Validation errors are returned to the client with a readable message

### Database
- New Flyway migration adding the `trips` and `trip_items` tables

### Frontend
- UI built with Tailwind CSS and shadcn components on Base UI
- Drag and drop uses `@dnd-kit/core`

## Milestone 2
### Destinations
- Trips have one or more cities, each with its own arrival and departure dates
- City search with real locations (needs `GEOAPIFY_API_KEY` in `.env`)

### Flights and Accommodation
- Search flights and accommodation from the trip page, currently using mock data
- Add a result to the itinerary: flights as Transport on the departure day, accommodation as Lodging on the check-in day
- Flights can be searched and added up to 2 days before or after the trip

### Trip Items
- Optional end time and cost on each item
- Timed plans can't overlap a flight or other transport, except lodging
- Transport ending on a later day shows a placeholder card on its end date
- Transport items can't be dragged, and travel days outside the trip are outlined

### Expenses
- Total cost at the top of each column
- Trip page shows the amount spent against the budget, in USD

### API
- GraphQL queries: `citySearch`, `flightSearch`, `hotelSearch`
- Duffel (flights) and LiteAPI (accommodation) clients are set up but off by default

### Database
- New Flyway migrations adding the `trip_destinations` table and end time and cost on `trip_items`

### Frontend
- Errors show as floating alerts that can be closed

## Upcoming
- Proper styling
- Live flight and accommodation data
- Expense tracker in each trip
- Daily Journal for each trip
- Packing list in each trip
- Production Deployment
