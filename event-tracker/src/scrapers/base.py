from datetime import datetime, timedelta
import re

class BaseScraper:
    def __init__(self):
        self.events = []
    
    def scrape(self, location=None, keywords=None):
        raise NotImplementedError
    
    def parse_event_time(self, time_str):
        if not time_str:
            return None
        
        time_str = time_str.strip().lower()
        
        try:
            if 'today' in time_str:
                base_date = datetime.now().date()
            elif 'tomorrow' in time_str:
                base_date = (datetime.now() + timedelta(days=1)).date()
            else:
                for fmt in ['%Y-%m-%d %H:%M', '%m/%d/%Y %H:%M', '%B %d, %Y at %I:%M %p']:
                    try:
                        return datetime.strptime(time_str, fmt)
                    except ValueError:
                        continue
                return None
            
            time_match = re.search(r'(\d{1,2}):?(\d{2})?\s*(am|pm)?', time_str)
            if time_match:
                hour = int(time_match.group(1))
                minute = int(time_match.group(2) or 0)
                am_pm = time_match.group(3)
                
                if am_pm == 'pm' and hour != 12:
                    hour += 12
                elif am_pm == 'am' and hour == 12:
                    hour = 0
                
                return datetime.combine(base_date, datetime.min.time().replace(hour=hour, minute=minute))
        except Exception as e:
            print(f"Error parsing time '{time_str}': {e}")
        
        return None
