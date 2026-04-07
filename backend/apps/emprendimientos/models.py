from django.db import models
from apps.core.models import AuditModel
from apps.emprendedores.models import Emprendedor


class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True, verbose_name='Nombre')

    class Meta:
        verbose_name = 'Categoría'
        verbose_name_plural = 'Categorías'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Etapa(models.Model):
    nombre = models.CharField(max_length=100, unique=True, verbose_name='Nombre')
    orden = models.PositiveSmallIntegerField(default=0, verbose_name='Orden')

    class Meta:
        verbose_name = 'Etapa'
        verbose_name_plural = 'Etapas'
        ordering = ['orden']

    def __str__(self):
        return self.nombre


class Emprendimiento(AuditModel):
    nombre = models.CharField(max_length=200, verbose_name='Nombre')
    descripcion = models.TextField(verbose_name='Descripción')
    emprendedor = models.ForeignKey(
        Emprendedor,
        on_delete=models.CASCADE,
        related_name='emprendimientos',
        verbose_name='Emprendedor',
    )
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='emprendimientos',
        verbose_name='Categoría',
    )
    etapa = models.ForeignKey(
        Etapa,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='emprendimientos',
        verbose_name='Etapa',
    )
    logo = models.ImageField(
        upload_to='logos/',
        blank=True,
        null=True,
        verbose_name='Logo',
    )

    class Meta:
        verbose_name = 'Emprendimiento'
        verbose_name_plural = 'Emprendimientos'
        ordering = ['-created_at']

    def __str__(self):
        return self.nombre
