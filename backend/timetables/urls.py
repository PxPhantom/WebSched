from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TimetableViewSet, BlockViewSet

# Create router and register viewsets
router = DefaultRouter()
router.register(r'timetables', TimetableViewSet, basename='timetable')
router.register(r'blocks', BlockViewSet, basename='block')

urlpatterns = [
    path('', include(router.urls)),
]
