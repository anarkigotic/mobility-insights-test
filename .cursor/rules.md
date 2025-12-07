# Project Rules for Cursor AI

These rules guide Cursor in generating and modifying code inside this repository.

---

## 🏗️ Architecture Style — Clean Architecture (Hexagonal)

Cursor must follow this folder structure:

src/
domain/ # Entities, value objects, domain services, repository interfaces
application/ # Use cases (business logic orchestrators)
infrastructure/ # Prisma, databases, queues, external services
interfaces/ # Controllers (HTTP, WS), DTOs, serializers
modules/ # NestJS modules
main.ts

Domain rules:

- Domain contains no NestJS or Prisma imports.
- Application use cases depend only on domain interfaces.
- Infrastructure implements interfaces from domain.
- Controllers call application layer only.

---

## 🛠️ Technologies

- Language: TypeScript strict mode.
- Framework: NestJS.
- ORM: Prisma.
- DB: PostgreSQL.
- Package Manager: PNPM (preferred for better performance and disk efficiency).
- Containerization: DevContainer + Docker Compose.
- Tooling: ESLint + Prettier.
- API Documentation: Swagger/OpenAPI (@nestjs/swagger).

---

## 📌 Code Quality Rules

- No `any` unless absolutely required.
- Prefer `unknown` + type guards.
- DTOs must be separated from domain entities.
- Use dependency injection via NestJS.
- Use repository interfaces in domain, implementations in infrastructure.
- All modules must be small and cohesive.

---

## 📂 File Naming Conventions

- Use kebab-case for filenames: `get-weekly-average.usecase.ts`
- Classes in PascalCase: `TripEntity`
- Interfaces start with no prefix: `TripRepository`
- DTOs end with `Dto`: `CreateTripDto`

---

## 📦 Prisma Rules

- Prisma schema in ./prisma/schema.prisma
- PrismaService goes in infrastructure/prisma/prisma.service.ts
- Repositories use PrismaClient provided by PrismaService.

---

## 🚌 Trip Clustering Logic Rules

When generating aggregation code:

- Similar trips = same buckets:
  - originLatBucket = round(originLat, 3)
  - originLonBucket = round(originLon, 3)
  - destinationLatBucket = round(destinationLat, 3)
  - destinationLonBucket = round(destinationLon, 3)
  - hourOfDay = EXTRACT(HOUR FROM startTime)
- Must rely on indexed DB columns.

---

## 📡 Ingestion Status Without Polling

Cursor must implement:

- WebSocket Gateway for push notifications
- IngestionJob entity + job-status events
- Emit events on job created, started, progress, completed, failed.

---

## 🧪 Testing Rules

- Use Jest
- At least test use cases + repository behavior
- Test error cases and edge cases

## 📝 API Documentation Rules

- All controllers must have @ApiTags decorator
- All endpoints must have @ApiOperation with summary and description
- All DTOs must have @ApiProperty decorators
- Swagger documentation available at `/api` endpoint
- Use @ApiResponse for success and error responses
- Use @ApiQuery for query parameters, @ApiParam for path parameters

## ✅ Validation and Error Handling Rules

- Always validate input data before processing
- Use descriptive error messages with context (e.g., row number, field name)
- Validate CSV structure before parsing rows
- Check for undefined/null values before accessing properties
- Aggregate validation errors when processing multiple items
- Use class-validator decorators for DTOs
- CSV parser must validate: structure, required fields, data types, formats

---

## 🧰 Commands Cursor Can Use (Dev Automation)

Cursor may run (using PNPM):

```bash
pnpm install
pnpm run start:dev
pnpm run build
pnpm prisma migrate dev --name init
pnpm prisma generate
pnpm prisma studio
docker-compose up --build
```

**Note**: This project uses PNPM as the package manager for better performance, disk efficiency, and dependency management. All npm/npx commands should be replaced with pnpm equivalents.

---

## 🚫 What NOT to do

Do NOT access Prisma directly inside controllers.

Do NOT put business logic inside controllers.

Do NOT import NestJS inside domain/application layers.

Do NOT generate code outside the architecture boundaries.

---

## ✔️ What Cursor SHOULD do

Generate code following the layers defined.

Create missing files when needed.

Propose refactors aligned with Clean Architecture.

Keep all modules decoupled.

Respect TypeScript strictness and best practices.
