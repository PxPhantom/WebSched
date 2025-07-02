#!/usr/bin/env python
"""
Script to set up the database and create sample data.
Run this after setting up your Django project.
"""

import os
import sys
import django

# Add the backend directory to Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from timetables.models import Timetable, Block
from datetime import time

def create_sample_data():
    """Create sample timetable data"""
    
    # Create sample timetable
    timetable = Timetable.objects.create(
        table_name="Sample Weekly Schedule",
        timezone="Asia/Manila",
        start_time=time(6, 30),
        end_time=time(18, 0),
        interval_minutes=30,
        is_24_hour=False
    )
    
    # Create sample blocks
    blocks_data = [
        {
            "title": "Mathematics",
            "color": "#ff6b6b",
            "start_time": time(8, 0),
            "end_time": time(9, 30),
            "day_of_week": 1  # Monday
        },
        {
            "title": "Physics",
            "color": "#4ecdc4",
            "start_time": time(10, 0),
            "end_time": time(11, 30),
            "day_of_week": 1  # Monday
        },
        {
            "title": "Chemistry",
            "color": "#45b7d1",
            "start_time": time(13, 0),
            "end_time": time(14, 30),
            "day_of_week": 2  # Tuesday
        },
        {
            "title": "Biology",
            "color": "#96ceb4",
            "start_time": time(15, 0),
            "end_time": time(16, 30),
            "day_of_week": 3  # Wednesday
        }
    ]
    
    for block_data in blocks_data:
        Block.objects.create(timetable=timetable, **block_data)
    
    print(f"Created sample timetable: {timetable.table_name}")
    print(f"Added {len(blocks_data)} blocks")

if __name__ == "__main__":
    create_sample_data()
