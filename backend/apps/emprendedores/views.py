from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Emprendedor
from .serializers import EmprendedorSerializer
from apps.core.mixins import AuditViewMixin


class EmprendedorViewSet(AuditViewMixin, viewsets.ModelViewSet):
    queryset = Emprendedor.objects.select_related('created_by').all()
    serializer_class = EmprendedorSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'documento', 'email']
    ordering_fields = ['nombre', 'created_at']
    ordering = ['-created_at']
