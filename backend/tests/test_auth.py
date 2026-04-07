import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def usuario_actor(db):
    return User.objects.create_user(
        username='actor@test.com',
        email='actor@test.com',
        password='Test1234!',
        first_name='Actor',
        last_name='Test',
        rol='actor',
    )


@pytest.fixture
def usuario_admin(db):
    return User.objects.create_user(
        username='admin@test.com',
        email='admin@test.com',
        password='Admin1234!',
        first_name='Admin',
        last_name='Test',
        rol='admin',
    )


@pytest.mark.django_db
def test_login_exitoso(api_client, usuario_actor):
    response = api_client.post('/api/auth/login/', {
        'username': 'actor@test.com',
        'password': 'Test1234!',
    })
    assert response.status_code == 200
    assert 'access' in response.data
    assert 'refresh' in response.data
    assert response.data['rol'] == 'actor'


@pytest.mark.django_db
def test_login_credenciales_invalidas(api_client, usuario_actor):
    response = api_client.post('/api/auth/login/', {
        'username': 'actor@test.com',
        'password': 'WrongPassword',
    })
    assert response.status_code == 401


@pytest.mark.django_db
def test_login_usuario_inactivo(api_client, usuario_actor):
    usuario_actor.activo = False
    usuario_actor.save()
    response = api_client.post('/api/auth/login/', {
        'username': 'actor@test.com',
        'password': 'Test1234!',
    })
    assert response.status_code == 401


@pytest.mark.django_db
def test_logout(api_client, usuario_actor):
    login = api_client.post('/api/auth/login/', {
        'username': 'actor@test.com',
        'password': 'Test1234!',
    })
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {login.data["access"]}')
    response = api_client.post('/api/auth/logout/', {'refresh': login.data['refresh']})
    assert response.status_code == 200


@pytest.mark.django_db
def test_token_refresh(api_client, usuario_actor):
    login = api_client.post('/api/auth/login/', {
        'username': 'actor@test.com',
        'password': 'Test1234!',
    })
    response = api_client.post('/api/auth/token/refresh/', {'refresh': login.data['refresh']})
    assert response.status_code == 200
    assert 'access' in response.data


@pytest.mark.django_db
def test_cambiar_contrasena(api_client, usuario_actor):
    api_client.force_authenticate(user=usuario_actor)
    response = api_client.put('/api/auth/change-password/', {
        'current_password': 'Test1234!',
        'new_password': 'NewPass5678!',
        'new_password_confirm': 'NewPass5678!',
    })
    assert response.status_code == 200
    usuario_actor.refresh_from_db()
    assert usuario_actor.check_password('NewPass5678!')


@pytest.mark.django_db
def test_cambiar_contrasena_actual_incorrecta(api_client, usuario_actor):
    api_client.force_authenticate(user=usuario_actor)
    response = api_client.put('/api/auth/change-password/', {
        'current_password': 'WrongPass!',
        'new_password': 'NewPass5678!',
        'new_password_confirm': 'NewPass5678!',
    })
    assert response.status_code == 400
    assert 'current_password' in response.data


@pytest.mark.django_db
def test_forgot_password_no_revela_email(api_client):
    response = api_client.post('/api/auth/forgot-password/', {'email': 'noexiste@test.com'})
    assert response.status_code == 200
    assert 'detail' in response.data
