"""
Fixtures compartidos entre todos los módulos de pruebas.
"""
import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def actor(db):
    return User.objects.create_user(
        username='actor@test.com',
        email='actor@test.com',
        password='Test1234!',
        first_name='Actor',
        last_name='Test',
        rol='actor',
    )


@pytest.fixture
def admin(db):
    return User.objects.create_user(
        username='admin@test.com',
        email='admin@test.com',
        password='Admin1234!',
        first_name='Admin',
        last_name='Test',
        rol='admin',
    )


@pytest.fixture
def client_actor(api_client, actor):
    api_client.force_authenticate(user=actor)
    return api_client


@pytest.fixture
def client_admin(api_client, admin):
    api_client.force_authenticate(user=admin)
    return api_client
