# Carvajal Wishlist - Monolith

Aplicación fullstack de lista de deseos para productos tecnológicos Carvajal.

**Stack:** Spring Boot 3.3.5 + Java 17 · PostgreSQL · Angular 17 · Docker · Railway

---

## Tabla de contenidos

- [Arquitectura del proyecto](#arquitectura-del-proyecto)
- [Requisitos previos](#requisitos-previos)
- [Desarrollo local sin Docker](#desarrollo-local-sin-docker)
- [Desarrollo local con Docker Compose](#desarrollo-local-con-docker-compose)
- [Despliegue en Railway](#despliegue-en-railway)
- [Variables de entorno](#variables-de-entorno)
- [API Endpoints](#api-endpoints)
- [Estructura de la base de datos](#estructura-de-la-base-de-datos)
- [Integrantes](#integrantes)

---

## Arquitectura del proyecto

```
carvajal-wishlist/
├── src/                          # Backend Spring Boot
│   └── main/java/com/carvajalecomers/
│       ├── controller/           # REST Controllers (Auth, Products, Wishlist)
│       ├── dto/                  # Request/Response DTOs
│       ├── entity/               # JPA Entities
│       ├── repository/           # Spring Data Repositories
│       ├── security/             # JWT + Spring Security
│       └── service/              # Business Logic
├── db/
│   ├── schema.sql                # DDL - Estructura de tablas
│   └── data.sql                  # Datos de prueba (productos, usuario demo)
├── frontend/                     # Angular 17 (NgModules)
│   └── src/app/
│       ├── core/                 # Guards, Interceptors, Services
│       ├── features/             # Auth, Products, Wishlist
│       ├── shared/               # Navbar, LoadingSpinner, StockBadge
│       └── models/               # TypeScript interfaces
├── Dockerfile                    # Backend (multi-stage Java 17)
├── frontend/Dockerfile           # Frontend (Angular build + nginx)
├── docker-compose.yml            # Desarrollo local completo
└── pom.xml                       # Maven dependencies
```

---

## Requisitos previos

### Sin Docker
- **Java 17** (JDK)
- **Maven 3.8+** (o usar `./mvnw`)
- **Node.js 18+** y **npm 9+**
- **PostgreSQL 15+**

### Con Docker
- **Docker Desktop** 4.x
- **Docker Compose** v2.x

---

## Desarrollo local sin Docker

### 1. Base de datos

Crear la base de datos y ejecutar los scripts:

```bash
# Conectar a PostgreSQL y crear la BD
psql -U postgres -c "CREATE DATABASE carvajal_wishlist;"
psql -U postgres -c "CREATE USER carvajal WITH PASSWORD 'carvajal123';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE carvajal_wishlist TO carvajal;"

# Ejecutar schema
psql -U carvajal -d carvajal_wishlist -f db/schema.sql

# Cargar datos de prueba
psql -U carvajal -d carvajal_wishlist -f db/data.sql
```

### 2. Backend

```bash
# Ejecutar la aplicación Spring Boot
./mvnw spring-boot:run

# O compilar y ejecutar el JAR
./mvnw clean package -DskipTests
java -jar target/wishlist-0.0.1-SNAPSHOT.jar
```

El backend arranca en `http://localhost:8080`.

### 3. Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo (con proxy al backend)
ng serve --proxy-config proxy.conf.json
```

El frontend arranca en `http://localhost:4200` y redirige `/api/*` a `localhost:8080`.

### 4. Usuario de prueba

| Campo    | Valor                   |
|----------|-------------------------|
| Email    | `cliente.demo@carvajal.com` |
| Password | `carvajal123`           |

---

## Desarrollo local con Docker Compose

Ejecuta todo el stack con un solo comando:

```bash
docker compose up --build
```

Esto levanta:

| Servicio  | Puerto | Descripción                        |
|-----------|--------|------------------------------------|
| postgres  | 5432   | PostgreSQL 15 con schema + datos   |
| backend   | 8080   | Spring Boot API REST               |
| frontend  | 4200   | Angular dev server (nginx)         |

Para detener:

```bash
docker compose down
```

Para limpiar volúmenes de datos:

```bash
docker compose down -v
```

### Acceso tras levantar

- **Frontend:** http://localhost:4200
- **Backend API:** http://localhost:8080/api/products
- **Base de datos:** `postgresql://carvajal:carvajal123@localhost:5432/carvajal_wishlist`

---

## Despliegue en Railway

### Pasos para desplegar

#### 1. Crear el proyecto en Railway

1. Ir a [railway.app](https://railway.app) e iniciar sesión con GitHub.
2. Click en **"New Project"** → **"Deploy from GitHub repo"**.
3. Seleccionar el repositorio `carvajal-business-monolith`.
4. Seleccionar la rama `feature/devops-railway`.

#### 2. Agregar PostgreSQL gestionado

1. Dentro del proyecto Railway, click **"+ New"** → **"Database"** → **"PostgreSQL"**.
2. Railway crea automáticamente una instancia de PostgreSQL.
3. Anotar las variables de entorno que Railway genera (se inyectan automáticamente al backend).

#### 3. Configurar el servicio Backend

Railway detecta el `Dockerfile` en la raíz del repositorio. Configurar:

- **Root Directory:** `/` (raíz del monorepo)
- **Dockerfile Path:** `./Dockerfile`

Agregar las siguientes **variables de entorno** en el servicio backend:

| Variable                          | Valor                                       |
|-----------------------------------|---------------------------------------------|
| `SPRING_DATASOURCE_URL`           | `${{Postgres.DATABASE_URL}}`                |
| `SPRING_DATASOURCE_USERNAME`      | `${{Postgres.PGUSER}}`                      |
| `SPRING_DATASOURCE_PASSWORD`      | `${{Postgres.PGPASSWORD}}`                  |
| `SPRING_DATASOURCE_DRIVER_CLASS_NAME` | `org.postgresql.Driver`                 |
| `SPRING_JPA_HIBERNATE_DDL_AUTO`   | `validate`                                  |
| `JWT_SECRET`                      | *(generar una clave segura Base64 de 44+ caracteres)* |
| `JWT_EXPIRATION_MS`               | `86400000`                                  |
| `JAVA_VERSION`                    | `17`                                        |

> **Nota:** Railway inyecta automáticamente `PORT`. Spring Boot lo usa con `server.port=${PORT}`.

#### 4. Configurar el servicio Frontend

1. Click **"+ New"** → **"GitHub Repo"** o **"Template"** en el mismo proyecto.
2. Si Railway no detecta el Dockerfile en `frontend/`, configurar manualmente:
   - **Root Directory:** `frontend`
   - **Dockerfile Path:** `./Dockerfile`
3. Agregar variable de entorno:

| Variable              | Valor                              |
|-----------------------|------------------------------------|
| `NGINX_BACKEND_URL`   | URL del servicio backend de Railway |

#### 5. Dominio público

1. En cada servicio (frontend y backend), ir a **"Settings"** → **"Networking"**.
2. Click **"Generate Domain"** para obtener una URL pública tipo `*.up.railway.app`.
3. O conectar un dominio personalizado.

### Variables de entorno en Railway

Las variables con `${{Postgres.DATABASE_URL}}` se resuelven automáticamente cuando se vincula el plugin PostgreSQL. Railway reemplaza estas referencias al desplegar.

Si prefieres configurar manualmente sin referencias, copia los valores directamente desde la pestaña "Variables" del servicio PostgreSQL en Railway.

---

## Variables de entorno

### Backend (Spring Boot)

| Variable                          | Local (default)                          | Docker / Railway                         |
|-----------------------------------|------------------------------------------|------------------------------------------|
| `SPRING_DATASOURCE_URL`           | `jdbc:postgresql://localhost:5432/carvajal_wishlist` | `jdbc:postgresql://...` (Railway URL)     |
| `SPRING_DATASOURCE_USERNAME`      | `carvajal`                               | `${{Postgres.PGUSER}}`                   |
| `SPRING_DATASOURCE_PASSWORD`      | `carvajal123`                            | `${{Postgres.PGPASSWORD}}`               |
| `SPRING_JPA_HIBERNATE_DDL_AUTO`   | `validate`                               | `validate`                               |
| `JWT_SECRET`                      | `Q2FydmFqYWxFY29tZXJzU2VjcmV0S2V5MTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NTY=` | *(generar nueva clave)* |
| `JWT_EXPIRATION_MS`               | `86400000`                               | `86400000`                               |
| `SERVER_PORT`                     | `8080`                                   | `${PORT}` (auto-inyectado por Railway)   |

### Frontend (nginx)

| Variable              | Descripción                              |
|-----------------------|------------------------------------------|
| `NGINX_BACKEND_URL`   | URL base del backend para el proxy nginx |

---

## API Endpoints

### Autenticación (público)

| Método | Ruta                 | Descripción       | Body                                          |
|--------|----------------------|-------------------|-----------------------------------------------|
| POST   | `/api/auth/login`    | Iniciar sesión    | `{ "email", "password" }`                     |
| POST   | `/api/auth/register` | Crear cuenta      | `{ "fullName", "email", "password" }`         |

### Productos (público)

| Método | Ruta                 | Descripción            |
|--------|----------------------|------------------------|
| GET    | `/api/products`      | Listar productos activos |
| GET    | `/api/products/{id}` | Obtener producto por ID  |

### Lista de deseos (requiere JWT)

| Método | Ruta                          | Descripción                     | Body                                    |
|--------|-------------------------------|---------------------------------|-----------------------------------------|
| GET    | `/api/wishlist`               | Listar items                    | —                                       |
| POST   | `/api/wishlist/items`         | Agregar producto                | `{ "productId", "desiredQuantity" }`    |
| PUT    | `/api/wishlist/items/{id}`    | Actualizar cantidad             | `{ "productId", "desiredQuantity" }`    |
| DELETE | `/api/wishlist/items/{id}`    | Eliminar producto               | —                                       |
| GET    | `/api/wishlist/history`       | Historial de acciones           | —                                       |

---

## Estructura de la base de datos

```
users ──────────── wishlists ──────────── wishlist_items
  │                    │                       │
  │                    └──── wishlist_history ─┘
  │
  └── (1 usuario = 1 wishlist, 1 wishlist = N items)
```

Ejecutar `db/schema.sql` para crear las tablas y `db/data.sql` para datos de prueba (15 productos tech + 1 usuario demo).

---

## Integrantes

| # | Nombre               | Rol                           |
|---|----------------------|-------------------------------|
| 1 | Integrante 1         | Backend Core                  |
| 2 | Integrante 2         | Backend API REST + JWT        |
| 3 | Integrante 3         | Frontend Angular 17           |
| 4 | Integrante 4         | DevOps + Despliegue Railway   |

---

## Licencia

Proyecto académico — Universidad Autónoma de Bucaramanga (UNAB).
