# SKILL: Backend Django – SGE

> Skill para Claude Code. Leelo completo antes de generar cualquier código backend.

---

## Setup Inicial del Proyecto Django

```bash
# Crear entorno virtual e instalar dependencias
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

pip install django djangorestframework djangorestframework-simplejwt \
    django-cors-headers python-decouple Pillow psycopg2-binary \
    openpyxl reportlab pytest-django factory-boy

# Crear proyecto
django-admin startproject config .
python manage.py startapp authentication
python manage.py startapp usuarios
python manage.py startapp emprendedores
python manage.py startapp emprendimientos
python manage.py startapp eventos
python manage.py startapp dashboard
python manage.py startapp reportes
python manage.py startapp auditoria
```

---

## Settings Base (config/settings/base.py)

```python
from decouple import config

SECRET_KEY = config('SECRET_KEY')
DEBUG = config('DEBUG', cast=bool, default=False)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', cast=lambda v: [s.strip() for s in v.split(',')])

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    # Apps SGE
    'apps.authentication',
    'apps.usuarios',
    'apps.emprendedores',
    'apps.emprendimientos',
    'apps.eventos',
    'apps.dashboard',
    'apps.reportes',
    'apps.auditoria',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # MUST be first
    'django.middleware.security.SecurityMiddleware',
    # ... resto de middleware
]

AUTH_USER_MODEL = 'usuarios.CustomUser'

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

from datetime import timedelta
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
}

CORS_ALLOWED_ORIGINS = config('CORS_ALLOWED_ORIGINS', cast=lambda v: [s.strip() for s in v.split(',')])

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME'),
        'USER': config('DB_USER'),
        'PASSWORD': config('DB_PASSWORD'),
        'HOST': config('DB_HOST', default='localhost'),
        'PORT': config('DB_PORT', default='5432'),
    }
}

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
```

---

## Patrón de Modelo con Auditoría

Todos los modelos principales heredan de este modelo base:

```python
# apps/core/models.py
from django.db import models
from django.conf import settings

class AuditModel(models.Model):
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='%(class)s_created'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```

---

## Patrón de Serializer

```python
# Ejemplo: apps/emprendedores/serializers.py
from rest_framework import serializers
from .models import Emprendedor

class EmprendedorSerializer(serializers.ModelSerializer):
    created_by_nombre = serializers.CharField(source='created_by.get_full_name', read_only=True)

    class Meta:
        model = Emprendedor
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def create(self, validated_data):
        # Siempre asignar el usuario autenticado como creador
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)
```

---

## Patrón de ViewSet

```python
# apps/emprendedores/views.py
from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Emprendedor
from .serializers import EmprendedorSerializer

class EmprendedorViewSet(viewsets.ModelViewSet):
    queryset = Emprendedor.objects.select_related('created_by', 'categoria').all()
    serializer_class = EmprendedorSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categoria']
    search_fields = ['nombre', 'documento', 'email']
    ordering_fields = ['nombre', 'created_at']
    ordering = ['-created_at']
```

---

## Patrón de URLs con Router

```python
# apps/emprendedores/urls.py
from rest_framework.routers import DefaultRouter
from .views import EmprendedorViewSet

router = DefaultRouter()
router.register('emprendedores', EmprendedorViewSet, basename='emprendedor')
urlpatterns = router.urls

# config/urls.py
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('api/', include('apps.emprendedores.urls')),
    path('api/', include('apps.emprendimientos.urls')),
    path('api/', include('apps.eventos.urls')),
    path('api/auth/', include('apps.authentication.urls')),
    path('api/', include('apps.dashboard.urls')),
    path('api/', include('apps.auditoria.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

---

## Autenticación JWT

```python
# apps/authentication/views.py
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Claims adicionales en el token
        token['nombre'] = user.get_full_name()
        token['rol'] = user.rol
        return token

class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
```

```python
# apps/authentication/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import LoginView

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
```

---

## Auditoría con Signals

```python
# apps/auditoria/signals.py
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.contrib.contenttypes.models import ContentType
from .models import Bitacora
# Importar modelos a auditar
from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Emprendimiento
from apps.eventos.models import Evento

MODELOS_AUDITADOS = [Emprendedor, Emprendimiento, Evento]

def registrar_accion(sender, instance, accion, **kwargs):
    usuario = getattr(instance, '_usuario_actual', None)
    if usuario:
        Bitacora.objects.create(
            usuario=usuario,
            accion=accion,
            entidad=sender.__name__,
            entidad_id=instance.pk,
            descripcion=f'{accion} en {sender.__name__} id={instance.pk}'
        )

for modelo in MODELOS_AUDITADOS:
    post_save.connect(
        lambda sender, instance, created, **kw: registrar_accion(sender, instance, 'CREAR' if created else 'EDITAR', **kw),
        sender=modelo
    )
    post_delete.connect(
        lambda sender, instance, **kw: registrar_accion(sender, instance, 'ELIMINAR', **kw),
        sender=modelo
    )
```

```python
# En el serializer/view, asignar el usuario antes de guardar:
def perform_create(self, serializer):
    instance = serializer.save(created_by=self.request.user)
    instance._usuario_actual = self.request.user
    instance.save()
```

---

## Reporte Excel con openpyxl

```python
# apps/reportes/views.py
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from django.http import HttpResponse
from rest_framework.decorators import api_view
from apps.eventos.models import Evento

ROJO_UNILLANOS = 'C8102E'
BLANCO = 'FFFFFF'
GRIS_CLARO = 'F5F5F5'

@api_view(['GET'])
def reporte_evento_excel(request, evento_id):
    evento = Evento.objects.prefetch_related('emprendimientos').get(pk=evento_id)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f'Evento {evento.nombre[:20]}'

    # Header con colores Unillanos
    ws['A1'] = f'Asistentes al Evento: {evento.nombre}'
    ws['A1'].font = Font(bold=True, size=14, color=BLANCO)
    ws['A1'].fill = PatternFill('solid', fgColor=ROJO_UNILLANOS)
    ws.merge_cells('A1:E1')

    headers = ['#', 'Nombre', 'Emprendedor', 'Categoría', 'Etapa']
    for col, header in enumerate(headers, 1):
        cell = ws.cell(row=2, column=col, value=header)
        cell.font = Font(bold=True, color=BLANCO)
        cell.fill = PatternFill('solid', fgColor='9B0E24')

    for i, emp in enumerate(evento.emprendimientos.select_related('emprendedor', 'categoria', 'etapa').all(), 1):
        fila = i + 2
        ws.cell(row=fila, column=1, value=i)
        ws.cell(row=fila, column=2, value=emp.nombre)
        ws.cell(row=fila, column=3, value=emp.emprendedor.nombre)
        ws.cell(row=fila, column=4, value=emp.categoria.nombre if emp.categoria else '')
        ws.cell(row=fila, column=5, value=emp.etapa.nombre if emp.etapa else '')
        if i % 2 == 0:
            for col in range(1, 6):
                ws.cell(row=fila, column=col).fill = PatternFill('solid', fgColor=GRIS_CLARO)

    for col in ws.columns:
        ws.column_dimensions[col[0].column_letter].width = 25

    response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    response['Content-Disposition'] = f'attachment; filename="evento_{evento_id}_asistentes.xlsx"'
    wb.save(response)
    return response
```

---

## Reporte PDF con reportlab

```python
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from django.http import HttpResponse
import io

ROJO_UNILLANOS = colors.HexColor('#C8102E')

@api_view(['GET'])
def reporte_evento_pdf(request, evento_id):
    evento = Evento.objects.prefetch_related('emprendimientos').get(pk=evento_id)
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = []
    styles = getSampleStyleSheet()

    elements.append(Paragraph(f'<b>Evento: {evento.nombre}</b>', styles['Title']))
    elements.append(Paragraph(f'Fecha: {evento.fecha} | Lugar: {evento.lugar}', styles['Normal']))
    elements.append(Spacer(1, 20))

    data = [['#', 'Emprendimiento', 'Emprendedor', 'Categoría', 'Etapa']]
    for i, emp in enumerate(evento.emprendimientos.select_related('emprendedor', 'categoria', 'etapa').all(), 1):
        data.append([str(i), emp.nombre, emp.emprendedor.nombre,
                     emp.categoria.nombre if emp.categoria else '', emp.etapa.nombre if emp.etapa else ''])

    table = Table(data, colWidths=[30, 150, 150, 100, 100])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), ROJO_UNILLANOS),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F5F5F5')]),
        ('GRID', (0,0), (-1,-1), 0.5, colors.grey),
    ]))
    elements.append(table)
    doc.build(elements)

    response = HttpResponse(content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="evento_{evento_id}_asistentes.pdf"'
    response.write(buffer.getvalue())
    return response
```

---

## Dashboard con agregados

```python
# apps/dashboard/views.py
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Count
from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Emprendimiento
from apps.eventos.models import Evento

@api_view(['GET'])
def dashboard_stats(request):
    return Response({
        'total_emprendedores': Emprendedor.objects.count(),
        'total_emprendimientos': Emprendimiento.objects.count(),
        'total_eventos': Evento.objects.count(),
        'por_categoria': list(
            Emprendimiento.objects
            .values('categoria__nombre')
            .annotate(total=Count('id'))
            .order_by('-total')
        ),
        'por_etapa': list(
            Emprendimiento.objects
            .values('etapa__nombre')
            .annotate(total=Count('id'))
            .order_by('-total')
        ),
    })
```

---

## Pruebas con pytest-django

```python
# pytest.ini
[pytest]
DJANGO_SETTINGS_MODULE = config.settings.development
python_files = tests/*.py
python_classes = Test*
python_functions = test_*

# tests/test_emprendedores.py
import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def usuario_autenticado(db):
    user = User.objects.create_user(username='actor@test.com', password='Test1234!', rol='actor')
    return user

@pytest.mark.django_db
def test_crear_emprendedor(api_client, usuario_autenticado):
    api_client.force_authenticate(user=usuario_autenticado)
    data = {'nombre': 'Test Emp', 'documento': '123456', 'email': 'emp@test.com', 'telefono': '300000'}
    response = api_client.post('/api/emprendedores/', data)
    assert response.status_code == 201
    assert response.data['created_by'] == usuario_autenticado.id
```

---

## Checklist Backend por Sprint

### Sprint 1
- [ ] CustomUser con roles (admin/actor)
- [ ] JWT login/logout/refresh
- [ ] Recuperar/cambiar contraseña
- [ ] CRUD usuarios (solo admin)
- [ ] Desactivar usuario (soft delete)
- [ ] `.env` configurado con python-decouple

### Sprint 2
- [ ] Modelos: Emprendedor, Emprendimiento, Evento, Categoria, Etapa
- [ ] Relación N:N Evento-Emprendimiento con tabla intermedia
- [ ] Upload de logo (ImageField)
- [ ] select_related/prefetch_related en todos los querysets
- [ ] Signals de auditoría conectados

### Sprint 3
- [ ] Filtros por categoría y búsqueda por nombre (icontains)
- [ ] Paginación PageNumberPagination (20 por página)
- [ ] Endpoint hoja-vida con prefetch completo

### Sprint 4
- [ ] Dashboard con agregados (Count, annotate)
- [ ] Reporte Excel con openpyxl + colores Unillanos
- [ ] Reporte PDF con reportlab + colores Unillanos
- [ ] Vista de Bitácora paginada
- [ ] Cobertura de pruebas ≥ 70%
