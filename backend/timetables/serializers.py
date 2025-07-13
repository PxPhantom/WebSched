from rest_framework import serializers
from .models import Timetable, Block


class BlockSerializer(serializers.ModelSerializer):
    """Serializer for Block model"""
    
    class Meta:
        model = Block
        fields = [
            'id', 'title', 'color', 'start_time', 'end_time', 
            'day_of_week', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TimetableSerializer(serializers.ModelSerializer):
    """Serializer for Timetable model with nested blocks"""
    
    blocks = BlockSerializer(many=True, read_only=True)
    
    class Meta:
        model = Timetable
        fields = [
            'id', 'table_name', 'timezone', 'start_time', 'end_time',
            'interval_minutes', 'is_24_hour', 'blocks', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TimetableCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating timetables with blocks"""
    
    blocks = BlockSerializer(many=True, required=False)
    
    class Meta:
        model = Timetable
        fields = [
            'id', 'table_name', 'timezone', 'start_time', 'end_time',
            'interval_minutes', 'is_24_hour', 'blocks'
        ]
        read_only_fields = ['id']
    
    def create(self, validated_data):
        """Create timetable with associated blocks"""
        blocks_data = validated_data.pop('blocks', [])
        timetable = Timetable.objects.create(**validated_data)
        
        for block_data in blocks_data:
            Block.objects.create(timetable=timetable, **block_data)
        
        return timetable
    
    def update(self, instance, validated_data):
        """Update timetable and replace all blocks"""
        blocks_data = validated_data.pop('blocks', None)
        
        # Update timetable fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Replace blocks if provided
        if blocks_data is not None:
            # Delete existing blocks
            instance.blocks.all().delete()
            
            # Create new blocks
            for block_data in blocks_data:
                Block.objects.create(timetable=instance, **block_data)
        
        return instance


class TimetableListSerializer(serializers.ModelSerializer):
    """Simplified serializer for listing timetables"""
    
    blocks_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Timetable
        fields = [
            'id', 'table_name', 'timezone', 'start_time', 'end_time', 'interval_minutes',
            'is_24_hour', 'blocks_count', 'created_at', 'updated_at'
        ]
    
    def get_blocks_count(self, obj):
        return obj.blocks.count()
