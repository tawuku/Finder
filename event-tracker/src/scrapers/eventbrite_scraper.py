import requests
from bs4 import BeautifulSoup
from datetime import datetime
from src.scrapers.base import BaseScraper
from src.models.event import Event

class EventbriteScraper(BaseScraper):
    def __init__(self):
        super().__init__()
        self.base_url = "https://www.eventbrite.com"
        self.api_base = "https://www.eventbriteapi.com/v3"
    
    def scrape(self, location=None, keywords=None):
        events = []
        
        if not keywords:
            keywords = ['event', 'concert', 'festival', 'meetup', 'conference', 'workshop']
        
        for keyword in keywords:
            try:
                search_url = f"{self.base_url}/d/{location or 'online'}/{keyword}/"
                
                headers = {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
                
                response = requests.get(search_url, headers=headers, timeout=10)
                
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, 'lxml')
                    event_cards = soup.find_all('div', {'data-automation': 'listing-card'}, limit=20)
                    
                    for card in event_cards:
                        event_data = self._parse_event_card(card, keyword, location)
                        if event_data:
                            events.append(event_data)
            
            except Exception as e:
                print(f"Error scraping Eventbrite for '{keyword}': {e}")
        
        return events
    
    def _parse_event_card(self, card_element, keyword, location):
        try:
            title_elem = card_element.find('a', class_=lambda x: x and 'listing-card__name' in x)
            if not title_elem:
                return None
            
            title = title_elem.get_text(strip=True)
            url = title_elem.get('href', '')
            if url and not url.startswith('http'):
                url = f"https://www.eventbrite.com{url}"
            
            date_elem = card_element.find('span', class_=lambda x: x and 'date' in x.lower())
            time_str = date_elem.get_text(strip=True) if date_elem else None
            
            location_elem = card_element.find('div', class_=lambda x: x and 'venue' in x.lower())
            event_location = location_elem.get_text(strip=True) if location_elem else location
            
            attendees_elem = card_element.find('span', string=lambda x: x and 'ticket' in x.lower())
            attendees_estimate = self._estimate_attendees(card_element.get_text())
            
            start_time = self.parse_event_time(time_str)
            end_time = None
            if start_time:
                end_time = start_time + datetime.timedelta(hours=2)
            
            return Event(
                title=title[:100],
                description=f"{keyword} event on Eventbrite",
                location=event_location or "Unknown",
                latitude=None,
                longitude=None,
                start_time=start_time,
                end_time=end_time,
                source='eventbrite',
                url=url or 'https://www.eventbrite.com',
                attendees_estimate=attendees_estimate
            )
        except Exception as e:
            print(f"Error parsing Eventbrite event card: {e}")
        
        return None
    
    def _estimate_attendees(self, text):
        import re
        
        patterns = [
            (r'(\d+)\s*tickets?', 1),
            (r'(\d+)\s*spots?', 1),
            (r'capacity:\s*(\d+)', 1),
            (r'sold out', 100),
            (r'limited', 30),
            (r'hundreds', 200),
            (r'thousands', 1000)
        ]
        
        for pattern, multiplier in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return int(match.group(1)) * multiplier
        
        price_match = re.search(r'\$(\d+)', text)
        if price_match:
            price = int(price_match.group(1))
            if price > 100:
                return 50
            elif price > 50:
                return 100
            else:
                return 200
        
        return 50
