from django.contrib import admin
from .models import Timetable, Block


@admin.register(Timetable)
class TimetableAdmin(admin.ModelAdmin):
    list_display = ['table_name', 'timezone', 'start_time', 'end_time', 'is_24_hour', 'created_at']
    list_filter = ['timezone', 'is_24_hour', 'created_at']
    search_fields = ['table_name']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ['title', 'timetable', 'day_of_week', 'start_time', 'end_time', 'color']
    list_filter = ['timetable', 'day_of_week', 'created_at']
    search_fields = ['title', 'timetable__table_name']
    readonly_fields = ['created_at', 'updated_at']
