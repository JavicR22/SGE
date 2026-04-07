import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def admin(db):
    return User.objects.create_user(
        username='admin@test.com',
        email='admin@test.com',
        password='Admin1234!',
        rol='admin',
    )


@pytest.fixture
def actor(db):
    return User.objects.create_user(
        username='actor@test.com',
        email='actor@test.com',
        password='Test1234!',
        rol='actor',
    )


@pytest.mark.django_db
def test_listar_usuarios_solo_admin(api_client, admin):
    api_client.force_authenticate(user=admin)
    response = api_client.get('/api/usuarios/')
    assert response.status_code == 200


@pytest.mark.django_db
def test_listar_usuarios_actor_prohibido(api_client, actor):
    api_client.force_authenticate(user=actor)
    response = api_client.get('/api/usuarios/')
    assert response.status_code == 403


@pytest.mark.django_db
def test_listar_usuarios_anonimo_prohibido(api_client):
    response = api_client.get('/api/usuarios/')
    assert response.status_code == 401


@pytest.mark.django_db
def test_crear_usuario(api_client, admin):
    api_client.force_authenticate(user=admin)
    response = api_client.post('/api/usuarios/', {
        'username': 'nuevo@test.com',
        'email': 'nuevo@test.com',
        'first_name': 'Nuevo',
        'last_name': 'Usuario',
        'rol': 'actor',
        'telefono': '3001234567',
        'password': 'Nuevo1234!',
        'password_confirm': 'Nuevo1234!',
    })
    assert response.status_code == 201


@pytest.mark.django_db
def test_crear_usuario_contrasenas_no_coinciden(api_client, admin):
    api_client.force_authenticate(user=admin)
    response = api_client.post('/api/usuarios/', {
        'username': 'otro@test.com',
        'email': 'otro@test.com',
        'password': 'Pass1234!',
        'password_confirm': 'DifferentPass!',
        'rol': 'actor',
    })
    assert response.status_code == 400


@pytest.mark.django_db
def test_desactivar_usuario(api_client, admin, actor):
    api_client.force_authenticate(user=admin)
    response = api_client.patch(f'/api/usuarios/{actor.id}/desactivar/')
    assert response.status_code == 200
    actor.refresh_from_db()
    assert actor.activo is False
    assert actor.is_active is False


@pytest.mark.django_db
def test_activar_usuario(api_client, admin, actor):
    actor.activo = False
    actor.save()
    api_client.force_authenticate(user=admin)
    response = api_client.patch(f'/api/usuarios/{actor.id}/activar/')
    assert response.status_code == 200
    actor.refresh_from_db()
    assert actor.activo is True


@pytest.mark.django_db
def test_admin_no_puede_desactivarse_a_si_mismo(api_client, admin):
    api_client.force_authenticate(user=admin)
    response = api_client.patch(f'/api/usuarios/{admin.id}/desactivar/')
    assert response.status_code == 400


@pytest.mark.django_db
def test_no_se_puede_eliminar_usuario(api_client, admin, actor):
    api_client.force_authenticate(user=admin)
    response = api_client.delete(f'/api/usuarios/{actor.id}/')
    assert response.status_code == 405
