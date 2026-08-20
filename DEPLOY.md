# Guia de Despliegue en Railway

Paso a paso para desplegar el monolith Carvajal Wishlist en Railway.

---

## Requisitos

- Cuenta en [railway.app](https://railway.app) (plan gratuito disponible)
- Repositorio en GitHub con el codigo
- Railway CLI (opcional, para pruebas locales)

---

## Paso 1: Preparar el repositorio

Asegurate de que el repositorio tenga estas ramas:

```
feature/devops-railway   ← rama con Docker + configuracion
feature/frontend-angular ← rama con el frontend Angular
```

Los archivos clave en la raiz del repositorio:

```
/
├── Dockerfile                    ← Backend (multi-stage Java 17)
├── docker-compose.yml            ← Desarrollo local
├── railway.json                  ← Config Railway backend
├── .dockerignore                 ← Excluir archivos innecesarios
├── pom.xml                       ← Maven dependencies
├── src/                          ← Backend source
├── db/
│   ├── schema.sql                ← DDL de tablas
│   └── data.sql                  ← Datos de prueba
└── frontend/
    ├── Dockerfile                ← Frontend (Angular + nginx)
    ├── railway.json              ← Config Railway frontend
    ├── .dockerignore
    └── nginx.conf
```

---

## Paso 2: Crear proyecto en Railway

1. Ir a [railway.app](https://railway.app) y autenticarse con GitHub.
2. Click **"New Project"**.
3. Seleccionar **"Deploy from GitHub repo"**.
4. Buscar y seleccionar el repositorio `carvajal-business-monolith`.
5. Seleccionar la rama `feature/devops-railway`.
6. Railway crea un proyecto con un servicio vacio.

---

## Paso 3: Agregar PostgreSQL gestionado

1. Dentro del proyecto Railway, click **"+ New"** → **"Database"** → **"PostgreSQL"**.
2. Railway provisiona una instancia de PostgreSQL automaticamente.
3. Seleccionar el servicio PostgreSQL y copiar estas variables:
   - `DATABASE_URL` (connection string completo)
   - `PGUSER` (usuario)
   - `PGPASSWORD` (password)
   - `PGHOST`, `PGPORT`, `PGDATABASE`

> **Importante:** Railway genera estas variables automaticamente. Se usan con la sintaxis `${{Postgres.VARIABLE}}` para referenciarlas desde otros servicios.

---

## Paso 4: Configurar servicio Backend

### 4.1 Crear el servicio

1. Click **"+ New"** → **"GitHub Repo"** (en el mismo proyecto).
2. Seleccionar el repositorio.
3. Railway puede detectar el Dockerfile automaticamente.

### 4.2 Configuracion

En la pestaña **"Settings"** del servicio:

| Campo             | Valor                          |
|-------------------|--------------------------------|
| Root Directory    | `/` (raiz del monorepo)       |
| Dockerfile Path   | `./Dockerfile`                |
| Start Command     | *(vacio, usar ENTRYPOINT)*    |

### 4.3 Variables de entorno

Ir a la pestaña **"Variables"** y agregar:

```env
SPRING_DATASOURCE_URL=${{Postgres.DATABASE_URL}}
SPRING_DATASOURCE_USERNAME=${{Postgres.PGUSER}}
SPRING_DATASOURCE_PASSWORD=${{Postgres.PGPASSWORD}}
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver
SPRING_JPA_HIBERNATE_DDL_AUTO=validate
SERVER_PORT=${PORT}
JWT_SECRET=<generar-clave-base64-de-44-o-mas-caracteres>
JWT_EXPIRATION_MS=86400000
JAVA_VERSION=17
```

> **Nota sobre JWT_SECRET:** Generar una clave segura:
> ```bash
> openssl rand -base64 48
> ```

### 4.4 Base de datos (schema + data)

Railway NO ejecuta automaticamente los scripts SQL. Necesitas inicializar la base de datos manualmente:

**Opcion A: Railway CLI**
```bash
# Instalar Railway CLI
npm install -g @railway/cli

# Login
railway login

# Conectar al proyecto
railway link

# Conectar a la BD
railway connect postgres

# Dentro de psql, ejecutar:
\i db/schema.sql
\i db/data.sql
```

**Opcion B: Web Console**
1. Ir al servicio PostgreSQL en Railway.
2. Click **"Data"** → pestaña **"Query"**.
3. Pegar y ejecutar el contenido de `db/schema.sql`.
4. Pegar y ejecutar el contenido de `db/data.sql`.

---

## Paso 5: Configurar servicio Frontend

### 5.1 Crear el servicio

1. Click **"+ New"** → **"GitHub Repo"**.
2. Seleccionar el mismo repositorio.
3. Configurar el root directory a `frontend`.

### 5.2 Configuracion

| Campo             | Valor                          |
|-------------------|--------------------------------|
| Root Directory    | `frontend`                    |
| Dockerfile Path   | `./Dockerfile`                |
| Start Command     | *(vacio)*                     |

### 5.3 Variables de entorno

```env
NGINX_BACKEND_URL=${{backend.RAILWAY_PUBLIC_DOMAIN}}
```

> **Nota:** `${{backend.RAILWAY_PUBLIC_DOMAIN}}` es la URL publica del servicio backend en Railway. Si el servicio backend se llama "backend", esta variable se resuelve automaticamente.

---

## Paso 6: Generar dominios publicos

### Backend
1. Ir al servicio backend → **"Settings"** → **"Networking"**.
2. Click **"Generate Domain"**.
3. Anotar la URL generada (ej: `backend.up.railway.app`).

### Frontend
1. Ir al servicio frontend → **"Settings"** → **"Networking"**.
2. Click **"Generate Domain"**.
3. Anotar la URL generada (ej: `frontend.up.railway.app`).

---

## Paso 7: Verificar el despliegue

1. Abrir la URL del frontend en el navegador.
2. Navegar a la pagina de login.
3. Usar las credenciales de prueba:
   - Email: `cliente.demo@carvajal.com`
   - Password: `carvajal123`
4. Verificar que el catalogo de productos carga correctamente.
5. Probar agregar un producto a la lista de deseos.

### Troubleshooting

| Problema                          | Solucion                                          |
|-----------------------------------|---------------------------------------------------|
| Backend no inicia                 | Verificar variables de entorno, revisar logs       |
| Error de conexion a BD            | Verificar que PostgreSQL esta corriendo y las credenciales son correctas |
| Frontend no carga                 | Verificar build logs, revisar Dockerfile frontend  |
| API no responde desde frontend    | Verificar nginx.conf proxy, URL del backend        |
| Error 403/401 en wishlist         | Verificar JWT_SECRET y que el token se envia correctamente |

### Ver logs

```bash
# Railway CLI
railway logs

# O desde la web: click en el servicio → pestaña "Deployments" → ver logs
```

---

## Estructura de servicios en Railway

```
┌─────────────────────────────────────────┐
│           Proyecto Railway              │
│                                         │
│  ┌──────────┐  ┌──────────┐  ┌───────┐ │
│  │ Frontend │  │ Backend  │  │ Postgres│ │
│  │ (nginx)  │──│ (Java 17)│──│ (PG 15)│ │
│  │ :4200→80 │  │ :8080    │  │ :5432  │ │
│  └──────────┘  └──────────┘  └───────┘ │
│       │              │                  │
│       └── /api/* ────┘                  │
│              (proxy nginx)              │
└─────────────────────────────────────────┘
```

---

## Variables de entorno - Resumen

### Backend

| Variable                          | Referencia Railway            | Default local               |
|-----------------------------------|-------------------------------|-----------------------------|
| `SPRING_DATASOURCE_URL`           | `${{Postgres.DATABASE_URL}}`  | `jdbc:postgresql://...`     |
| `SPRING_DATASOURCE_USERNAME`      | `${{Postgres.PGUSER}}`        | `carvajal`                  |
| `SPRING_DATASOURCE_PASSWORD`      | `${{Postgres.PGPASSWORD}}`    | `carvajal123`               |
| `SPRING_JPA_HIBERNATE_DDL_AUTO`   | `validate`                    | `validate`                  |
| `SERVER_PORT`                     | `${PORT}`                     | `8080`                      |
| `JWT_SECRET`                      | *(generar)*                   | *(clave Base64 existente)*  |
| `JWT_EXPIRATION_MS`               | `86400000`                    | `86400000`                  |

### Frontend

| Variable              | Referencia Railway                    |
|-----------------------|---------------------------------------|
| `NGINX_BACKEND_URL`   | `${{backend.RAILWAY_PUBLIC_DOMAIN}}`  |

---

## Railway CLI (opcional)

```bash
# Instalar
npm install -g @railway/cli

# Login
railway login

# Conectar al proyecto
railway link

# Ver logs
railway logs

# Variables de entorno
railway variables

# Variables de entorno con secrets
railway variables set JWT_SECRET="tu-clave-segura"

# Redesplegar
railway up

# Conectar a la BD
railway connect postgres
```
