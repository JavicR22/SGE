from django.db import models
from apps.core.models import AuditModel


class Emprendedor(AuditModel):
    nombre = models.CharField(max_length=200, verbose_name='Nombre completo')
    documento = models.CharField(max_length=20, unique=True, verbose_name='Documento')
    email = models.EmailField(verbose_name='Correo electrónico')
    telefono = models.CharField(max_length=20, verbose_name='Teléfono')

    class Meta:
        verbose_name = 'Emprendedor'
        verbose_name_plural = 'Emprendedores'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.nombre} ({self.documento})'
