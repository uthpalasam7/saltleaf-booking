# Saltleaf Stay: the owner's web app (demo project)

The screen a guesthouse owner would use. Saltleaf Stay does not exist, and all rooms and guests are made up.

## Run it

1. Start the booking service first: open the `api` folder in IntelliJ and run `BookingApplication`.
2. In a terminal, in this folder:

```
npm install
npm run dev
```

3. Open http://localhost:5173

You need Node 22.12 or newer.

## What it does

- **Today:** arrivals, departures, free rooms, and a two-week room chart
- **Bookings:** make, find and cancel bookings. Taken rooms cannot be chosen
- **Rooms:** see each room and add new ones
- Works on phones and computers

## Built with

React, TypeScript and Vite. It talks to the Spring Boot booking service through `/api`.

## Check it

```
npm test        # date and booking logic
npm run build   # type check and production build
npm run lint
```
