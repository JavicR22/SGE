from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from .serializers import UsuarioSerializer, CrearUsuarioSerializer, ActualizarUsuarioSerializer
from .permissions import IsAdminRol

User = get_user_model()


class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    permission_classes = [IsAuthenticated, IsAdminRol]
    # No permitir DELETE físico — usar /desactivar/
    http_method_names = ['get', 'post', 'put', 'patch', 'head', 'options']

    def get_serializer_class(self):
        if self.action == 'create':
            return CrearUsuarioSerializer
        if self.action in ['update', 'partial_update']:
            return ActualizarUsuarioSerializer
        return UsuarioSerializer

    @action(detail=True, methods=['patch'], url_path='desactivar')
    def desactivar(self, request, pk=None):
        usuario = self.get_object()
        if usuario == request.user:
            return Response(
                {'detail': 'No puedes desactivar tu propia cuenta.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        usuario.activo = False
        usuario.save()
        return Response({'detail': f'Usuario {usuario.username} desactivado exitosamente.'})

    @action(detail=True, methods=['patch'], url_path='activar')
    def activar(self, request, pk=None):
        usuario = self.get_object()
        usuario.activo = True
        usuario.save()
        return Response({'detail': f'Usuario {usuario.username} activado exitosamente.'})
