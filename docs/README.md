# Documentation

## Architecture Diagram

El archivo `architecture.drawio` contiene el diagrama completo de la arquitectura del sistema Mobility Insights.

### Cómo abrir el diagrama

1. Abre [draw.io](https://app.diagrams.net/) en tu navegador
2. Selecciona "Open Existing Diagram"
3. Navega a `docs/architecture.drawio` y ábrelo
4. O simplemente arrastra el archivo a draw.io

### Capas de la Arquitectura

El diagrama muestra la arquitectura Clean Architecture con las siguientes capas:

#### 1. Client Layer (Azul claro)
- **HTTP Client**: Cliente REST para consumir la API
- **WebSocket Client**: Cliente para recibir actualizaciones en tiempo real

#### 2. Interfaces Layer (Amarillo/Naranja)
- **TripsController**: Endpoints HTTP para consultas de viajes
- **IngestionController**: Endpoints HTTP para ingesta de datos
- **IngestionGateway**: Gateway WebSocket para eventos en tiempo real

#### 3. Application Layer (Morado/Rosa)
- **GetWeeklyAverageTripsUseCase**: Calcula promedio semanal de viajes
- **GroupSimilarTripsUseCase**: Agrupa viajes similares
- **IngestCsvUseCase**: Procesa archivos CSV
- **GetIngestionStatusUseCase**: Obtiene estado de ingesta

#### 4. Domain Layer (Verde)
- **Trip Entity**: Entidad de dominio para viajes
- **IngestionJob Entity**: Entidad de dominio para jobs de ingesta
- **Repository Interfaces**: Interfaces de repositorio (sin implementación)

#### 5. Infrastructure Layer (Gris/Morado claro)
- **PrismaService**: Servicio de Prisma ORM
- **TripsPrismaRepository**: Implementación del repositorio de viajes
- **IngestionPrismaRepository**: Implementación del repositorio de ingesta
- **CsvParserService**: Parser para archivos CSV con formato POINT
- **EventEmitter2**: Sistema de eventos de NestJS

#### 6. Database (Azul)
- **PostgreSQL 15**: Base de datos
- **Trip Table**: Tabla de viajes con índices optimizados
- **IngestionJob Table**: Tabla de jobs de ingesta

### Flujo de Datos

1. **Cliente → Interfaces**: Los clientes (HTTP/WebSocket) se conectan a los controladores
2. **Interfaces → Application**: Los controladores llaman a los casos de uso
3. **Application → Domain**: Los casos de uso usan las interfaces de repositorio del dominio
4. **Domain → Infrastructure**: Las interfaces se implementan en la capa de infraestructura
5. **Infrastructure → Database**: Los repositorios acceden a la base de datos vía Prisma

### Eventos WebSocket

El flujo de eventos para ingesta:
1. `IngestCsvUseCase` procesa el CSV
2. Emite eventos vía `EventEmitter2`
3. `IngestionGateway` recibe los eventos y los transmite a los clientes WebSocket
4. Eventos: `created`, `progress`, `completed`, `failed`

### Notas del Diagrama

- **Flechas sólidas**: Dependencias directas
- **Flechas punteadas**: Implementación de interfaces (Dependency Inversion)
- **Colores**: Cada capa tiene un color distintivo para fácil identificación

---

## AWS Infrastructure Diagram

El archivo `aws-infrastructure.drawio` contiene el diagrama de infraestructura AWS para desplegar Mobility Insights a escala (100M+ registros).

### Componentes de la Infraestructura AWS

#### 1. Red y Balanceo de Carga
- **Application Load Balancer (ALB)**: Distribuye el tráfico HTTP/HTTPS y WebSocket a múltiples instancias
- **VPC (Virtual Private Cloud)**: Red privada con subnets públicas y privadas
- **Internet Gateway**: Conexión a Internet para clientes

#### 2. Capa de Aplicación
- **Amazon ECS (Fargate)**: Contenedores Docker para la API NestJS
  - Múltiples tareas para escalabilidad horizontal
  - Auto-scaling basado en métricas de CPU/memoria
  - Distribución en múltiples zonas de disponibilidad (AZ)

#### 3. Capa de Datos
- **Amazon RDS PostgreSQL**: Base de datos principal
  - Instancia master para operaciones de escritura
  - Read replicas para distribuir consultas de lectura
  - Particionamiento por región o rango de fechas para 100M+ registros

#### 4. Almacenamiento y Colas
- **Amazon S3**: Almacenamiento de archivos CSV originales para auditoría y reprocesamiento
- **Amazon SQS**: Cola de mensajes para procesamiento asíncrono de ingesta

#### 5. Caché y Rendimiento
- **Amazon ElastiCache (Redis)**: Caché para agregaciones frecuentes (promedios semanales, grupos de viajes similares)

#### 6. Monitoreo
- **Amazon CloudWatch**: Monitoreo de logs, métricas y alarmas para escalado automático

### Estrategias de Escalabilidad para 100M+ Registros

1. **Auto-scaling Horizontal**: ECS tasks escalan automáticamente según carga
2. **Particionamiento de Base de Datos**: Partición de tabla Trip por región o rango de fechas
3. **Read Replicas**: Distribución de consultas de lectura en múltiples réplicas
4. **Caché**: Redis almacena resultados de agregaciones frecuentes
5. **Procesamiento Asíncrono**: SQS permite procesamiento de ingesta en background
6. **Almacenamiento S3**: Archivos CSV originales almacenados para auditoría

### Flujo de Datos en AWS

1. **Clientes → ALB**: Los clientes se conectan al Application Load Balancer
2. **ALB → ECS Tasks**: El ALB distribuye el tráfico a múltiples tareas ECS
3. **ECS → RDS**: Las tareas escriben en RDS master y leen de read replicas
4. **ECS → S3**: Archivos CSV se almacenan en S3
5. **ECS → SQS**: Jobs de ingesta se encolan en SQS para procesamiento asíncrono
6. **ECS → Redis**: Agregaciones frecuentes se cachean en ElastiCache
7. **ECS → CloudWatch**: Logs y métricas se envían a CloudWatch

### Notas del Diagrama AWS

- **Subnets públicas** (verde): Contienen el ALB y pueden acceder a Internet
- **Subnets privadas** (naranja): Contienen ECS tasks, RDS y Redis (mayor seguridad)
- **Flechas sólidas**: Conexiones directas
- **Flechas punteadas**: Conexiones asíncronas o replicación


