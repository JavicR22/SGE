from datetime import timedelta

from django.db.models import Count
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from apps.emprendedores.models import Emprendedor
from apps.emprendimientos.models import Emprendimiento
from apps.eventos.models import Evento


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Totales
        totales = {
            'emprendedores': Emprendedor.objects.count(),
            'emprendimientos': Emprendimiento.objects.count(),
            'eventos': Evento.objects.count(),
        }

        # Emprendimientos por categoría
        por_categoria = [
            {'nombre': row['categoria__nombre'], 'total': row['total']}
            for row in (
                Emprendimiento.objects
                .filter(categoria__isnull=False)
                .values('categoria__nombre')
                .annotate(total=Count('id'))
                .order_by('-total')
            )
        ]

        # Emprendimientos por etapa (orden de etapa)
        por_etapa = [
            {'nombre': row['etapa__nombre'], 'total': row['total']}
            for row in (
                Emprendimiento.objects
                .filter(etapa__isnull=False)
                .values('etapa__nombre', 'etapa__orden')
                .annotate(total=Count('id'))
                .order_by('etapa__orden')
            )
        ]

        # Eventos por mes (últimos 6 meses)
        hace_6_meses = timezone.now() - timedelta(days=180)
        eventos_por_mes = [
            {'mes': row['mes'].strftime('%Y-%m'), 'total': row['total']}
            for row in (
                Evento.objects
                .filter(created_at__gte=hace_6_meses)
                .annotate(mes=TruncMonth('created_at'))
                .values('mes')
                .annotate(total=Count('id'))
                .order_by('mes')
            )
        ]

        # Eventos recientes (últimos 5)
        eventos_recientes = [
            {
                'id': ev['id'],
                'nombre': ev['nombre'],
                'fecha': ev['fecha'].isoformat(),
                'lugar': ev['lugar'],
                'total_emprendimientos': ev['total'],
            }
            for ev in (
                Evento.objects
                .annotate(total=Count('emprendimientos'))
                .order_by('-fecha')
                .values('id', 'nombre', 'fecha', 'lugar', 'total')[:5]
            )
        ]

        return Response({
            'totales': totales,
            'por_categoria': por_categoria,
            'por_etapa': por_etapa,
            'eventos_por_mes': eventos_por_mes,
            'eventos_recientes': eventos_recientes,
        })
