from django.contrib import admin
from .models import Evento, EventoEmprendimiento


class EventoEmprendimientoInline(admin.TabularInline):
    model = EventoEmprendimiento
    extra = 0
    readonly_fields = ['vinculado_por', 'vinculado_at']


@admin.register(Evento)
class EventoAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'fecha', 'lugar', 'created_at']
    search_fields = ['nombre', 'lugar']
    readonly_fields = ['created_by', 'created_at', 'updated_at']
    inlines = [EventoEmprendimientoInline]
