from rest_framework import serializers
from .models import Bitacora


class BitacoraSerializer(serializers.ModelSerializer):
    usuario_nombre = serializers.SerializerMethodField()
    accion_display = serializers.CharField(source='get_accion_display', read_only=True)

    class Meta:
        model = Bitacora
        fields = [
            'id', 'usuario', 'usuario_nombre', 'accion', 'accion_display',
            'entidad', 'entidad_id', 'descripcion', 'fecha',
        ]

    def get_usuario_nombre(self, obj):
        if obj.usuario:
            nombre = obj.usuario.get_full_name()
            return nombre if nombre else obj.usuario.username
        return 'Sistema'
