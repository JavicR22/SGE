from django.db import models
from django.conf import settings


class Bitacora(models.Model):
    ACCION_CHOICES = [
        ('CREAR', 'Crear'),
        ('EDITAR', 'Editar'),
        ('ELIMINAR', 'Eliminar'),
    ]
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name='Usuario',
    )
    accion = models.CharField(max_length=10, choices=ACCION_CHOICES, verbose_name='Acción')
    entidad = models.CharField(max_length=100, verbose_name='Entidad')
    entidad_id = models.IntegerField(verbose_name='ID de la entidad')
    descripcion = models.TextField(blank=True, verbose_name='Descripción')
    fecha = models.DateTimeField(auto_now_add=True, verbose_name='Fecha')

    class Meta:
        verbose_name = 'Bitácora'
        verbose_name_plural = 'Bitácoras'
        ordering = ['-fecha']

    def __str__(self):
        return f'{self.accion} {self.entidad} #{self.entidad_id} por {self.usuario}'
