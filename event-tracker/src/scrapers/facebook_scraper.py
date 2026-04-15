import requests
from bs4 import BeautifulSoup
from datetime import datetime
from src.scrapers.base import BaseScraper
from src.models.event import Event

class FacebookScraper(BaseScraper):
    def __init__(self):
        super().__init__()
        self.base_url = "https://www.facebook.com/events"
    
    def scrape(self, location=None, keywords=None):
        events = []
        
        if not keywords:
            keywords = ['event', 'concert', 'festival', 'meetup', 'party']
        
        for keyword in keywords:
            try:
                search_url = f"{self.base_url}/search/?q={keyword}"
                if location:
                    search_url += f"&t=event&epa=FILTER_SEARCH&location_filter={location}"
                
                headers = {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
                
                response = requests.get(search_url, headers=headers, timeout=10)
                
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, 'lxml')
                    event_cards = soup.find_all('div', class_=['x1i10hfl', 'xjbqb8w'], limit=20)
                    
                    for card in event_cards:
                        event_data = self._parse_event_card(card, keyword, location)
                        if event_data:
                            events.append(event_data)
            
            except Exception as e:
                print(f"Error scraping Facebook for '{keyword}': {e}")
        
        return events
    
    def _parse_event_card(self, card_element, keyword, location):
        try:
            title_elem = card_element.find('a', href=lambda x: x and '/events/' in x)
            if not title_elem:
                return None
            
            title = title_elem.get_text(strip=True)
            url = title_elem.get('href', '')
            if url and not url.startswith('http'):
                url = f"https://www.facebook.com{url}"
            
            time_elem = card_element.find('span', string=lambda x: x and any(word in x.lower() for word in ['today', 'tomorrow', 'at']))
            time_str = time_elem.get_text(strip=True) if time_elem else None
            
            location_elem = card_element.find('span', string=lambda x: x and len(x) < 100)
            event_location = location_elem.get_text(strip=True) if location_elem else location
            
            attendees_text = card_element.get_text()
            attendees_estimate = self._estimate_attendees(attendees_text)
            
            return Event(
                title=title[:100],
                description=f"{keyword} event",
                location=event_location or "Unknown",
                latitude=None,
                longitude=None,
                start_time=self.parse_event_time(time_str),
                end_time=None,
                source='facebook',
                url=url or 'https://www.facebook.com/events',
                attendees_estimate=attendees_estimate
            )
        except Exception as e:
            print(f"Error parsing Facebook event card: {e}")
        
        return None
    
    def _estimate_attendees(self, text):
        import re
        
        patterns = [
            (r'(\d+)\s*going', 1),
            (r'(\d+)\s*interested', 0.5),
            (r'(\d+)\s*people', 1),
            (r'(\d+)\s*attendees', 1),
            (r'hundreds', 200),
            (r'thousands', 1000)
        ]
        
        for pattern, multiplier in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                base_num = int(match.group(1))
                return int(base_num * multiplier)
        
        if 'everyone' in text.lower() or 'all' in text.lower():
            return 100
        
        return 20
