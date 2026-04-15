import requests
from bs4 import BeautifulSoup
from datetime import datetime, timedelta
from src.scrapers.base import BaseScraper
from src.models.event import Event

class TwitterScraper(BaseScraper):
    def __init__(self):
        super().__init__()
        self.base_url = "https://twitter.com/search"
    
    def scrape(self, location=None, keywords=None):
        events = []
        
        if not keywords:
            keywords = ['event', 'concert', 'festival', 'meetup', 'conference', 'party']
        
        for keyword in keywords:
            query = f"{keyword} event"
            if location:
                query += f" near {location}"
            
            try:
                params = {
                    'q': query,
                    'f': 'live',
                    'lang': 'en'
                }
                
                headers = {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
                
                response = requests.get(self.base_url, params=params, headers=headers, timeout=10)
                
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, 'lxml')
                    tweets = soup.find_all('article', limit=20)
                    
                    for tweet in tweets:
                        event_data = self._parse_tweet(tweet, keyword, location)
                        if event_data:
                            events.append(event_data)
            
            except Exception as e:
                print(f"Error scraping Twitter for '{keyword}': {e}")
        
        return events
    
    def _parse_tweet(self, tweet_element, keyword, location):
        try:
            text_elem = tweet_element.find('div', {'lang': True})
            if not text_elem:
                return None
            
            text = text_elem.get_text()
            
            if any(word in text.lower() for word in ['today', 'tomorrow', 'tonight', 'join us', 'coming soon']):
                time_str = self._extract_time(text)
                
                return Event(
                    title=text[:100],
                    description=text,
                    location=location or "Unknown",
                    latitude=None,
                    longitude=None,
                    start_time=time_str,
                    end_time=None,
                    source='twitter',
                    url='https://twitter.com',
                    attendees_estimate=self._estimate_attendees(text)
                )
        except Exception as e:
            print(f"Error parsing tweet: {e}")
        
        return None
    
    def _extract_time(self, text):
        import re
        
        today_patterns = [
            r'today at (\d{1,2}:\d{2}\s*(?:am|pm)?)',
            r'tonight at (\d{1,2}:\d{2}\s*(?:am|pm)?)',
            r'(\d{1,2}:\d{2}\s*(?:am|pm)?)\s*today'
        ]
        
        tomorrow_patterns = [
            r'tomorrow at (\d{1,2}:\d{2}\s*(?:am|pm)?)',
            r'(\d{1,2}:\d{2}\s*(?:am|pm)?)\s*tomorrow'
        ]
        
        for pattern in today_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return self.parse_event_time(f"today at {match.group(1)}")
        
        for pattern in tomorrow_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return self.parse_event_time(f"tomorrow at {match.group(1)}")
        
        return None
    
    def _estimate_attendees(self, text):
        import re
        
        attendee_patterns = [
            (r'(\d+)\s*people', 1),
            (r'(\d+)\s*attendees', 1),
            (r'(\d+)\s*guests', 1),
            (r'over\s+(\d+)', 0.8),
            (r'more than\s+(\d+)', 0.8),
            (r'(\d+)\+', 1),
            (r'hundreds', 200),
            (r'thousands', 1000),
            (r'crowd', 50)
        ]
        
        for pattern, multiplier in attendee_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                if isinstance(multiplier, float):
                    return int(int(match.group(1)) * multiplier)
                elif isinstance(multiplier, int) and multiplier > 100:
                    return multiplier
                else:
                    return int(match.group(1)) * multiplier
        
        engagement_words = ['everyone', 'all', 'massive', 'huge', 'big']
        if any(word in text.lower() for word in engagement_words):
            return 50
        
        return 10
