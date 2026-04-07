# Changelog – 2026-04-03
**SGE · Universidad de los Llanos**

---

## Sprint 1 — Autenticación + Usuarios + Setup

### Backend

#### Setup del proyecto
- Estructura Django 5.x con settings split: `base.py / development.py / production.py`
- `python-decouple` + `.env.example` — sin secrets hardcodeados
- PostgreSQL 15 como base de datos
- `rest_framework_simplejwt` con token blacklist activado
- `django-filter` para filtros en querysets

#### CustomUser (`apps/usuarios/`)
- Extiende `AbstractUser` con campos `rol` (admin/actor), `activo`, `telefono`
- `activo` se sincroniza automáticamente con `is_active` en el método `save()`
- Soft delete: DELETE físico bloqueado (HTTP 405), solo `/desactivar/` (PATCH)

#### Autenticación JWT (`apps/authentication/`)
- Login con claims personalizados (`nombre`, `rol`, `email`) en el token
- Logout con blacklist del refresh token
- Recuperar contraseña vía email usando `PasswordResetTokenGenerator` de Django
- Resetear contraseña con UID + token firmado
- Cambiar contraseña validando la contraseña actual
- Todos los endpoints de contraseña no revelan si el email existe

#### CRUD Usuarios (solo admin)
- `IsAdminRol` — permiso personalizado (`rol == 'admin'`)
- Acciones extra: `PATCH /usuarios/{id}/desactivar/` y `PATCH /usuarios/{id}/activar/`
- Serializers separados para crear, actualizar y listar

#### Infraestructura base
- `AuditModel` abstracto en `apps/core/models.py` (`created_by`, `created_at`, `updated_at`)
- `Bitacora` stub en `apps/auditoria/models.py` (signals completos en Sprint 4)
- Stubs vacíos creados para: `emprendedores`, `emprendimientos`, `eventos`, `dashboard`, `reportes`

#### Pruebas (`tests/`)
- `test_auth.py` — 9 tests: login, logout, refresh, forgot/reset/change password
- `test_usuarios.py` — 8 tests: permisos por rol, CRUD, soft delete, DELETE bloqueado

### Frontend

#### Setup
- React 18 + Vite 6 + Tailwind CSS 3
- `tailwind.config.js` con tema Unillanos completo
- Clases globales en `index.css`: `.btn-primary`, `.btn-secondary`, `.card`, `.input-base`, `.badge-*`

#### Auth
- `Login.jsx` — React Hook Form + Yup, manejo de errores por campo
- `RecuperarContrasena.jsx` — no revela si el email existe
- `ResetContrasena.jsx` — lee `uid/token` de los params de URL

#### Estado global
- `authStore.js` — Zustand + persist en localStorage (`accessToken`, `refreshToken`, `usuario`)
- `useAuth.js` — hook con `handleLogin` y `handleLogout`

#### Axios
- Interceptor request: añade `Authorization: Bearer`
- Interceptor response: refresh automático al 401, logout si el refresh falla

#### Layout
- `PrivateRoute.jsx` — redirige a `/login` sin token; prop `soloAdmin` para admin-only
- `Sidebar.jsx` — colores Unillanos, menú filtrado por rol, logout
- `Header.jsx` — título dinámico por ruta, avatar con inicial del usuario

#### Gestión de Usuarios (solo admin)
- `GestionUsuarios.jsx` — tabla, modal crear, modal editar, confirmar activar/desactivar

### DevOps
| Archivo | Descripción |
|---|---|
| `docker/Dockerfile.backend` | Python 3.12 slim + gunicorn (producción) |
| `docker/Dockerfile.frontend.dev` | Node 20 alpine + `npm run dev` (desarrollo) |
| `docker/Dockerfile.frontend` | Multi-stage build estático + nginx (producción) |
| `docker/nginx.conf` | Proxy `/api/` → backend, SPA fallback, `/media/` |
| `docker-compose.yml` | Dev: makemigrations + migrate + runserver + Vite HMR |
| `docker-compose.prod.yml` | Prod: gunicorn + nginx + collectstatic |
| `azure-pipelines.yml` | 4 stages: pytest → vitest+build → docker push → deploy |
| `.gitignore` | Python, Node, Django, Docker |

#### Fixes aplicados durante el día
- `nginx.conf` movido a `frontend/nginx.conf` — el build context de frontend no incluye `docker/`
- `Dockerfile.frontend` línea `COPY docker/nginx.conf` → `COPY nginx.conf`
- `version: '3.9'` eliminado de ambos docker-compose (obsoleto en Compose v5)
- `Dockerfile.frontend.dev` creado con Node.js — la imagen nginx de producción no tiene npm
- `frontend/package-lock.json` generado con `npm install` y commiteado
- `apps/auditoria/migrations/__init__.py` creado para que `makemigrations` detecte el app
- docker-compose actualizado para correr `makemigrations` antes de `migrate`

---

## Sprint 2 — Emprendedores + Emprendimientos + Eventos + Auditoría

### Backend

#### `apps/core/mixins.py`
- `AuditViewMixin` — registra en `Bitacora` en `perform_create`, `perform_update` y `perform_destroy`
- Más limpio que signals: no requiere `_usuario_actual` ni doble `save()`

#### `apps/emprendedores/`
- Modelo `Emprendedor`: `nombre`, `documento` (unique), `email`, `telefono` + AuditModel
- ViewSet con búsqueda por `nombre`, `documento`, `email`
- `select_related('created_by')` en todos los querysets

#### `apps/emprendimientos/`
- Modelo `Categoria`: `nombre` (unique)
- Modelo `Etapa`: `nombre` (unique), `orden`
- Modelo `Emprendimiento`: FK a `Emprendedor`, `Categoria`, `Etapa` + `logo` (ImageField `upload_to='logos/'`) + AuditModel
- `CategoriaViewSet` y `EtapaViewSet` — read-only, sin paginación
- `EmprendimientoViewSet` — filtros por `categoria`, `etapa`, `emprendedor` + búsqueda por nombre

#### `apps/eventos/`
- Modelo `Evento`: `nombre`, `fecha`, `lugar`, `descripcion` + AuditModel
- Modelo `EventoEmprendimiento` (tabla intermedia): `evento`, `emprendimiento`, `vinculado_por`, `vinculado_at`
  - `unique_together = [['evento', 'emprendimiento']]` — no permite duplicados
- Acción `POST /api/eventos/{id}/emprendimientos/` — vincula lista de IDs con `get_or_create`
- Acción `DELETE /api/eventos/{id}/emprendimientos/{emp_id}/` — desvincula
- Acciones `reporte/excel` y `reporte/pdf` retornan HTTP 501 (implementadas en Sprint 4)
- `prefetch_related` completo en el queryset del ViewSet

#### `config/urls.py`
- Registrados: `/api/emprendedores/`, `/api/emprendimientos/`, `/api/categorias/`, `/api/etapas/`, `/api/eventos/`

#### Pruebas
- `test_emprendedores.py` — 6 tests: CRUD, documento único, búsqueda, auditoría en crear/eliminar
- `test_emprendimientos.py` — 4 tests: catálogos, crear con FK, filtro por categoría
- `test_eventos.py` — 4 tests: crear evento, vincular, ID inexistente 400, idempotencia de vinculación

### Frontend

#### Componentes UI
- `Table.jsx` — wrapper TanStack Table reutilizable: columnas configurables, paginación, estado vacío, loading spinner

#### APIs
- `src/api/emprendedores.js` — CRUD
- `src/api/emprendimientos.js` — CRUD + `multipart/form-data` para logo
- `src/api/eventos.js` — CRUD + vincular/desvincular emprendimientos
- `src/api/catalogos.js` — categorías, etapas, todos los emprendedores

#### Páginas
- `ListaEmprendedores.jsx` — tabla paginada, búsqueda, modal crear/editar, confirmar eliminar
- `ListaEmprendimientos.jsx` — filtro por categoría + búsqueda, logo en tabla, modal crear/editar
- `FormEmprendimiento.jsx` — selects de emprendedor/categoría/etapa cargados desde API, upload de logo con preview instantáneo (`URL.createObjectURL`)
- `ListaEventos.jsx` — badge con # emprendimientos vinculados, botón Vincular
- `FormEvento.jsx` — formulario con date input
- `VincularEmprendimientos.jsx` — modal con checkboxes, emprendimientos ya vinculados marcados y deshabilitados

#### `App.jsx`
- Rutas agregadas: `/emprendedores`, `/emprendimientos`, `/eventos`

---

## Estado al final del día

### Contenedores corriendo
```
siem-backend-1    → http://localhost:8000/api
siem-frontend-1   → http://localhost:5173
siem-db-1         → localhost:5432
```

### Migraciones aplicadas
- `usuarios.0001_initial` ✅
- `auditoria.0001_initial` ✅
- `token_blacklist` (SimpleJWT) ✅

### Pendiente para próximas sesiones
- **Sprint 2 (continuar):** Migraciones de `emprendedores`, `emprendimientos`, `eventos` (se generan automáticamente con `makemigrations` en docker-compose)
- **Sprint 3:** Filtros avanzados, paginación server-side, Hoja de Vida del emprendimiento
- **Sprint 4:** Dashboard con Recharts, reportes Excel/PDF con openpyxl/reportlab, signals de auditoría completos, CI/CD Azure Pipelines

### Comando para levantar
```bash
cd /home/javic/Documents/projects/SIEM
docker compose down -v && docker compose up --build
```
