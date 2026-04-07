import pytest
from django.contrib.auth import get_user_model
from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Emprendimiento, Categoria, Etapa
from apps.eventos.models import Evento

User = get_user_model()


@pytest.fixture
def datos_poblados(db, actor, admin):
    """Crea datos de prueba para el dashboard."""
    cat = Categoria.objects.create(nombre='Tecnología')
    eta = Etapa.objects.create(nombre='Idea', orden=1)
    emp = Emprendedor.objects.create(
        nombre='Juan Pérez', documento='111', email='j@t.com',
        telefono='300', created_by=actor
    )
    Emprendimiento.objects.create(
        nombre='App1', descripcion='D1', emprendedor=emp,
        categoria=cat, etapa=eta, created_by=actor
    )
    Emprendimiento.objects.create(
        nombre='App2', descripcion='D2', emprendedor=emp,
        categoria=cat, etapa=eta, created_by=actor
    )
    Evento.objects.create(
        nombre='Feria 2026', fecha='2026-06-01',
        lugar='Villavicencio', created_by=actor
    )
    return {'cat': cat, 'eta': eta, 'emp': emp}


@pytest.mark.django_db
def test_dashboard_requiere_autenticacion(api_client):
    response = api_client.get('/api/dashboard/stats/')
    assert response.status_code == 401


@pytest.mark.django_db
def test_dashboard_estructura_respuesta(client_actor, datos_poblados):
    response = client_actor.get('/api/dashboard/stats/')
    assert response.status_code == 200
    data = response.data
    assert 'totales' in data
    assert 'por_categoria' in data
    assert 'por_etapa' in data
    assert 'eventos_por_mes' in data
    assert 'eventos_recientes' in data


@pytest.mark.django_db
def test_dashboard_totales(client_actor, datos_poblados):
    response = client_actor.get('/api/dashboard/stats/')
    totales = response.data['totales']
    assert totales['emprendedores'] == 1
    assert totales['emprendimientos'] == 2
    assert totales['eventos'] == 1


@pytest.mark.django_db
def test_dashboard_por_categoria(client_actor, datos_poblados):
    response = client_actor.get('/api/dashboard/stats/')
    por_cat = response.data['por_categoria']
    assert len(por_cat) == 1
    assert por_cat[0]['nombre'] == 'Tecnología'
    assert por_cat[0]['total'] == 2


@pytest.mark.django_db
def test_dashboard_por_etapa(client_actor, datos_poblados):
    response = client_actor.get('/api/dashboard/stats/')
    por_etapa = response.data['por_etapa']
    assert len(por_etapa) == 1
    assert por_etapa[0]['nombre'] == 'Idea'
    assert por_etapa[0]['total'] == 2


@pytest.mark.django_db
def test_dashboard_eventos_recientes(client_actor, datos_poblados):
    response = client_actor.get('/api/dashboard/stats/')
    recientes = response.data['eventos_recientes']
    assert len(recientes) == 1
    assert recientes[0]['nombre'] == 'Feria 2026'
