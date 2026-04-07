import django_filters
from .models import Evento


class EventoFilter(django_filters.FilterSet):
    nombre = django_filters.CharFilter(lookup_expr='icontains')
    lugar = django_filters.CharFilter(lookup_expr='icontains')
    fecha_desde = django_filters.DateFilter(field_name='fecha', lookup_expr='gte')
    fecha_hasta = django_filters.DateFilter(field_name='fecha', lookup_expr='lte')

    class Meta:
        model = Evento
        fields = ['nombre', 'lugar', 'fecha_desde', 'fecha_hasta']
