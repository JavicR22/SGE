from rest_framework import serializers
from .models import Evento, EventoEmprendimiento
from apps.emprendimientos.serializers import EmprendimientoSerializer


class EventoEmprendimientoSerializer(serializers.ModelSerializer):
    emprendimiento_nombre = serializers.CharField(
        source='emprendimiento.nombre', read_only=True
    )

    class Meta:
        model = EventoEmprendimiento
        fields = ['id', 'emprendimiento', 'emprendimiento_nombre', 'vinculado_at']
        read_only_fields = ['vinculado_at']


class EventoSerializer(serializers.ModelSerializer):
    created_by_nombre = serializers.CharField(
        source='created_by.get_full_name', read_only=True
    )
    total_emprendimientos = serializers.IntegerField(
        source='emprendimientos.count', read_only=True
    )

    class Meta:
        model = Evento
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']


class EventoDetalleSerializer(EventoSerializer):
    emprendimientos = EmprendimientoSerializer(many=True, read_only=True)


class VincularEmprendimientosSerializer(serializers.Serializer):
    emprendimiento_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False,
    )
