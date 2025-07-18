from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator
import pytz

class Timetable(models.Model):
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
        (60, "1 hour"),
        (120, "2 hours"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="timetables")  # ✅ Add this line
    table_name = models.CharField(max_length=255)
    timezone = models.CharField(max_length=50, choices=TIMEZONE_CHOICES, default='Asia/Manila')
    start_time = models.TimeField()
    end_time = models.TimeField()
    interval_minutes = models.PositiveIntegerField(choices=TIMEINTERVAL_CHOICES, default=30)
    is_24_hour = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(fields=['user', 'table_name'], name='unique_user_table_name')
        ]

    def __str__(self):
        return self.table_name

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.end_time <= self.start_time:
            raise ValidationError("End time must be after start time.")

        # 💡 Check uniqueness excluding self (important when updating)
        if Timetable.objects.exclude(pk=self.pk).filter(user=self.user, table_name=self.table_name).exists():
            raise ValidationError("Timetable with this User and Table name already exists.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)


class Block(models.Model):
    color_validator = RegexValidator(
        regex=r'^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$',
        message='Color must be a valid hex color (e.g., #FF0000)'
    )

    timetable = models.ForeignKey(Timetable, on_delete=models.CASCADE, related_name='blocks')
    title = models.CharField(max_length=255)
    color = models.CharField(max_length=7, validators=[color_validator], default='#00ccff')
    start_time = models.TimeField()
    end_time = models.TimeField()
    day_of_week = models.PositiveSmallIntegerField(choices=[
        (0, 'Sunday'), (1, 'Monday'), (2, 'Tuesday'),
        (3, 'Wednesday'), (4, 'Thursday'), (5, 'Friday'), (6, 'Saturday')
    ])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.title} ({self.get_day_of_week_display()} {self.start_time}-{self.end_time})"

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.end_time <= self.start_time:
            raise ValidationError("End time must be after start time.")
        if self.timetable:
            if self.start_time < self.timetable.start_time:
                raise ValidationError("Start before timetable start.")
            if self.end_time > self.timetable.end_time:
                raise ValidationError("End after timetable end.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)