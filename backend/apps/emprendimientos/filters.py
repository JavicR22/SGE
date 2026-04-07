import django_filters
from .models import Emprendimiento


class EmprendimientoFilter(django_filters.FilterSet):
    nombre = django_filters.CharFilter(lookup_expr='icontains')
    descripcion = django_filters.CharFilter(lookup_expr='icontains')
    fecha_desde = django_filters.DateFilter(field_name='created_at', lookup_expr='date__gte')
    fecha_hasta = django_filters.DateFilter(field_name='created_at', lookup_expr='date__lte')

    class Meta:
        model = Emprendimiento
        fields = ['categoria', 'etapa', 'emprendedor', 'nombre', 'descripcion', 'fecha_desde', 'fecha_hasta']
