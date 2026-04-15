from src.models.event import Event

class EventDatabase:
    def __init__(self):
        self.events = {}
        self._id_counter = 1
    
    def add_event(self, event):
        event.id = self._id_counter
        self._id_counter += 1
        self.events[event.id] = event
        return event.id
    
    def update_event(self, event_id, **kwargs):
        if event_id in self.events:
            event = self.events[event_id]
            for key, value in kwargs.items():
                if hasattr(event, key):
                    setattr(event, key, value)
            event.updated_at = datetime.utcnow()
            return True
        return False
    
    def get_event(self, event_id):
        return self.events.get(event_id)
    
    def get_all_events(self):
        return list(self.events.values())
    
    def get_events_by_location(self, latitude, longitude, radius_km):
        from geopy.distance import geodesic
        center = (latitude, longitude)
        matching_events = []
        
        for event in self.events.values():
            if event.latitude and event.longitude:
                event_location = (event.latitude, event.longitude)
                distance = geodesic(center, event_location).km
                if distance <= radius_km:
                    matching_events.append((event, distance))
        
        return sorted(matching_events, key=lambda x: x[1])
    
    def get_popular_events(self, limit=10):
        events = list(self.events.values())
        return sorted(events, key=lambda x: x.attendees_estimate, reverse=True)[:limit]
    
    def search_events(self, query):
        query = query.lower()
        results = []
        for event in self.events.values():
            if (query in event.title.lower() or 
                query in event.description.lower() or
                query in event.location.lower()):
                results.append(event)
        return results
