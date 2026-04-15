import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
    
    # Google APIs
    GOOGLE_MAPS_API_KEY = os.environ.get('GOOGLE_MAPS_API_KEY', '')
    GOOGLE_CELLS_API_KEY = os.environ.get('GOOGLE_CELLS_API_KEY', '')
    
    # Database
    DATABASE_URL = os.environ.get('DATABASE_URL', 'sqlite:///events.db')
    
    # Redis/Celery
    REDIS_URL = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
    
    # Scraper settings
    SCRAPE_INTERVAL = int(os.environ.get('SCRAPE_INTERVAL', '300'))  # 5 minutes
    MAX_EVENTS = int(os.environ.get('MAX_EVENTS', '1000'))
    
    # Location settings
    DEFAULT_LAT = float(os.environ.get('DEFAULT_LAT', '40.7128'))  # NYC
    DEFAULT_LNG = float(os.environ.get('DEFAULT_LNG', '-74.0060'))
    SEARCH_RADIUS_KM = int(os.environ.get('SEARCH_RADIUS_KM', '50'))
