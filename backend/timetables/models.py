from django.db import models
from django.core.validators import RegexValidator
import pytz


class Timetable(models.Model):
    """
    Model representing a timetable with its configuration settings.
    Each timetable is independent with its own timezone and time range.
    """
    
    # Timezone choices based on your JavaScript frontend
    TIMEZONE_CHOICES = [
        ('Asia/Manila', 'Asia/Manila'),
        ('Asia/Tokyo', 'Asia/Tokyo'),
        ('Asia/Shanghai', 'Asia/Shanghai'),
        ('Asia/Dubai', 'Asia/Dubai'),
        ('Europe/London', 'Europe/London'),
        ('Europe/Paris', 'Europe/Paris'),
        ('Europe/Berlin', 'Europe/Berlin'),
        ('America/New_York', 'America/New_York'),
        ('America/Chicago', 'America/Chicago'),
        ('America/Los_Angeles', 'America/Los_Angeles'),
        ('America/Sao_Paulo', 'America/Sao_Paulo'),
        ('Australia/Sydney', 'Australia/Sydney'),
        ('Australia/Perth', 'Australia/Perth'),
        ('Africa/Johannesburg', 'Africa/Johannesburg'),
        ('Pacific/Auckland', 'Pacific/Auckland'),
    ]
    TIMEINTERVAL_CHOICES = [
        (5, "5 minutes"),
        (10, "10 minutes"),
        (15, "15 minutes"),
        (30, "30 minutes"),
    ]
    
    table_name = models.CharField(max_length=255, unique=True)
    timezone = models.CharField(max_length=50, choices=TIMEZONE_CHOICES, default='Asia/Manila')
    start_time = models.TimeField(help_text="Start time of the timetable (HH:MM)")
    end_time = models.TimeField(help_text="End time of the timetable (HH:MM)")
    interval_minutes = models.PositiveIntegerField(default=30, help_text="Time interval in minutes", choices=TIMEINTERVAL_CHOICES)
    is_24_hour = models.BooleanField(default=False, help_text="Use 24-hour format")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        
    def __str__(self):
        return self.table_name
    
    def clean(self):
        """Validate that end_time is after start_time"""
        from django.core.exceptions import ValidationError
        if self.end_time <= self.start_time:
            raise ValidationError("End time must be after start time.")
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)


class Block(models.Model):
    """
    Model representing a time block within a timetable.
    Each block belongs to a specific timetable and has a time range.
    """
    
    # Color validator for hex colors
    color_validator = RegexValidator(
        regex=r'^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$',
        message='Color must be a valid hex color (e.g., #FF0000 or #F00)'
    )
    
    timetable = models.ForeignKey(Timetable, on_delete=models.CASCADE, related_name='blocks')
    title = models.CharField(max_length=255)
    color = models.CharField(max_length=7, validators=[color_validator], default='#00ccff')
    start_time = models.TimeField(help_text="Start time of the block (HH:MM)")
    end_time = models.TimeField(help_text="End time of the block (HH:MM)")
    
    # Day of week (0=Sunday, 1=Monday, ..., 6=Saturday)
    day_of_week = models.PositiveSmallIntegerField(
        choices=[
            (0, 'Sunday'),
            (1, 'Monday'),
            (2, 'Tuesday'),
            (3, 'Wednesday'),
            (4, 'Thursday'),
            (5, 'Friday'),
            (6, 'Saturday'),
        ]
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['day_of_week', 'start_time']
        
    def __str__(self):
        return f"{self.title} ({self.get_day_of_week_display()}: {self.start_time}-{self.end_time})"
    
    def clean(self):
        """Validate that end_time is after start_time and within timetable bounds"""
        from django.core.exceptions import ValidationError
        
        if self.end_time <= self.start_time:
            raise ValidationError("Block end time must be after start time.")
            
        if self.timetable:
            if self.start_time < self.timetable.start_time:
                raise ValidationError("Block start time cannot be before timetable start time.")
            if self.end_time > self.timetable.end_time:
                raise ValidationError("Block end time cannot be after timetable end time.")
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
