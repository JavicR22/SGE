from django.contrib import admin
from .models import Emprendedor


@admin.register(Emprendedor)
class EmprendedorAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'documento', 'email', 'telefono', 'created_at']
    search_fields = ['nombre', 'documento', 'email']
    readonly_fields = ['created_by', 'created_at', 'updated_at']
