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

## Upcoming
- Proper styling
- Capability to search flights/accomodations within the timeframe
- Expense tracker in each trip
- Daily Journal for each trip
- Packing list in each trip
- Production Deployment
