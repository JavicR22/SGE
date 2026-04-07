from apps.auditoria.models import Bitacora


class AuditViewMixin:
    """
    Mixin para ViewSets. Registra automáticamente CREAR / EDITAR / ELIMINAR
    en la Bitácora usando el usuario autenticado del request.
    """

    def perform_create(self, serializer):
        instance = serializer.save(created_by=self.request.user)
        Bitacora.objects.create(
            usuario=self.request.user,
            accion='CREAR',
            entidad=instance.__class__.__name__,
            entidad_id=instance.pk,
            descripcion=f'Creó {instance.__class__.__name__}: {instance}',
        )

    def perform_update(self, serializer):
        instance = serializer.save()
        Bitacora.objects.create(
            usuario=self.request.user,
            accion='EDITAR',
            entidad=instance.__class__.__name__,
            entidad_id=instance.pk,
            descripcion=f'Editó {instance.__class__.__name__}: {instance}',
        )

    def perform_destroy(self, instance):
        Bitacora.objects.create(
            usuario=self.request.user,
            accion='ELIMINAR',
            entidad=instance.__class__.__name__,
            entidad_id=instance.pk,
            descripcion=f'Eliminó {instance.__class__.__name__}: {instance}',
        )
        instance.delete()
