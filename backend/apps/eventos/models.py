from django.db import models
from apps.core.models import AuditModel
from apps.emprendimientos.models import Emprendimiento


class Evento(AuditModel):
    nombre = models.CharField(max_length=200, verbose_name='Nombre')
    fecha = models.DateField(verbose_name='Fecha')
    lugar = models.CharField(max_length=200, verbose_name='Lugar')
    descripcion = models.TextField(blank=True, verbose_name='Descripción')
    emprendimientos = models.ManyToManyField(
        Emprendimiento,
        through='EventoEmprendimiento',
        related_name='eventos',
        blank=True,
    )

    class Meta:
        verbose_name = 'Evento'
        verbose_name_plural = 'Eventos'
        ordering = ['-fecha']

    def __str__(self):
        return f'{self.nombre} ({self.fecha})'


class EventoEmprendimiento(models.Model):
    evento = models.ForeignKey(
        Evento,
        on_delete=models.CASCADE,
        related_name='vinculaciones',
    )
    emprendimiento = models.ForeignKey(
        Emprendimiento,
        on_delete=models.CASCADE,
        related_name='vinculaciones_eventos',
    )
    vinculado_por = models.ForeignKey(
        'usuarios.CustomUser',
        on_delete=models.SET_NULL,
        null=True,
    )
    vinculado_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Vinculación Evento-Emprendimiento'
        unique_together = [['evento', 'emprendimiento']]

    def __str__(self):
        return f'{self.emprendimiento} → {self.evento}'
