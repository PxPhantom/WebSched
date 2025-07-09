from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404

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
    Only authenticated users can access their own timetables.
    """

    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Only return timetables owned by the authenticated user"""
        return Timetable.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return TimetableListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return TimetableCreateUpdateSerializer
        return TimetableSerializer

    def perform_create(self, serializer):
        """Automatically assign the authenticated user as the owner"""
        serializer.save(user=self.request.user)

    def get_object(self):
        """
        Secure object access by ID or table_name,
        only if it belongs to the logged-in user.
        """
        lookup_value = self.kwargs[self.lookup_field]

        if lookup_value.isdigit():
            obj = get_object_or_404(Timetable, id=lookup_value, user=self.request.user)
        else:
            obj = get_object_or_404(Timetable, table_name=lookup_value, user=self.request.user)

        return obj

    def list(self, request, *args, **kwargs):
        """List all user's timetables, optionally filter by name"""
        queryset = self.get_queryset()

        search = request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(table_name__icontains=search)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        """Create a new timetable with blocks"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        timetable = serializer.instance

        response_serializer = TimetableSerializer(timetable)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


    def update(self, request, *args, **kwargs):
        """Update timetable and replace blocks"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        timetable = serializer.save()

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
    Filters blocks by timetable and user ownership.
    """

    permission_classes = [IsAuthenticated]
    serializer_class = BlockSerializer

    def get_queryset(self):
        """Only return blocks from timetables owned by the user"""
        timetable_id = self.request.query_params.get('timetable')
        user = self.request.user

        queryset = Block.objects.filter(timetable__user=user)

        if timetable_id:
            queryset = queryset.filter(timetable_id=timetable_id)

        return queryset
