from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Categoria, Etapa, Emprendimiento
from .serializers import (
    CategoriaSerializer,
    EtapaSerializer,
    EmprendimientoSerializer,
    EmprendimientoHojaVidaSerializer,
)
from .filters import EmprendimientoFilter
from apps.core.mixins import AuditViewMixin


class CategoriaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None


class EtapaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Etapa.objects.all()
    serializer_class = EtapaSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None


class EmprendimientoViewSet(AuditViewMixin, viewsets.ModelViewSet):
    queryset = Emprendimiento.objects.select_related(
        'emprendedor', 'categoria', 'etapa', 'created_by'
    ).all()
    serializer_class = EmprendimientoSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EmprendimientoFilter
    search_fields = ['nombre', 'descripcion', 'emprendedor__nombre', 'emprendedor__documento']
    ordering_fields = ['nombre', 'created_at', 'categoria__nombre', 'etapa__orden']
    ordering = ['-created_at']

    @action(detail=True, methods=['get'], url_path='hoja-vida')
    def hoja_vida(self, request, pk=None):
        emprendimiento = self.get_object()
        serializer = EmprendimientoHojaVidaSerializer(
            emprendimiento, context={'request': request}
        )
        return Response(serializer.data)
