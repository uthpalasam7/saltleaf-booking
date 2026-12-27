# Saltleaf Stay: guesthouse booking app (demo project)

![The app on a laptop and a phone](docs/cover.jpg)

The owner of a small guesthouse sees who arrives and leaves today, checks every room on a two-week chart, and makes or cancels bookings.
Saltleaf Stay, its rooms and its guests are made up.

## Two parts

- [`api`](api): the booking service. Java, Spring Boot
- [`web`](web): the owner's web app. React, TypeScript, Vite

## Run it (needs Java 17 or newer, Maven, and Node 22.12 or newer)

In one terminal:

    cd api
    mvn spring-boot:run

In a second terminal:

    cd web
    npm install
    npm run dev

Then open http://localhost:5173. The API docs are at http://localhost:8080/swagger-ui.html.

## What it does

- A room can't be booked twice, even when two requests arrive at the same moment
- Shows only the rooms that are free for the chosen dates, and works out the price
- Finds, makes and cancels bookings, and adds rooms
- Works on phones and computers

## Tests

    cd api && mvn test
    cd web && npm test

## Not included

It is a demo: bookings are kept in memory and reset when the service stops, and there is no sign-in or payment.
