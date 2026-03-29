# 🚀 Nexus Core: Enterprise SaaS Backend Architecture

Nexus Core is a highly robust, instantly scalable Node.js backend system designed to handle thousands of concurrent requests. It is built entirely on stateless Dual-Token JWT architecture, backed by **Neon PostgreSQL**, protected by **Upstash Redis** rate limiters, and integrated with an incredibly immersive 3D Glassmorphic front-end UI.

---

## 🏗️ Technology Stack
- **Runtime**: Node.js (Express.js)
- **Database ORM**: Prisma ORM
- **Database Engine**: Neon Serverless PostgreSQL
- **Caching & Limiting**: Redis (Upstash)
- **Security**: Double-submit cookie CSRF, Helmet, Strict CORS, bcrypt password hashing.
- **Frontend GUI**: Vanilla HTML5, GSAP (Cinematic Routing), SVG Animations, Tailwind CSS via CDN.

---

## 📂 Project Directory Structure

```text
Backend/
│
├── frontend/                     # Interactive 3D Graphical UI
│   ├── index.html                # 3D Auth Portal (GSAP + Spline)
│   ├── dashboard.html            # Node Map Architecture Viewer + Auth Flow Tracer
│   ├── admin.html                # High-Sec Red Admin Terminal
│   ├── css/styles.css            # Custom Scrollbars & Glass Overrides
│   └── js/
│       ├── app.js                # Auth Logic + CSRF Fetching
│       └── dashboard.js          # GSAP Particles Vector Tracing logic
│
├── prisma/
│   └── schema.prisma             # Data Models (User, Role relation mappings)
│
├── src/                          # Node.js Core Backend
│   ├── app.js                    # Express Server Init + Global Middlewares
│   ├── server.js                 # Database Connection + Server Boot
│   │
│   ├── config/                   # Global Singletons
│   │   ├── db.js                 # Prisma Instance
│   │   ├── redis.js              # ioredis Connection Pool
│   │   └── logger.js             # Pino Structured Async Logger
│   │
│   ├── middleware/               # Core Security Layer
│   │   ├── auth.middleware.js    # JWT Decoder & Profile Attacher
│   │   ├── csurf.js              # CSRF Handshake Generator
│   │   ├── errorHandler.js       # Global Try/Catch unifier
│   │   ├── rateLimiter.js        # Redis IP Throttling Engine
│   │   └── rbac.middleware.js    # Role-Based Access Control limits
│   │
│   ├── modules/                  # Isolated Feature Logic
│   │   └── auth/
│   │       ├── auth.controller.js # Endpoint I/O & Cookie issuance
│   │       ├── auth.routes.js     # Express Router Definitions
│   │       ├── auth.service.js    # Core Business Logic (Hashing, DB Queries)
│   │       └── auth.validation.js # Zod Strict Input Verification
│   │
│   └── utils/
│       ├── apiError.js           # Standardized Error Prototypes
│       └── asyncHandler.js       # Promise Wrapper (No more Try/Catch blocks)
│
├── .env                          # Environment Variables (Secrets)
├── ecosystem.config.js           # PM2 Production Clustering Specs
├── docker-compose.yml            # Container Orchestration
├── package.json                  # NPM Scripts / Dependencies
└── README.md                     # You are here
```

---

## 🛡️ Controller Breakdown: The Auth Module

All authentication is strictly handled in `src/modules/auth/`. Controllers do not execute business logic. Instead, they strictly validate incoming requests, call `auth.service.js`, set HTTP-Only secure cookies, and return JSON.

### 1. `register`
- **Method:** `POST /api/v1/auth/register`
- **Flow:** Validates `email` and `password` via Zod. Automatically generates a `'USER'` role via `schema.prisma`. Hashes the password via bcrypt. Inserts the entity.

### 2. `login`
- **Method:** `POST /api/v1/auth/login`
- **Flow:** Compares the bcrypt hash. Generates an `accessToken` (15 minutes). Generates a `refreshToken` (7 days) and instantly commits it to the Redis Memory Bank for rotation tracking. Binds tokens directly to HTTP-only, SameSite Secure browser cookies.

### 3. `logout`
- **Method:** `POST /api/v1/auth/logout`
- **Flow:** Takes the current JWT Access token, stores it permanently in the Redis Blacklist (until natural expiration). Destroys the user's cookies. Instantly denies further system access.

### 4. `getCsrfToken`
- **Method:** `GET /api/v1/auth/csrf-token`
- **Flow:** Initiates a unique cryptographic secret for the session. Frontend must pull this token on boot and embed it into `X-CSRF-Token` headers for all `POST` requests to prevent cross-site-request-forgery cloning.

---

## 🚀 Execution Commands

### 1. Local Development (Node Environment)
These commands are used to actively code and update the backend in real-time.

```bash
# Install node packages
npm install

# Push latest Prisma schemas to Neon DB
npx prisma db push

# Start the Node.js server with nodemon auto-restart
npm run dev

# Launch Frontend (Required to prevent Cross-Site Cookie Blocks)
# Open frontend/index.html and trigger Visual Studio Code Live Server.
# IMPORTANT: Ensure your Live Server port exactly matches the `CORS_ORIGIN` in your .env file!
```

### 2. Production Simulation (Clustered Core)
To handle 10,000+ users, the application uses PM2 to span the Node.js event loop across all available CPU threads on the physical machine.

```bash
# Install PM2 globally
npm install -g pm2

# Boot the ecosystem cluster (Starts multiple instances behind load balancer)
pm2 start ecosystem.config.js

# Monitor live CPU metrics and traffic logs graphically in the terminal
pm2 monit
```

### 3. Docker Orchestration
Used to guarantee environment parity when migrating to AWS/DigitalOcean.

```bash
# Build the images and spin up the web and redis containers identically
docker-compose up --build -d

# View live console output of the containers
docker-compose logs -f
```

---

## 🔒 Security Summary
- **Rate Limiting:** Any IP attempting > 10 logins / 15 minutes is blacklisted by Redis (1000 dynamically during dev via `NODE_ENV`).
- **Data Injection:** `Zod` automatically terminates malformed inputs before they reach the controller. Prisma physically prevents SQL Injection natively.
- **XSS / Content Sniffing:** Handled globally by `Helmet.js` HTTP Header hardening mappings.
- **Cookie Theft:** Javascript `document.cookie` is locked out via `HttpOnly: true`.

*Engineered by Antigravity AI.*
