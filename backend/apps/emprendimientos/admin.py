from django.contrib import admin
from .models import Categoria, Etapa, Emprendimiento


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ['nombre']


@admin.register(Etapa)
class EtapaAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'orden']


@admin.register(Emprendimiento)
class EmprendimientoAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'emprendedor', 'categoria', 'etapa', 'created_at']
    list_filter = ['categoria', 'etapa']
    search_fields = ['nombre', 'emprendedor__nombre']
    readonly_fields = ['created_by', 'created_at', 'updated_at']
