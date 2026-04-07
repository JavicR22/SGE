from rest_framework import serializers
from .models import Categoria, Etapa, Emprendimiento


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__'


class EtapaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Etapa
        fields = '__all__'


class EmprendimientoSerializer(serializers.ModelSerializer):
    emprendedor_nombre = serializers.CharField(
        source='emprendedor.nombre', read_only=True
    )
    categoria_nombre = serializers.CharField(
        source='categoria.nombre', read_only=True
    )
    etapa_nombre = serializers.CharField(
        source='etapa.nombre', read_only=True
    )
    created_by_nombre = serializers.CharField(
        source='created_by.get_full_name', read_only=True
    )

    class Meta:
        model = Emprendimiento
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']


class EmprendimientoHojaVidaSerializer(serializers.ModelSerializer):
    """Serializer completo para la hoja de vida del emprendimiento."""
    emprendedor = serializers.SerializerMethodField()
    categoria = CategoriaSerializer(read_only=True)
    etapa = EtapaSerializer(read_only=True)
    created_by_nombre = serializers.CharField(
        source='created_by.get_full_name', read_only=True
    )
    eventos = serializers.SerializerMethodField()

    class Meta:
        model = Emprendimiento
        fields = [
            'id', 'nombre', 'descripcion', 'logo',
            'emprendedor', 'categoria', 'etapa',
            'created_by_nombre', 'created_at', 'updated_at',
            'eventos',
        ]

    def get_emprendedor(self, obj):
        e = obj.emprendedor
        return {
            'id': e.id,
            'nombre': e.nombre,
            'documento': e.documento,
            'email': e.email,
            'telefono': e.telefono,
        }

    def get_eventos(self, obj):
        from apps.eventos.models import EventoEmprendimiento
        vinculaciones = (
            EventoEmprendimiento.objects
            .filter(emprendimiento=obj)
            .select_related('evento')
            .order_by('-evento__fecha')
        )
        return [
            {
                'id': v.evento.id,
                'nombre': v.evento.nombre,
                'fecha': v.evento.fecha,
                'lugar': v.evento.lugar,
                'descripcion': v.evento.descripcion,
                'vinculado_at': v.vinculado_at,
            }
            for v in vinculaciones
        ]
