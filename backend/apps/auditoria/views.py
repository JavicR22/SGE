import django_filters
from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Bitacora
from .serializers import BitacoraSerializer
from apps.usuarios.permissions import IsAdminRol


class BitacoraFilter(django_filters.FilterSet):
    fecha_desde = django_filters.DateTimeFilter(field_name='fecha', lookup_expr='gte')
    fecha_hasta = django_filters.DateTimeFilter(field_name='fecha', lookup_expr='lte')

    class Meta:
        model = Bitacora
        fields = ['accion', 'entidad', 'usuario', 'fecha_desde', 'fecha_hasta']


class BitacoraViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Bitacora.objects.select_related('usuario').all()
    serializer_class = BitacoraSerializer
    permission_classes = [IsAdminRol]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = BitacoraFilter
    search_fields = ['entidad', 'descripcion', 'usuario__first_name', 'usuario__last_name']
    ordering_fields = ['fecha', 'accion', 'entidad']
    ordering = ['-fecha']
