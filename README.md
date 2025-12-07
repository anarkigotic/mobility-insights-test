# Mobility Insights API

A scalable data ingestion and trip analytics service built with NestJS, Prisma, and PostgreSQL. This service processes mobility data from CSV files, groups similar trips, and provides analytics on trip patterns.

## Architecture

This project follows **Clean Architecture** principles with clear separation of concerns:

- **Domain Layer**: Pure business logic, entities, and repository interfaces
- **Application Layer**: Use cases that orchestrate domain logic
- **Infrastructure Layer**: Prisma, database, CSV parsing implementations
- **Interfaces Layer**: HTTP controllers and WebSocket gateway

![Architecture Diagram](public/architecture.jpg)

## Features

- ✅ Automated CSV ingestion with progress tracking
- ✅ Real-time ingestion status via WebSocket (no polling required)
- ✅ Trip grouping by origin, destination, and hour of day using spatial bucketing
- ✅ Weekly average trip calculation by bounding box and region
- ✅ Optimized for scalability (100M+ records)
- ✅ TypeScript with strict mode
- ✅ PostgreSQL with Prisma ORM
- ✅ Containerized development environment

## Quick Start

1. Clone the repository
2. Open in VS Code and click "Reopen in Container" (or follow manual setup below)
3. Run `pnpm run start:dev`
4. Open `http://localhost:3000/api` in your browser to access Swagger UI

For detailed instructions, see [Getting Started](#getting-started) below.

## Prerequisites

- Docker and Docker Compose
- VS Code with Dev Containers extension (recommended)

## Getting Started

Follow these steps to set up and run the project from scratch.

### Option 1: Using Dev Container (Recommended)

This is the easiest way to get started. The dev container includes all dependencies and automatically sets up the database.

1. **Clone the repository** (if you haven't already):

   ```bash
   git clone <repository-url>
   cd mobility-insights
   ```

2. **Open the project in VS Code**

3. **Open in Dev Container**:
   - When prompted, click "Reopen in Container"
   - Or use Command Palette: `Dev Containers: Reopen in Container`
   - Wait for the container to build and start (this may take a few minutes on first run)

4. **The setup script will automatically**:
   - Install all dependencies (PNPM)
   - Set up the PostgreSQL database
   - Run Prisma migrations
   - Generate Prisma client

5. **Start the application**:

   ```bash
   pnpm run start:dev
   ```

   You should see output like:

   ```
   [Nest] INFO  [NestFactory] Starting Nest application...
   [Nest] INFO  [InstanceLoader] AppModule dependencies initialized
   [Nest] INFO  [NestApplication] Nest application successfully started
   ```

6. **Access the application**:
   - API: `http://localhost:3000`
   - **Swagger UI**: `http://localhost:3000/api` ← Open this in your browser to test the API interactively!

### Option 2: Manual Setup

If you prefer to run the project without Docker containers:

1. **Install prerequisites**:
   - Node.js 22 or higher
   - PNPM: `npm install -g pnpm`
   - PostgreSQL 14 or higher

2. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd mobility-insights
   ```

3. **Install dependencies**:

   ```bash
   pnpm install
   ```

4. **Set up environment variables**:

   Create a `.env` file in the root directory:

   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mobility
   PORT=3000
   NODE_ENV=development
   ```

   **Note**: Adjust the `DATABASE_URL` if your PostgreSQL configuration is different.

5. **Start PostgreSQL**:

   Make sure PostgreSQL is running. You can use Docker:

   ```bash
   docker-compose -f .devcontainer/docker-compose.dev.yml up -d db
   ```

   Or use your local PostgreSQL installation.

6. **Run Prisma migrations**:

   ```bash
   pnpm prisma migrate dev --name init
   pnpm prisma generate
   ```

7. **Start the application**:

   ```bash
   pnpm run start:dev
   ```

8. **Access the application**:
   - API: `http://localhost:3000`
   - **Swagger UI**: `http://localhost:3000/api` ← Open this in your browser!

## Accessing Swagger Documentation

Once the application is running, you can access the interactive Swagger documentation:

1. **Open your web browser**
2. **Navigate to**: `http://localhost:3000/api`
3. **You'll see the Swagger UI** with all available endpoints
4. **Test endpoints directly** from the browser:
   - Click on any endpoint to expand it
   - Click "Try it out" to test the endpoint
   - Fill in the required parameters
   - Click "Execute" to see the response

![Swagger UI](public/swagger.png)

The Swagger UI provides:

- Complete API documentation
- Interactive endpoint testing
- Request/response schemas
- Example values for all parameters

**All endpoints are documented and testable directly from Swagger UI**, including:

- Upload CSV files for ingestion
- Check ingestion status
- Query weekly trip averages
- Get similar trip groups

## Testing the API

You can test the API in two ways:

1. **Using Swagger UI (Recommended)**: See [Accessing Swagger Documentation](#accessing-swagger-documentation) above
2. **Using cURL**: See examples below

### Using cURL

Here are examples of how to test the API using cURL:

#### 1. Upload CSV File for Ingestion

The project includes a sample `trips.csv` file with 101 trip records from Prague, Turin, and Hamburg.

```bash
curl -X POST http://localhost:3000/ingestion/start \
  -F "file=@trips.csv"
```

**Response:**

```json
{
  "id": "cmxyz123...",
  "filename": "trips.csv",
  "status": "PENDING",
  "totalRows": null,
  "processedRows": 0,
  "startedAt": null,
  "finishedAt": null,
  "errorMessage": null,
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

Save the `id` from the response to check the ingestion status.

#### 2. Check Ingestion Status

```bash
curl http://localhost:3000/ingestion/status/JOB_ID_HERE
```

Replace `JOB_ID_HERE` with the job ID from the previous response.

#### 3. List All Ingestion Jobs

```bash
curl http://localhost:3000/ingestion/jobs
```

#### 4. Get Weekly Average of Trips

Query trips for Prague region with bounding box:

```bash
curl "http://localhost:3000/trips/weekly-average?minLat=50.0&maxLat=50.2&minLon=14.0&maxLon=14.7&region=Prague"
```

Query with date range:

```bash
curl "http://localhost:3000/trips/weekly-average?minLat=50.0&maxLat=50.2&minLon=14.0&maxLon=14.7&region=Prague&startDate=2018-05-01T00:00:00Z&endDate=2018-05-31T23:59:59Z"
```

#### 5. Get Similar Trip Groups

Get all similar trip groups:

```bash
curl http://localhost:3000/trips/similar-groups
```

Filter by region:

```bash
curl "http://localhost:3000/trips/similar-groups?region=Prague"
```

Filter by region and hour:

```bash
curl "http://localhost:3000/trips/similar-groups?region=Prague&hourOfDay=9"
```

### Complete Workflow Example

Here's a step-by-step example to test the complete workflow:

1. **Start the service** (if not already running):

   ```bash
   pnpm run start:dev
   ```

2. **Upload the sample CSV file**:

   ```bash
   curl -X POST http://localhost:3000/ingestion/start -F "file=@trips.csv"
   ```

   Save the `id` from the response (e.g., `cmxyz123...`)

3. **Monitor ingestion progress** (wait a few seconds for processing):

   ```bash
   curl http://localhost:3000/ingestion/status/cmxyz123...
   ```

   Wait until `status` is `COMPLETED`

4. **Query weekly averages**:

   ```bash
   curl "http://localhost:3000/trips/weekly-average?minLat=50.0&maxLat=50.2&minLon=14.0&maxLon=14.7&region=Prague"
   ```

5. **Get similar trip groups**:
   ```bash
   curl "http://localhost:3000/trips/similar-groups?region=Prague"
   ```

### WebSocket Testing

To test WebSocket events in real-time, you can use a WebSocket client. Here's an example using Node.js:

```javascript
const io = require('socket.io-client');
const socket = io('http://localhost:3000');

socket.on('ingestion:created', (data) => {
  console.log('Job created:', data);
});

socket.on('ingestion:progress', (data) => {
  console.log(`Progress: ${data.processedRows}/${data.totalRows} (${data.progress}%)`);
});

socket.on('ingestion:completed', (data) => {
  console.log('Job completed:', data);
});

socket.on('ingestion:failed', (data) => {
  console.error('Job failed:', data);
});
```

Or use online tools like [WebSocket King](https://websocketking.com/) or browser console:

```javascript
const socket = io('http://localhost:3000');
socket.on('ingestion:progress', (data) => console.log(data));
```

## API Endpoints

### Ingestion

#### `POST /ingestion/start`

Upload a CSV file to start ingestion.

**Request:**

- Content-Type: `multipart/form-data`
- Field name: `file`
- File: CSV file with trips data

**Response:**

```json
{
  "id": "job-id",
  "filename": "trips.csv",
  "status": "PENDING",
  "totalRows": null,
  "processedRows": 0,
  ...
}
```

#### `GET /ingestion/status/:jobId`

Get the status of an ingestion job.

#### `GET /ingestion/jobs`

List all ingestion jobs.

### Trips

#### `GET /trips/weekly-average`

Get weekly average of trips for a bounding box and region.

**Query Parameters:**

- `minLat` (required): Minimum latitude
- `maxLat` (required): Maximum latitude
- `minLon` (required): Minimum longitude
- `maxLon` (required): Maximum longitude
- `region` (required): Region name (e.g., "Prague", "Turin", "Hamburg")
- `startDate` (optional): Start date (ISO format)
- `endDate` (optional): End date (ISO format)

**Example:**

```
GET /trips/weekly-average?minLat=50.0&maxLat=50.1&minLon=14.0&maxLon=14.1&region=Prague
```

**Response:**

```json
[
  {
    "week": "2018-05-28",
    "tripCount": 10,
    "averageTrips": 10
  }
]
```

#### `GET /trips/similar-groups`

Get groups of similar trips.

**Query Parameters:**

- `region` (optional): Filter by region
- `hourOfDay` (optional): Filter by hour (0-23)

## WebSocket Events

Connect to `ws://localhost:3000` to receive real-time ingestion updates.

### Events

- `ingestion:created` - New ingestion job created
- `ingestion:progress` - Progress update with processed/total rows
- `ingestion:completed` - Ingestion job completed
- `ingestion:failed` - Ingestion job failed

**Example payload:**

```json
{
  "jobId": "job-id",
  "status": "RUNNING",
  "processedRows": 5000,
  "totalRows": 10000,
  "progress": 50
}
```

## CSV Format

The CSV file should use **tab-separated values (TSV)** format with the following columns:

- `region`: Region name (e.g., "Prague", "Turin", "Hamburg")
- `origin_coord`: Origin coordinates in POINT format: `POINT (lon lat)`
- `destination_coord`: Destination coordinates in POINT format: `POINT (lon lat)`
- `datetime`: Trip start time in format: `YYYY-MM-DD HH:MM:SS`
- `datasource`: Data source identifier

**Important**: The file must use tabs (`\t`) as the delimiter, not commas.

**Sample File**: The project includes a sample `trips.csv` file in the root directory with 101 trip records from Prague, Turin, and Hamburg that you can use for testing.

**Example format:**

```csv
region	origin_coord	destination_coord	datetime	datasource
Prague	POINT (14.4973794438195 50.00136875782316)	POINT (14.43109483523328 50.04052930943246)	2018-05-28 09:03:40	funny_car
Turin	POINT (7.672837913286881 44.9957109242058)	POINT (7.720368637535126 45.06782385393849)	2018-05-21 02:54:04	baba_car
```

**Note**: In the example above, the columns are separated by tabs (not visible in markdown). Make sure your CSV file uses tab characters as delimiters.

## Trip Grouping Strategy

Similar trips are grouped using **spatial bucketing**:

1. **Coordinate Bucketing**: Coordinates are rounded to 3 decimal places (~111m resolution)
   - `originLatBucket = round(originLat, 3)`
   - `originLonBucket = round(originLon, 3)`
   - Same for destination coordinates

2. **Hour Bucketing**: Trips are grouped by hour of day (0-23)

3. **Grouping Criteria**: Trips with the same:
   - `originLatBucket`
   - `originLonBucket`
   - `destinationLatBucket`
   - `destinationLonBucket`
   - `hourOfDay`

This approach is:

- **Scalable**: Uses indexed database columns for fast GROUP BY queries
- **Efficient**: No complex clustering algorithms needed
- **Predictable**: Clear grouping criteria

## Scalability

The solution is designed to handle 100M+ records:

### Database Optimizations

1. **Composite Indexes**:
   - `(region, originLatBucket, originLonBucket, hourOfDay)`
   - `(region, destinationLatBucket, destinationLonBucket, hourOfDay)`
   - `(region, startTime)` for temporal queries

2. **Batch Processing**:
   - Trips are inserted in batches of 5,000 records
   - Uses Prisma's `createMany` for efficient bulk inserts

3. **Query Optimization**:
   - Uses raw SQL with `date_trunc` for weekly aggregations
   - Leverages indexed columns for filtering

### Performance Estimates

- **Ingestion**: ~5,000-10,000 records/second (depending on hardware)
- **Query Performance**:
  - Weekly average queries: <100ms for 10M records
  - Similar trips grouping: <500ms for 100M records (with proper indexes)

### Future Scalability Improvements

For production at scale (100M+ records), consider:

1. **Database Partitioning**: Partition by region or date range
2. **Read Replicas**: Separate read/write operations
3. **Caching**: Redis for frequently accessed aggregations
4. **Message Queue**: Use queues (e.g., RabbitMQ, SQS) for async ingestion
5. **Horizontal Scaling**: Multiple API instances behind a load balancer

## Development

### Scripts

- `pnpm run start:dev` - Start development server with hot reload
- `pnpm run build` - Build for production
- `pnpm run test` - Run tests
- `pnpm run lint` - Lint code
- `pnpm prisma studio` - Open Prisma Studio to view database
- `pnpm prisma migrate dev` - Create and apply migrations

### Project Structure

```
src/
├── domain/              # Business entities and interfaces
├── application/         # Use cases
├── infrastructure/      # Prisma, CSV parser, repositories
├── interfaces/          # HTTP controllers, WebSocket gateway
└── modules/            # NestJS modules
```

## Testing

Run tests with:

```bash
pnpm test
```

Test coverage includes:

- Unit tests for use cases
- Integration tests for repositories
- CSV parser tests

## Documentation

### Architecture Diagrams

The project includes detailed architecture diagrams in the `docs/` directory:

- **`docs/architecture.drawio`**: Clean Architecture diagram showing all layers and components
- **`docs/aws-infrastructure.drawio`**: AWS infrastructure diagram for production deployment (scalable to 100M+ records)

![AWS Infrastructure Diagram](public/aws-infrastructure.jpg)

To view and edit the diagrams:

1. Open [draw.io](https://app.diagrams.net/) in your browser
2. Drag and drop the `.drawio` files from the `docs/` folder
3. Or use the DrawIO extension in VS Code

See `docs/README.md` for more information about the architecture diagrams.

## License

UNLICENSED
