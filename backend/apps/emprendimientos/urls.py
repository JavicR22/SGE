from rest_framework.routers import DefaultRouter
from .views import CategoriaViewSet, EtapaViewSet, EmprendimientoViewSet

router = DefaultRouter()
router.register('categorias', CategoriaViewSet, basename='categoria')
router.register('etapas', EtapaViewSet, basename='etapa')
router.register('emprendimientos', EmprendimientoViewSet, basename='emprendimiento')
urlpatterns = router.urls
