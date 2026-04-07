import pytest
from django.contrib.auth import get_user_model
from apps.auditoria.models import Bitacora
from apps.emprendedores.models import Emprendedor

User = get_user_model()


@pytest.fixture
def registro_bitacora(db, actor):
    return Bitacora.objects.create(
        usuario=actor,
        accion='CREAR',
        entidad='Emprendedor',
        entidad_id=1,
        descripcion='Test de bitácora',
    )


# ──────────────────────────────────────────────
# Permisos
# ──────────────────────────────────────────────

@pytest.mark.django_db
def test_auditoria_requiere_autenticacion(api_client):
    response = api_client.get('/api/auditoria/')
    assert response.status_code == 401


@pytest.mark.django_db
def test_auditoria_actor_prohibido(client_actor, registro_bitacora):
    response = client_actor.get('/api/auditoria/')
    assert response.status_code == 403


@pytest.mark.django_db
def test_auditoria_solo_admin_puede_listar(client_admin, registro_bitacora):
    response = client_admin.get('/api/auditoria/')
    assert response.status_code == 200
    assert response.data['count'] >= 1


# ──────────────────────────────────────────────
# Lectura
# ──────────────────────────────────────────────

@pytest.mark.django_db
def test_auditoria_es_readonly(client_admin):
    response = client_admin.post('/api/auditoria/', {
        'accion': 'CREAR', 'entidad': 'Test', 'entidad_id': 1
    })
    assert response.status_code == 405


@pytest.mark.django_db
def test_auditoria_paginada(client_admin, actor):
    for i in range(5):
        Bitacora.objects.create(
            usuario=actor, accion='CREAR',
            entidad='Emprendedor', entidad_id=i + 1,
        )
    response = client_admin.get('/api/auditoria/')
    assert 'count' in response.data
    assert 'results' in response.data


# ──────────────────────────────────────────────
# Filtros
# ──────────────────────────────────────────────

@pytest.mark.django_db
def test_auditoria_filtrar_por_accion(client_admin, actor):
    Bitacora.objects.create(usuario=actor, accion='CREAR', entidad='Emprendedor', entidad_id=1)
    Bitacora.objects.create(usuario=actor, accion='ELIMINAR', entidad='Emprendedor', entidad_id=1)
    response = client_admin.get('/api/auditoria/?accion=CREAR')
    assert response.status_code == 200
    for item in response.data['results']:
        assert item['accion'] == 'CREAR'


@pytest.mark.django_db
def test_auditoria_filtrar_por_entidad(client_admin, actor):
    Bitacora.objects.create(usuario=actor, accion='CREAR', entidad='Emprendedor', entidad_id=1)
    Bitacora.objects.create(usuario=actor, accion='CREAR', entidad='Evento', entidad_id=1)
    response = client_admin.get('/api/auditoria/?entidad=Emprendedor')
    assert response.status_code == 200
    for item in response.data['results']:
        assert item['entidad'] == 'Emprendedor'


# ──────────────────────────────────────────────
# Creación automática via AuditViewMixin
# ──────────────────────────────────────────────

@pytest.mark.django_db
def test_crear_emprendedor_registra_en_bitacora(client_actor, client_admin):
    client_actor.post('/api/emprendedores/', {
        'nombre': 'Prueba', 'documento': '99999',
        'email': 'p@t.com', 'telefono': '300',
    })
    response = client_admin.get('/api/auditoria/?accion=CREAR&entidad=Emprendedor')
    assert response.data['count'] >= 1


@pytest.mark.django_db
def test_eliminar_emprendedor_registra_en_bitacora(db, client_actor, client_admin, actor):
    emp = Emprendedor.objects.create(
        nombre='Para eliminar', documento='77777',
        email='del@t.com', telefono='300', created_by=actor
    )
    client_actor.delete(f'/api/emprendedores/{emp.id}/')
    response = client_admin.get('/api/auditoria/?accion=ELIMINAR')
    assert response.data['count'] >= 1
