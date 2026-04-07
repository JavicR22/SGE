from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'get_full_name', 'rol', 'activo', 'date_joined']
    list_filter = ['rol', 'activo']
    fieldsets = UserAdmin.fieldsets + (
        ('SGE', {'fields': ('rol', 'activo', 'telefono')}),
    )
