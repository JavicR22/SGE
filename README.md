# SGE — Sistema de Gestión de Emprendedores

**Universidad de los Llanos · Villavicencio, Meta, Colombia**
Gobernación del Meta · Secretaría de Competitividad y TIC — Fase 1

---

## Descripción

El SGE centraliza el registro, seguimiento y análisis del ecosistema emprendedor del departamento del Meta. Reemplaza hojas de cálculo dispersas con un sistema web auditable, con reportes y dashboard en tiempo real.

**Actores del sistema:**
- **Actor** (funcionario de la Secretaría): acceso general — gestión de emprendedores, emprendimientos y eventos.
- **Administrador**: gestión de cuentas de usuarios + acceso a bitácora de auditoría.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Backend | Django 5.x + Django REST Framework + SimpleJWT |
| Base de datos | PostgreSQL 15+ |
| Frontend | React 18 + Vite + Tailwind CSS |
| Estado global | Zustand |
| Tablas | TanStack Table v8 |
| Gráficas | Recharts |
| Reportes | openpyxl (Excel) + reportlab (PDF) |
| Contenedores | Docker + docker-compose |
| CI/CD | Azure Pipelines |

---

## Estructura del proyecto

```
sge/
├── backend/
│   ├── apps/
│   │   ├── authentication/    # Login, JWT, recuperar contraseña
│   │   ├── usuarios/          # CustomUser, roles (admin / actor)
│   │   ├── emprendedores/     # CRUD emprendedores
│   │   ├── emprendimientos/   # CRUD + logo + hoja de vida
│   │   ├── eventos/           # CRUD + vinculación + reportes Excel/PDF
│   │   ├── dashboard/         # Estadísticas agregadas
│   │   ├── auditoria/         # Bitácora de cambios (solo admin)
│   │   ├── reportes/          # Servicios de generación Excel/PDF
│   │   └── core/              # AuditModel, AuditViewMixin, SGEPagination
│   ├── config/
│   │   └── settings/          # base / development / production
│   ├── tests/                 # pytest-django
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios + interceptores JWT
│   │   ├── components/        # Button, Input, Modal, Table, Spinner...
│   │   ├── pages/             # auth, dashboard, emprendedores, emprendimientos, eventos, auditoria
│   │   ├── store/             # authStore (Zustand + persist)
│   │   ├── hooks/             # useAuth
│   │   └── test/              # Vitest + React Testing Library
│   ├── vite.config.js
│   └── tailwind.config.js
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── nginx.conf
├── docker-compose.yml
├── docker-compose.prod.yml
└── azure-pipelines.yml
```

---

## Requisitos previos

- Docker ≥ 24 y docker-compose ≥ 2
- Node.js 20+ (solo para desarrollo frontend sin Docker)
- Python 3.12+ (solo para desarrollo backend sin Docker)

---

## Configuración rápida (Docker)

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd sge

# 2. Copiar variables de entorno
cp backend/.env.example backend/.env
# Editar backend/.env con tus valores

# 3. Levantar todos los servicios
docker-compose up --build

# 4. En otra terminal: crear superusuario admin
docker-compose exec backend python manage.py createsuperuser
```

La aplicación estará disponible en:
- **Frontend:** http://localhost:5173
- **API:** http://localhost:8000/api/
- **Admin Django:** http://localhost:8000/admin/

---

## Variables de entorno (backend/.env)

```env
SECRET_KEY=cambia-esta-clave-en-produccion
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=sge_db
DB_USER=sge_user
DB_PASSWORD=sge_password
DB_HOST=db
DB_PORT=5432
CORS_ALLOWED_ORIGINS=http://localhost:5173
FRONTEND_URL=http://localhost:5173
DEFAULT_FROM_EMAIL=noreply@sge.unillanos.edu.co
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

---

## Desarrollo local (sin Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # editar con DB local
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## API — Endpoints principales

### Autenticación
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login/` | Login JWT |
| POST | `/api/auth/logout/` | Blacklist del refresh token |
| POST | `/api/auth/token/refresh/` | Renovar access token |
| POST | `/api/auth/forgot-password/` | Enviar email de recuperación |
| POST | `/api/auth/reset-password/` | Restablecer contraseña |
| PUT | `/api/auth/change-password/` | Cambiar contraseña autenticado |

### Recursos principales (requieren JWT)
| Método | Ruta | Descripción |
|---|---|---|
| GET/POST | `/api/emprendedores/` | Listar / crear |
| GET/PUT/DELETE | `/api/emprendedores/{id}/` | Detalle / editar / eliminar |
| GET/POST | `/api/emprendimientos/` | Listar (filtros: categoria, etapa, search) |
| GET | `/api/emprendimientos/{id}/hoja-vida/` | Hoja de vida completa |
| GET/POST | `/api/eventos/` | Listar (filtros: search, fecha_desde, fecha_hasta) |
| POST | `/api/eventos/{id}/emprendimientos/` | Vincular emprendimientos |
| DELETE | `/api/eventos/{id}/emprendimientos/{emp_id}/` | Desvincular |
| GET | `/api/eventos/{id}/reporte/excel/` | Descargar Excel |
| GET | `/api/eventos/{id}/reporte/pdf/` | Descargar PDF |
| GET | `/api/categorias/` | Listado de categorías |
| GET | `/api/etapas/` | Listado de etapas |
| GET | `/api/dashboard/stats/` | Estadísticas para dashboard |

### Solo Administrador
| Método | Ruta | Descripción |
|---|---|---|
| GET/POST | `/api/usuarios/` | Listar / crear usuarios |
| PUT/PATCH | `/api/usuarios/{id}/` | Editar usuario |
| PATCH | `/api/usuarios/{id}/desactivar/` | Soft-delete |
| PATCH | `/api/usuarios/{id}/activar/` | Reactivar |
| GET | `/api/auditoria/` | Bitácora de auditoría |

---

## Colores institucionales

| Color | Hex | Uso |
|---|---|---|
| Rojo institucional | `#C8102E` | Color principal, logo, encabezados |
| Blanco | `#FFFFFF` | Fondos, texto sobre rojo |
| Gris web | `#333333` | Texto principal |
| Gris claro | `#F5F5F5` | Fondos de sección |

---

## Pruebas

### Backend (pytest-django)

```bash
cd backend
pytest                          # todos los tests + cobertura
pytest tests/test_auth.py       # solo autenticación
pytest tests/test_dashboard.py  # solo dashboard
pytest -v --tb=short            # verbose con traceback corto
```

Cobertura mínima requerida: **70 %** (configurada en `pytest.ini`).

Módulos cubiertos:

| Archivo | Qué prueba |
|---|---|
| `tests/test_auth.py` | Login, logout, token refresh, cambio/recuperación de contraseña |
| `tests/test_usuarios.py` | CRUD usuarios, permisos admin, soft-delete, no-DELETE físico |
| `tests/test_emprendedores.py` | CRUD, búsqueda, unicidad documento, bitácora |
| `tests/test_emprendimientos.py` | CRUD, filtros por categoría/etapa, catálogos |
| `tests/test_eventos.py` | CRUD, vincular/desvincular, idempotencia, IDs inválidos |
| `tests/test_hoja_vida.py` | Estructura, datos emprendedor, eventos vinculados, 404 |
| `tests/test_dashboard.py` | Permisos, totales, agrupaciones por categoría/etapa |
| `tests/test_auditoria.py` | Permisos, read-only, filtros, registro automático |

### Frontend (Vitest + React Testing Library)

```bash
cd frontend
npm run test              # modo watch
npm run coverage          # reporte de cobertura
```

| Archivo | Qué prueba |
|---|---|
| `test/components/Button.test.jsx` | Render, click, loading, disabled, variantes |
| `test/components/Spinner.test.jsx` | Tamaños, clases CSS |
| `test/store/authStore.test.js` | login, logout, isAdmin, setTokens |
| `test/pages/Login.test.jsx` | Render, validaciones, textos institucionales |

---

## CI/CD (Azure Pipelines)

El archivo `azure-pipelines.yml` define 4 stages automáticos al hacer push a `main` o `develop`:

| Stage | Qué hace |
|---|---|
| **Backend** | Instala dependencias, corre `pytest` con PostgreSQL de servicio |
| **Frontend** | Instala dependencias, corre `vitest`, ejecuta `vite build` |
| **Docker** | Build & push de imágenes a Azure Container Registry (solo `main`) |
| **Deploy** | Deploy a Azure App Service (solo `main`) |

---

## Despliegue en producción

```bash
# Variables adicionales requeridas en .env para producción
DEBUG=False
SECRET_KEY=<clave-segura-aleatoria>
ALLOWED_HOSTS=sge.unillanos.edu.co,www.sge.unillanos.edu.co
CORS_ALLOWED_ORIGINS=https://sge.unillanos.edu.co
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend

# Levantar con perfil de producción
docker-compose -f docker-compose.prod.yml up -d
```

---

## Sprints completados

| Sprint | Épica | SP | Estado |
|---|---|---|---|
| Sprint 1 | Autenticación + Usuarios + Setup | 21 | ✅ |
| Sprint 2 | Emprendedores + Emprendimientos + Eventos | 40 | ✅ |
| Sprint 3 | Filtros + Paginación + Hoja de Vida | 24 | ✅ |
| Sprint 4 | Dashboard + Reportes + Auditoría + CI/CD | 36 | ✅ |
| **Total** | | **121** | **MVP completado** |

---

## Reglas del sistema

1. **Soft-delete** en usuarios: `activo=False` (nunca DELETE físico).
2. **Auditoría automática**: toda creación, edición o eliminación se registra en `Bitacora` vía `AuditViewMixin`.
3. **JWT automático**: el frontend renueva el `access token` transparentemente vía interceptor Axios.
4. **Permisos**: todos los endpoints requieren `IsAuthenticated`; gestión de usuarios y auditoría requieren `IsAdminRol`.
5. **N+1 evitado**: todos los ViewSets usan `select_related` / `prefetch_related`.
6. **Secretos**: nunca hardcodeados — siempre via `python-decouple` + `.env`.

---

*Desarrollado para la Gobernación del Meta — Secretaría de Competitividad y TIC*
