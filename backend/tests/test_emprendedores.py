import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from apps.emprendedores.models import Emprendedor

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def actor(db):
    return User.objects.create_user(username='actor@test.com', password='Test1234!', rol='actor')


@pytest.fixture
def emprendedor_data():
    return {
        'nombre': 'Juan Pérez',
        'documento': '12345678',
        'email': 'juan@test.com',
        'telefono': '3001234567',
    }


@pytest.mark.django_db
def test_crear_emprendedor(api_client, actor, emprendedor_data):
    api_client.force_authenticate(user=actor)
    response = api_client.post('/api/emprendedores/', emprendedor_data)
    assert response.status_code == 201
    assert response.data['created_by'] == actor.id


@pytest.mark.django_db
def test_crear_emprendedor_registra_bitacora(api_client, actor, emprendedor_data):
    from apps.auditoria.models import Bitacora
    api_client.force_authenticate(user=actor)
    api_client.post('/api/emprendedores/', emprendedor_data)
    assert Bitacora.objects.filter(accion='CREAR', entidad='Emprendedor').exists()


@pytest.mark.django_db
def test_documento_unico(api_client, actor, emprendedor_data):
    api_client.force_authenticate(user=actor)
    api_client.post('/api/emprendedores/', emprendedor_data)
    response = api_client.post('/api/emprendedores/', emprendedor_data)
    assert response.status_code == 400


@pytest.mark.django_db
def test_listar_emprendedores(api_client, actor, emprendedor_data):
    Emprendedor.objects.create(**emprendedor_data, created_by=actor)
    api_client.force_authenticate(user=actor)
    response = api_client.get('/api/emprendedores/')
    assert response.status_code == 200
    assert response.data['count'] >= 1


@pytest.mark.django_db
def test_buscar_emprendedor(api_client, actor, emprendedor_data):
    Emprendedor.objects.create(**emprendedor_data, created_by=actor)
    api_client.force_authenticate(user=actor)
    response = api_client.get('/api/emprendedores/?search=Juan')
    assert response.status_code == 200
    assert response.data['count'] >= 1


@pytest.mark.django_db
def test_eliminar_emprendedor_registra_bitacora(api_client, actor, emprendedor_data):
    from apps.auditoria.models import Bitacora
    emp = Emprendedor.objects.create(**emprendedor_data, created_by=actor)
    api_client.force_authenticate(user=actor)
    api_client.delete(f'/api/emprendedores/{emp.id}/')
    assert Bitacora.objects.filter(accion='ELIMINAR', entidad='Emprendedor').exists()
