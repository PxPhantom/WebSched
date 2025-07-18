from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from .models import Timetable, Block
from django.utils.html import format_html
from django.urls import reverse

# Inline to show blocks inside a timetable
class BlockInline(admin.TabularInline):
    model = Block
    extra = 0
    readonly_fields = ['created_at', 'updated_at']
    fields = ['title', 'color', 'day_of_week', 'start_time', 'end_time']


# Show Timetable in admin
@admin.register(Timetable)
class TimetableAdmin(admin.ModelAdmin):
    list_display = ['table_name', 'user', 'timezone', 'start_time', 'end_time', 'is_24_hour', 'created_at']  # ✅ user shown
    list_filter = ['timezone', 'is_24_hour', 'created_at']
    search_fields = ['table_name', 'user__username']  # ✅ searchable by user
    readonly_fields = ['created_at', 'updated_at']
    inlines = [BlockInline]  # ✅ blocks under timetable


# Show Blocks
@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ['title', 'timetable', 'day_of_week', 'start_time', 'end_time', 'color']
    list_filter = ['timetable', 'day_of_week', 'created_at']
    search_fields = ['title', 'timetable__table_name']
    readonly_fields = ['created_at', 'updated_at']


# Inline to show timetables under a User
class TimetableInline(admin.TabularInline):
    model = Timetable
    extra = 0
    readonly_fields = ['created_at', 'updated_at']
    fields = ['table_name', 'timezone', 'start_time', 'end_time', 'interval_minutes', 'is_24_hour']


# Extend default User admin to show their timetables
class CustomUserAdmin(BaseUserAdmin):
    inlines = [TimetableInline]


# Re-register User with extended admin
admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)