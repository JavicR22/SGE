from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.authentication.urls')),
    path('api/', include('apps.usuarios.urls')),
    path('api/', include('apps.emprendedores.urls')),
    path('api/', include('apps.emprendimientos.urls')),
    path('api/', include('apps.eventos.urls')),
    path('api/', include('apps.dashboard.urls')),
    path('api/', include('apps.auditoria.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
