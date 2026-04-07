from rest_framework import serializers
from .models import Emprendedor


class EmprendedorSerializer(serializers.ModelSerializer):
    created_by_nombre = serializers.CharField(
        source='created_by.get_full_name', read_only=True
    )

    class Meta:
        model = Emprendedor
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']
