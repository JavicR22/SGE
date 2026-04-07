from rest_framework.routers import DefaultRouter
from .views import EmprendedorViewSet

router = DefaultRouter()
router.register('emprendedores', EmprendedorViewSet, basename='emprendedor')
urlpatterns = router.urls
