from datetime import datetime

class Event:
    def __init__(self, title, description, location, latitude, longitude, 
                 start_time, end_time, source, url, attendees_estimate=0):
        self.id = None
        self.title = title
        self.description = description
        self.location = location
        self.latitude = latitude
        self.longitude = longitude
        self.start_time = start_time
        self.end_time = end_time
        self.source = source  # e.g., 'twitter', 'facebook', 'eventbrite'
        self.url = url
        self.attendees_estimate = attendees_estimate
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'location': self.location,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'source': self.source,
            'url': self.url,
            'attendees_estimate': self.attendees_estimate,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    def __repr__(self):
        return f"<Event '{self.title}' at {self.location}>"
