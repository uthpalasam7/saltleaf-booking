# Saltleaf Stay: booking API (demo project)

A sample booking service for a guesthouse that does not exist. All rooms and guests are made up.

## Run it
You need Java 17 or newer. No database is needed.

In IntelliJ: open `pom.xml` as a project, then run `BookingApplication`.
With Maven in a terminal: `mvn spring-boot:run`

Then open http://localhost:8080/swagger-ui.html

## Test it
In IntelliJ: right-click `BookingApiTest` and run it. In a terminal: `mvn test`

## What it does
- List rooms, and find the rooms free for some dates
- Make and cancel bookings
- Refuses double bookings, even when two requests arrive at the same moment
- Works out the total price, checks guest numbers and dates
- Returns every error in the same format
