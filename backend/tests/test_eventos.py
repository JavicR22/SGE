import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Emprendimiento, Categoria, Etapa
from apps.eventos.models import Evento, EventoEmprendimiento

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
        nombre='Juan', documento='123', email='j@t.com', telefono='300', created_by=actor
    )


@pytest.fixture
def emprendimiento(db, actor, emprendedor):
    cat = Categoria.objects.create(nombre='Tech')
    eta = Etapa.objects.create(nombre='Idea', orden=1)
    return Emprendimiento.objects.create(
        nombre='App', descripcion='Desc',
        emprendedor=emprendedor, categoria=cat, etapa=eta, created_by=actor
    )


@pytest.fixture
def evento(db, actor):
    return Evento.objects.create(
        nombre='Feria 2026', fecha='2026-06-01',
        lugar='Villavicencio', created_by=actor
    )


@pytest.mark.django_db
def test_crear_evento(api_client, actor):
    api_client.force_authenticate(user=actor)
    response = api_client.post('/api/eventos/', {
        'nombre': 'Feria de Emprendimiento',
        'fecha': '2026-06-15',
        'lugar': 'Unillanos',
        'descripcion': 'Evento anual',
    })
    assert response.status_code == 201


@pytest.mark.django_db
def test_vincular_emprendimientos(api_client, actor, evento, emprendimiento):
    api_client.force_authenticate(user=actor)
    response = api_client.post(
        f'/api/eventos/{evento.id}/emprendimientos/',
        {'emprendimiento_ids': [emprendimiento.id]},
        format='json',
    )
    assert response.status_code == 200
    assert EventoEmprendimiento.objects.filter(evento=evento, emprendimiento=emprendimiento).exists()


@pytest.mark.django_db
def test_vincular_id_inexistente(api_client, actor, evento):
    api_client.force_authenticate(user=actor)
    response = api_client.post(
        f'/api/eventos/{evento.id}/emprendimientos/',
        {'emprendimiento_ids': [99999]},
        format='json',
    )
    assert response.status_code == 400


@pytest.mark.django_db
def test_vincular_dos_veces_no_duplica(api_client, actor, evento, emprendimiento):
    api_client.force_authenticate(user=actor)
    api_client.post(f'/api/eventos/{evento.id}/emprendimientos/', {'emprendimiento_ids': [emprendimiento.id]}, format='json')
    api_client.post(f'/api/eventos/{evento.id}/emprendimientos/', {'emprendimiento_ids': [emprendimiento.id]}, format='json')
    assert EventoEmprendimiento.objects.filter(evento=evento, emprendimiento=emprendimiento).count() == 1
