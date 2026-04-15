from src.scrapers.twitter_scraper import TwitterScraper
from src.scrapers.facebook_scraper import FacebookScraper
from src.scrapers.eventbrite_scraper import EventbriteScraper
from src.services.google_location import GoogleLocationService
from src.models.database import EventDatabase

class EventAggregator:
    def __init__(self, google_api_key=None):
        self.twitter_scraper = TwitterScraper()
        self.facebook_scraper = FacebookScraper()
        self.eventbrite_scraper = EventbriteScraper()
        self.google_service = GoogleLocationService(api_key=google_api_key)
        self.database = EventDatabase()
    
    def scrape_all_sources(self, location=None, keywords=None):
        all_events = []
        
        print(f"Scraping events for location: {location}")
        
        twitter_events = self.twitter_scraper.scrape(location=location, keywords=keywords)
        print(f"Found {len(twitter_events)} events from Twitter")
        all_events.extend(twitter_events)
        
        facebook_events = self.facebook_scraper.scrape(location=location, keywords=keywords)
        print(f"Found {len(facebook_events)} events from Facebook")
        all_events.extend(facebook_events)
        
        eventbrite_events = self.eventbrite_scraper.scrape(location=location, keywords=keywords)
        print(f"Found {len(eventbrite_events)} events from Eventbrite")
        all_events.extend(eventbrite_events)
        
        return all_events
    
    def add_events_to_database(self, events):
        added_count = 0
        for event in events:
            try:
                self.database.add_event(event)
                added_count += 1
            except Exception as e:
                print(f"Error adding event to database: {e}")
        
        print(f"Added {added_count} events to database")
        return added_count
    
    def get_user_location_from_cell(self, cell_tower_data):
        location_info = self.google_service.get_location_from_cell_towers(cell_tower_data)
        return location_info
    
    def get_user_location_from_wifi(self, wifi_data):
        location_info = self.google_service.get_location_from_wifi(wifi_data)
        return location_info
    
    def search_nearby_places(self, latitude, longitude, radius=5000):
        places_events = self.google_service.search_places_nearby(
            latitude=latitude,
            longitude=longitude,
            radius=radius
        )
        return places_events
    
    def get_events_by_location(self, latitude, longitude, radius_km=50):
        return self.database.get_events_by_location(latitude, longitude, radius_km)
    
    def get_popular_events(self, limit=10):
        return self.database.get_popular_events(limit=limit)
    
    def get_most_crowded_event(self, latitude=None, longitude=None, radius_km=50):
        if latitude and longitude:
            events_with_distance = self.get_events_by_location(latitude, longitude, radius_km)
            events = [event for event, distance in events_with_distance]
        else:
            events = self.database.get_all_events()
        
        if not events:
            return None
        
        most_crowded = max(events, key=lambda e: e.attendees_estimate)
        return most_crowded
    
    def update_attendee_estimates(self, cell_tower_data, event_id):
        location_info = self.get_user_location_from_cell(cell_tower_data)
        
        event = self.database.get_event(event_id)
        if event:
            current_attendees = event.attendees_estimate
            new_attendees = current_attendees + 1
            self.database.update_event(event_id, attendees_estimate=new_attendees)
            return new_attendees
        
        return None
    
    def run_full_scrape(self, location=None, keywords=None, use_google_places=True, 
                       user_latitude=None, user_longitude=None):
        print("=" * 50)
        print("Starting full event scraping cycle")
        print("=" * 50)
        
        events = self.scrape_all_sources(location=location, keywords=keywords)
        self.add_events_to_database(events)
        
        if use_google_places and user_latitude and user_longitude:
            print("\nSearching nearby places via Google Places API...")
            places_events = self.search_nearby_places(user_latitude, user_longitude)
            self.add_events_to_database(places_events)
        
        print("\n" + "=" * 50)
        print(f"Total events in database: {len(self.database.get_all_events())}")
        print("=" * 50)
        
        popular_events = self.get_popular_events(limit=5)
        print("\nTop 5 Most Popular Events:")
        for i, event in enumerate(popular_events, 1):
            print(f"{i}. {event.title} - Est. Attendees: {event.attendees_estimate}")
        
        if user_latitude and user_longitude:
            most_crowded = self.get_most_crowded_event(user_latitude, user_longitude)
            if most_crowded:
                print(f"\n🎯 Most Crowded Event Near You:")
                print(f"   Title: {most_crowded.title}")
                print(f"   Location: {most_crowded.location}")
                print(f"   Est. Attendees: {most_crowded.attendees_estimate}")
                print(f"   Source: {most_crowded.source}")
        
        return events
