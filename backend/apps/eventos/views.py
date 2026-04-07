from django.http import HttpResponse
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Evento, EventoEmprendimiento
from .serializers import (
    EventoSerializer,
    EventoDetalleSerializer,
    VincularEmprendimientosSerializer,
)
from .filters import EventoFilter
from apps.emprendimientos.models import Emprendimiento
from apps.core.mixins import AuditViewMixin


class EventoViewSet(AuditViewMixin, viewsets.ModelViewSet):
    queryset = Evento.objects.select_related('created_by').prefetch_related(
        'emprendimientos__emprendedor', 'emprendimientos__categoria', 'emprendimientos__etapa'
    ).all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EventoFilter
    search_fields = ['nombre', 'lugar', 'descripcion']
    ordering_fields = ['fecha', 'nombre', 'created_at']
    ordering = ['-fecha']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return EventoDetalleSerializer
        return EventoSerializer

    @action(detail=True, methods=['post'], url_path='emprendimientos')
    def vincular_emprendimientos(self, request, pk=None):
        evento = self.get_object()
        serializer = VincularEmprendimientosSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        ids = serializer.validated_data['emprendimiento_ids']
        emprendimientos = Emprendimiento.objects.filter(pk__in=ids)

        if emprendimientos.count() != len(ids):
            return Response(
                {'detail': 'Uno o más emprendimientos no existen.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        vinculados = []
        for emp in emprendimientos:
            obj, created = EventoEmprendimiento.objects.get_or_create(
                evento=evento,
                emprendimiento=emp,
                defaults={'vinculado_por': request.user},
            )
            if created:
                vinculados.append(emp.nombre)

        return Response({
            'detail': f'{len(vinculados)} emprendimiento(s) vinculados exitosamente.',
            'vinculados': vinculados,
        })

    @action(detail=True, methods=['delete'], url_path='emprendimientos/(?P<emp_id>[^/.]+)')
    def desvincular_emprendimiento(self, request, pk=None, emp_id=None):
        evento = self.get_object()
        deleted, _ = EventoEmprendimiento.objects.filter(
            evento=evento, emprendimiento_id=emp_id
        ).delete()
        if deleted:
            return Response({'detail': 'Emprendimiento desvinculado.'})
        return Response({'detail': 'Vinculación no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['get'], url_path='reporte/excel')
    def reporte_excel(self, request, pk=None):
        from apps.reportes.services import generar_excel_evento
        evento = self.get_object()
        buffer = generar_excel_evento(evento)
        nombre_archivo = f'evento_{evento.id}_{evento.fecha}.xlsx'
        response = HttpResponse(
            buffer,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        )
        response['Content-Disposition'] = f'attachment; filename="{nombre_archivo}"'
        return response

    @action(detail=True, methods=['get'], url_path='reporte/pdf')
    def reporte_pdf(self, request, pk=None):
        from apps.reportes.services import generar_pdf_evento
        evento = self.get_object()
        buffer = generar_pdf_evento(evento)
        nombre_archivo = f'evento_{evento.id}_{evento.fecha}.pdf'
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{nombre_archivo}"'
        return response
