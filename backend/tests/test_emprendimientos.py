import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Categoria, Etapa, Emprendimiento

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def actor(db):
    return User.objects.create_user(username='actor@test.com', password='Test1234!', rol='actor')


@pytest.fixture
def emprendedor(db, actor):
    return Emprendedor.objects.create(
        nombre='Juan Pérez', documento='12345678',
        email='juan@test.com', telefono='300', created_by=actor
    )


@pytest.fixture
def categoria(db):
    return Categoria.objects.create(nombre='Tecnología')


@pytest.fixture
def etapa(db):
    return Etapa.objects.create(nombre='Idea', orden=1)


@pytest.mark.django_db
def test_listar_categorias(api_client, actor, categoria):
    api_client.force_authenticate(user=actor)
    response = api_client.get('/api/categorias/')
    assert response.status_code == 200
    assert len(response.data) >= 1


@pytest.mark.django_db
def test_listar_etapas(api_client, actor, etapa):
    api_client.force_authenticate(user=actor)
    response = api_client.get('/api/etapas/')
    assert response.status_code == 200


@pytest.mark.django_db
def test_crear_emprendimiento(api_client, actor, emprendedor, categoria, etapa):
    api_client.force_authenticate(user=actor)
    response = api_client.post('/api/emprendimientos/', {
        'nombre': 'TechApp',
        'descripcion': 'Una app de tecnología',
        'emprendedor': emprendedor.id,
        'categoria': categoria.id,
        'etapa': etapa.id,
    })
    assert response.status_code == 201
    assert response.data['created_by'] == actor.id


@pytest.mark.django_db
def test_filtrar_por_categoria(api_client, actor, emprendedor, categoria, etapa):
    Emprendimiento.objects.create(
        nombre='TechApp', descripcion='Desc',
        emprendedor=emprendedor, categoria=categoria, etapa=etapa, created_by=actor
    )
    api_client.force_authenticate(user=actor)
    response = api_client.get(f'/api/emprendimientos/?categoria={categoria.id}')
    assert response.status_code == 200
    assert response.data['count'] >= 1
