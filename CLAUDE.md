# SGE – Sistema de Gestión de Emprendedores
**Universidad de los Llanos · Villavicencio, Meta, Colombia**
Gobernación del Meta · Secretaría de Competitividad y TIC – Fase 1

---

## Contexto del Proyecto

El SGE es una aplicación web para centralizar el registro, seguimiento y análisis del ecosistema emprendedor del departamento del Meta. Reemplaza hojas de cálculo dispersas con un sistema auditable, con reportes y dashboard en tiempo real.

**Actores del sistema:**
- **Actor** (funcionario de la Secretaría): acceso general al sistema
- **Administrador**: gestión de cuentas de usuarios

---

## Stack Tecnológico

### Backend
- **Framework:** Django 5.x + Django REST Framework (DRF)
- **Autenticación:** djangorestframework-simplejwt (JWT)
- **Base de datos:** PostgreSQL 15+
- **ORM:** Django ORM con migraciones
- **Validaciones:** Django Serializers + validators
- **Auditoría:** Django signals (post_save / post_delete) → tabla `Bitacora`
- **Reportes Excel:** openpyxl
- **Reportes PDF:** reportlab
- **CORS:** django-cors-headers
- **Variables de entorno:** python-decouple
- **Pruebas:** pytest-django
- **Contenedor:** Docker + docker-compose

### Frontend
- **Framework:** React 18 + Vite
- **Routing:** React Router v6
- **Estado global:** Zustand
- **HTTP Client:** Axios con interceptores JWT
- **Estilos:** Tailwind CSS con tema Unillanos
- **Componentes UI:** shadcn/ui
- **Formularios:** React Hook Form + Yup
- **Tablas:** TanStack Table v8
- **Gráficas:** Recharts
- **Notificaciones:** react-hot-toast
- **Pruebas:** Vitest + React Testing Library

### DevOps
- **Control de versiones:** Git + Azure DevOps Repos
- **CI/CD:** Azure Pipelines
- **Contenedores:** Docker + docker-compose
- **Despliegue:** Nginx + Gunicorn (o Azure App Service)

---

## Colores Institucionales – Unillanos

```
Rojo institucional:  #C8102E  (color principal, logo, encabezados)
Blanco:              #FFFFFF  (fondos, texto sobre rojo)
Gris web:            #333333  (texto principal, gris al 80% del negro)
Gris claro:          #F5F5F5  (fondos de sección)
Negro:               #1A1A1A  (texto secundario)
```

**Uso en Tailwind CSS:**
```js
// tailwind.config.js
colors: {
  unillanos: {
    rojo:       '#C8102E',
    rojoOscuro: '#9B0E24',
    rojoClaro:  '#E8354F',
    gris:       '#333333',
    grisClaro:  '#F5F5F5',
  }
}
```

---

## Estructura del Proyecto

```
sge/
├── backend/                  # Django project
│   ├── config/               # Settings, URLs, WSGI
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── apps/
│   │   ├── authentication/   # Login, JWT, recuperar contraseña
│   │   ├── usuarios/         # CustomUser, roles
│   │   ├── emprendedores/    # Modelo Emprendedor
│   │   ├── emprendimientos/  # Modelo Emprendimiento + logo
│   │   ├── eventos/          # Modelo Evento + vinculación
│   │   ├── dashboard/        # Estadísticas agregadas
│   │   ├── reportes/         # Excel + PDF
│   │   └── auditoria/        # Bitácora, signals
│   ├── manage.py
│   └── requirements.txt
├── frontend/                 # React + Vite project
│   ├── src/
│   │   ├── api/              # Axios instances y endpoints
│   │   ├── components/       # Componentes reutilizables
│   │   ├── pages/            # Páginas por módulo
│   │   ├── store/            # Zustand stores
│   │   ├── hooks/            # Custom hooks
│   │   └── utils/            # Helpers
│   ├── index.html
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

## Modelos de Datos (Django)

### CustomUser
```python
class CustomUser(AbstractUser):
    rol = models.CharField(choices=[('admin','Administrador'),('actor','Actor')])
    activo = models.BooleanField(default=True)
    telefono = models.CharField(max_length=20, blank=True)
```

### Emprendedor
```python
class Emprendedor(models.Model):
    nombre = models.CharField(max_length=200)
    documento = models.CharField(max_length=20, unique=True)
    email = models.EmailField()
    telefono = models.CharField(max_length=20)
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### Emprendimiento
```python
class Emprendimiento(models.Model):
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    emprendedor = models.ForeignKey(Emprendedor, on_delete=models.CASCADE)
    categoria = models.ForeignKey(Categoria, on_delete=models.SET_NULL, null=True)
    etapa = models.ForeignKey(Etapa, on_delete=models.SET_NULL, null=True)
    logo = models.ImageField(upload_to='logos/', blank=True, null=True)
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### Evento
```python
class Evento(models.Model):
    nombre = models.CharField(max_length=200)
    fecha = models.DateField()
    lugar = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True)
    emprendimientos = models.ManyToManyField(Emprendimiento, through='EventoEmprendimiento')
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

### Bitacora (Auditoría)
```python
class Bitacora(models.Model):
    usuario = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    accion = models.CharField(choices=[('CREAR','Crear'),('EDITAR','Editar'),('ELIMINAR','Eliminar')])
    entidad = models.CharField(max_length=100)
    entidad_id = models.IntegerField()
    descripcion = models.TextField(blank=True)
    fecha = models.DateTimeField(auto_now_add=True)
```

---

## Endpoints API (DRF)

```
POST   /api/auth/login/
POST   /api/auth/logout/
POST   /api/auth/token/refresh/
POST   /api/auth/forgot-password/
POST   /api/auth/reset-password/
PUT    /api/auth/change-password/

GET    /api/usuarios/
POST   /api/usuarios/
GET    /api/usuarios/{id}/
PUT    /api/usuarios/{id}/
PATCH  /api/usuarios/{id}/desactivar/

GET    /api/emprendedores/
POST   /api/emprendedores/
GET    /api/emprendedores/{id}/
PUT    /api/emprendedores/{id}/
DELETE /api/emprendedores/{id}/

GET    /api/emprendimientos/          ?categoria_id=&nombre=&page=
POST   /api/emprendimientos/          (multipart/form-data con logo)
GET    /api/emprendimientos/{id}/
PUT    /api/emprendimientos/{id}/
DELETE /api/emprendimientos/{id}/
GET    /api/emprendimientos/{id}/hoja-vida/

GET    /api/eventos/
POST   /api/eventos/
GET    /api/eventos/{id}/
PUT    /api/eventos/{id}/
DELETE /api/eventos/{id}/
POST   /api/eventos/{id}/emprendimientos/   (vincular lista de IDs)
GET    /api/eventos/{id}/reporte/excel/
GET    /api/eventos/{id}/reporte/pdf/

GET    /api/dashboard/stats/
GET    /api/auditoria/

GET    /api/categorias/
GET    /api/etapas/
```

---

## Sprints en Azure DevOps

| Sprint | Épica | Story Points | Duración |
|--------|-------|-------------|----------|
| Sprint 1 | Autenticación + Usuarios + Setup | 21 SP | 2 semanas |
| Sprint 2 | Emprendedores + Emprendimientos + Eventos + Vinculación | 40 SP | 2 semanas |
| Sprint 3 | Búsqueda + Filtros + Hoja de Vida + QA | 24 SP | 2 semanas |
| Sprint 4 | Dashboard + Reportes + Auditoría + CI/CD + Docs | 36 SP | 2 semanas |
| **Total** | | **121 SP** | **8 semanas** |

---

## Reglas Generales para Claude Code

1. **Siempre** usar los colores institucionales Unillanos (rojo #C8102E, gris #333333) en cualquier componente visual.
2. **Nunca** eliminar registros físicamente — usar soft delete (`activo=False`) en usuarios.
3. **Siempre** registrar `created_by` con el usuario autenticado (`request.user`) al crear cualquier entidad.
4. **Siempre** registrar en `Bitacora` al crear, editar o eliminar entidades principales (via signals).
5. **Siempre** proteger endpoints con `IsAuthenticated`. Endpoints de admin con `IsAdminUser`.
6. **Siempre** usar `select_related` y `prefetch_related` para evitar queries N+1.
7. **Nunca** hardcodear secrets — usar `python-decouple` con archivo `.env`.
8. Las contraseñas deben cumplir con el hasheado de Django (`PBKDF2`).
9. El frontend debe manejar el refresh automático del JWT con interceptores Axios.
10. Toda respuesta de error de validación debe incluir el campo específico que falló (HTTP 400).

---

## Referencias de Skills

- `SKILL-backend.md` → Guía detallada para desarrollo Django/DRF
- `SKILL-frontend.md` → Guía detallada para desarrollo React/Vite
- `SKILL-fullstack.md` → Integración Django + React, Docker, CI/CD
