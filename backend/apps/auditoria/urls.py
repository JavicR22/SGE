from rest_framework.routers import DefaultRouter
from .views import BitacoraViewSet

router = DefaultRouter()
router.register(r'auditoria', BitacoraViewSet, basename='auditoria')

urlpatterns = router.urls
