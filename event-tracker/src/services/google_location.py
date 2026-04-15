import requests
from datetime import datetime
from src.scrapers.base import BaseScraper
from src.models.event import Event

class GoogleLocationService:
    def __init__(self, api_key=None):
        self.api_key = api_key
        self.base_url = "https://www.googleapis.com/geolocation/v1/geolocate"
        self.places_url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    
    def get_location_from_cell_towers(self, cell_tower_data):
        """
        Get location from cell tower information.
        cell_tower_data should contain:
        - cellTowers: array of {cellId, locationAreaCode, mobileCountryCode, mobileNetworkCode, signalStrength}
        """
        if not self.api_key:
            return self._mock_location_from_cell_towers(cell_tower_data)
        
        try:
            payload = {
                "cellTowers": cell_tower_data
            }
            
            params = {'key': self.api_key}
            response = requests.post(self.base_url, json=payload, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'location' in data:
                    return {
                        'latitude': data['location']['lat'],
                        'longitude': data['location']['lng'],
                        'accuracy': data.get('accuracy', 1000)
                    }
        except Exception as e:
            print(f"Error getting location from cell towers: {e}")
        
        return self._mock_location_from_cell_towers(cell_tower_data)
    
    def _mock_location_from_cell_towers(self, cell_tower_data):
        if cell_tower_data and len(cell_tower_data) > 0:
            avg_signal = sum(tower.get('signalStrength', -50) for tower in cell_tower_data) / len(cell_tower_data)
            
            base_lat = 40.7128
            base_lng = -74.0060
            
            lat_offset = (avg_signal + 100) / 1000
            lng_offset = (avg_signal + 100) / 1000
            
            return {
                'latitude': base_lat + lat_offset,
                'longitude': base_lng + lng_offset,
                'accuracy': 1000
            }
        
        return {
            'latitude': 40.7128,
            'longitude': -74.0060,
            'accuracy': 5000
        }
    
    def get_location_from_wifi(self, wifi_data):
        """
        Get location from WiFi access points.
        wifi_data should contain:
        - wifiAccessPoints: array of {macAddress, signalStrength, channel, frequency}
        """
        if not self.api_key:
            return self._mock_location_from_wifi(wifi_data)
        
        try:
            payload = {
                "wifiAccessPoints": wifi_data
            }
            
            params = {'key': self.api_key}
            response = requests.post(self.base_url, json=payload, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'location' in data:
                    return {
                        'latitude': data['location']['lat'],
                        'longitude': data['location']['lng'],
                        'accuracy': data.get('accuracy', 100)
                    }
        except Exception as e:
            print(f"Error getting location from WiFi: {e}")
        
        return self._mock_location_from_wifi(wifi_data)
    
    def _mock_location_from_wifi(self, wifi_data):
        if wifi_data and len(wifi_data) > 0:
            avg_signal = sum(ap.get('signalStrength', -50) for ap in wifi_data) / len(wifi_data)
            
            base_lat = 40.7128
            base_lng = -74.0060
            
            lat_offset = (avg_signal + 100) / 2000
            lng_offset = (avg_signal + 100) / 2000
            
            return {
                'latitude': base_lat + lat_offset,
                'longitude': base_lng + lng_offset,
                'accuracy': 500
            }
        
        return {
            'latitude': 40.7128,
            'longitude': -74.0060,
            'accuracy': 5000
        }
    
    def search_places_nearby(self, latitude, longitude, radius=5000, keyword='event'):
        """
        Search for places/events near a location using Google Places API.
        """
        if not self.api_key:
            return self._mock_search_places_nearby(latitude, longitude, radius, keyword)
        
        try:
            params = {
                'location': f"{latitude},{longitude}",
                'radius': radius,
                'keyword': keyword,
                'key': self.api_key
            }
            
            response = requests.get(self.places_url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'results' in data:
                    events = []
                    for place in data['results'][:20]:
                        event = Event(
                            title=place.get('name', 'Unknown Event'),
                            description=place.get('vicinity', ''),
                            location=place.get('vicinity', ''),
                            latitude=place['geometry']['location']['lat'],
                            longitude=place['geometry']['location']['lng'],
                            start_time=datetime.now(),
                            end_time=None,
                            source='google_places',
                            url=place.get('url', ''),
                            attendees_estimate=self._estimate_from_place_type(place.get('types', []))
                        )
                        events.append(event)
                    return events
        except Exception as e:
            print(f"Error searching places nearby: {e}")
        
        return self._mock_search_places_nearby(latitude, longitude, radius, keyword)
    
    def _mock_search_places_nearby(self, latitude, longitude, radius, keyword):
        import random
        
        events = []
        for i in range(5):
            lat_offset = random.uniform(-0.01, 0.01)
            lng_offset = random.uniform(-0.01, 0.01)
            
            event = Event(
                title=f"{keyword.title()} Event {i+1}",
                description=f"Mock {keyword} event",
                location=f"Near location {i+1}",
                latitude=latitude + lat_offset,
                longitude=longitude + lng_offset,
                start_time=datetime.now(),
                end_time=None,
                source='google_places',
                url='',
                attendees_estimate=random.randint(10, 500)
            )
            events.append(event)
        
        return events
    
    def _estimate_from_place_type(self, place_types):
        type_estimates = {
            'stadium': 50000,
            'arena': 20000,
            'concert_hall': 5000,
            'theater': 1000,
            'bar': 200,
            'restaurant': 100,
            'park': 5000,
            'museum': 500,
            'shopping_mall': 1000
        }
        
        for place_type in place_types:
            if place_type in type_estimates:
                return type_estimates[place_type]
        
        return 100
    
    def reverse_geocode(self, latitude, longitude):
        """
        Convert coordinates to human-readable address.
        """
        if not self.api_key:
            return f"Location at {latitude:.4f}, {longitude:.4f}"
        
        try:
            url = "https://maps.googleapis.com/maps/api/geocode/json"
            params = {
                'latlng': f"{latitude},{longitude}",
                'key': self.api_key
            }
            
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'results' in data and len(data['results']) > 0:
                    return data['results'][0]['formatted_address']
        except Exception as e:
            print(f"Error reverse geocoding: {e}")
        
        return f"Location at {latitude:.4f}, {longitude:.4f}"
