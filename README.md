# MediSlot - Clinic Appointment Booking System
React (Vite) + Express + MongoDB (Mongoose)

## MongoDB setup
1. Start MongoDB locally (or create an Atlas cluster).
2. Put the connection string in `backend/.env` as `MONGO_URI`.

## Run backend
    cd backend
    npm install
    copy .env.example .env     (Mac/Linux: cp .env.example .env)
    npm run seed
    npm start

Doctor login: doctor@medislot.com / doctor123 (demo seed account)

## Run frontend
    cd frontend
    npm install
    copy .env.example .env     (Mac/Linux: cp .env.example .env)
    npm run dev

## Richardson Maturity Model: Level 2
The API uses separate resource URLs (/doctors, /appointments) with proper HTTP verbs and status codes.
It is not Level 3 because responses contain no hypermedia links (HATEOAS).

## Bundle size (Task 2)
| Build | Main JS size | gzip |
|---|---|---|
| Before lazy loading | ____ kB | ____ kB |
| After lazy loading | ____ kB | ____ kB |

## GET /api/v1/doctors response times (Task 5)
| Request | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | ____ | ____ |
| 2 | ____ | ____ |
| 3 | ____ | ____ |
| Average | ____ | ____ |

Interpretation: HIT responses are ____ than MISS responses because they come from server memory without a MongoDB query.

## Scaling analysis (3 instances behind a load balancer)
- node-cache is per instance, so invalidation clears only one copy and others serve stale doctors for up to 60s: use a shared Redis cache.
- EventEmitter lives inside one process, so a pending reminder is lost if that instance crashes: use a durable queue (BullMQ/RabbitMQ) with workers.
- Two instances can both pass the findOne clash check before either saves: add a unique partial index on {doctorId, date, timeSlot} for non-cancelled statuses and return 409 on error 11000.
- Stateless design: keep shared state in Redis, the queue and MongoDB (JWT already needs no server session), so any instance can serve any request.
