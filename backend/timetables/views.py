from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Timetable, Block
from .serializers import (
    TimetableSerializer, 
    TimetableCreateUpdateSerializer,
    TimetableListSerializer,
    BlockSerializer
)


class TimetableViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing timetables.
    Provides CRUD operations and custom lookup by name or ID.
    """
    
    queryset = Timetable.objects.all()
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return TimetableListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return TimetableCreateUpdateSerializer
        return TimetableSerializer
    
    def get_object(self):
        """
        Override to allow lookup by name or ID.
        Supports both /api/timetables/1/ and /api/timetables/my-schedule/
        """
        lookup_value = self.kwargs[self.lookup_field]
        
        # Try to get by ID first (if it's a number)
        if lookup_value.isdigit():
            return get_object_or_404(Timetable, id=lookup_value)
        
        # Otherwise, try to get by name
        return get_object_or_404(Timetable, table_name=lookup_value)
    
    def list(self, request, *args, **kwargs):
        """List all timetables with optional search"""
        queryset = self.get_queryset()
        
        # Optional search by name
        search = request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(table_name__icontains=search)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def create(self, request, *args, **kwargs):
        """Create a new timetable with blocks"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        timetable = serializer.save()
        
        # Return full timetable data
        response_serializer = TimetableSerializer(timetable)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)
    
    def update(self, request, *args, **kwargs):
        """Update timetable and replace blocks"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        timetable = serializer.save()
        
        # Return full timetable data
        response_serializer = TimetableSerializer(timetable)
        return Response(response_serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_block(self, request, pk=None):
        """Add a single block to the timetable"""
        timetable = self.get_object()
        serializer = BlockSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(timetable=timetable)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['delete'])
    def clear_blocks(self, request, pk=None):
        """Remove all blocks from the timetable"""
        timetable = self.get_object()
        deleted_count = timetable.blocks.count()
        timetable.blocks.all().delete()
        return Response({
            'message': f'Deleted {deleted_count} blocks from {timetable.table_name}'
        })


class BlockViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing individual blocks.
    Allows CRUD operations on blocks independent of timetables.
    """
    
    queryset = Block.objects.all()
    serializer_class = BlockSerializer
    
    def get_queryset(self):
        """Filter blocks by timetable if specified"""
        queryset = Block.objects.all()
        timetable_id = self.request.query_params.get('timetable', None)
        
        if timetable_id:
            queryset = queryset.filter(timetable_id=timetable_id)
        
        return queryset
