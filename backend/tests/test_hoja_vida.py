import pytest
from django.contrib.auth import get_user_model
from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Emprendimiento, Categoria, Etapa
from apps.eventos.models import Evento, EventoEmprendimiento

User = get_user_model()


@pytest.fixture
def setup(db, actor):
    cat = Categoria.objects.create(nombre='Tecnología')
    eta = Etapa.objects.create(nombre='Crecimiento', orden=2)
    emp = Emprendedor.objects.create(
        nombre='Laura Gómez', documento='55555',
        email='laura@t.com', telefono='3109999999', created_by=actor
    )
    negocio = Emprendimiento.objects.create(
        nombre='Laura Tech', descripcion='Startup de IA',
        emprendedor=emp, categoria=cat, etapa=eta, created_by=actor
    )
    evento = Evento.objects.create(
        nombre='Expo Llanos', fecha='2026-08-10',
        lugar='Villavicencio', created_by=actor
    )
    EventoEmprendimiento.objects.create(
        evento=evento, emprendimiento=negocio, vinculado_por=actor
    )
    return {'negocio': negocio, 'evento': evento, 'emp': emp, 'cat': cat, 'eta': eta}


@pytest.mark.django_db
def test_hoja_vida_requiere_autenticacion(api_client, setup):
    response = api_client.get(f'/api/emprendimientos/{setup["negocio"].id}/hoja-vida/')
    assert response.status_code == 401


@pytest.mark.django_db
def test_hoja_vida_estructura(client_actor, setup):
    response = client_actor.get(f'/api/emprendimientos/{setup["negocio"].id}/hoja-vida/')
    assert response.status_code == 200
    data = response.data
    assert 'nombre' in data
    assert 'descripcion' in data
    assert 'emprendedor' in data
    assert 'categoria' in data
    assert 'etapa' in data
    assert 'eventos' in data


@pytest.mark.django_db
def test_hoja_vida_datos_emprendedor(client_actor, setup):
    response = client_actor.get(f'/api/emprendimientos/{setup["negocio"].id}/hoja-vida/')
    emp_data = response.data['emprendedor']
    assert emp_data['nombre'] == 'Laura Gómez'
    assert emp_data['documento'] == '55555'
    assert emp_data['email'] == 'laura@t.com'
    assert emp_data['telefono'] == '3109999999'


@pytest.mark.django_db
def test_hoja_vida_incluye_eventos(client_actor, setup):
    response = client_actor.get(f'/api/emprendimientos/{setup["negocio"].id}/hoja-vida/')
    eventos = response.data['eventos']
    assert len(eventos) == 1
    assert eventos[0]['nombre'] == 'Expo Llanos'
    assert eventos[0]['lugar'] == 'Villavicencio'


@pytest.mark.django_db
def test_hoja_vida_sin_eventos(client_actor, db, actor):
    cat = Categoria.objects.create(nombre='Agro')
    eta = Etapa.objects.create(nombre='Idea', orden=1)
    emp = Emprendedor.objects.create(
        nombre='Sin eventos', documento='66666',
        email='sin@t.com', telefono='300', created_by=actor
    )
    negocio = Emprendimiento.objects.create(
        nombre='Sin eventos SA', descripcion='D',
        emprendedor=emp, categoria=cat, etapa=eta, created_by=actor
    )
    response = client_actor.get(f'/api/emprendimientos/{negocio.id}/hoja-vida/')
    assert response.status_code == 200
    assert response.data['eventos'] == []


@pytest.mark.django_db
def test_hoja_vida_no_existente_404(client_actor):
    response = client_actor.get('/api/emprendimientos/99999/hoja-vida/')
    assert response.status_code == 404
