from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    ROL_CHOICES = [
        ('admin', 'Administrador'),
        ('actor', 'Actor'),
    ]
    rol = models.CharField(
        max_length=10,
        choices=ROL_CHOICES,
        default='actor',
        verbose_name='Rol',
    )
    activo = models.BooleanField(default=True, verbose_name='Activo')
    telefono = models.CharField(max_length=20, blank=True, verbose_name='Teléfono')

    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'

    def __str__(self):
        return f'{self.get_full_name() or self.username} ({self.get_rol_display()})'

    def save(self, *args, **kwargs):
        # Mantener sincronizado activo con is_active
        self.is_active = self.activo
        super().save(*args, **kwargs)
