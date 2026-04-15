# Live Event Tracker App

A location-based live event tracker that scrapes the internet and social media platforms to find events and uses Google's cell location service to determine which events have the most attendees.

## Features

- **Multi-Platform Scraping**: Aggregates events from Twitter, Facebook, Eventbrite, and Google Places
- **Location-Based**: Uses Google's Cell Location API and WiFi positioning to determine user location
- **Real-Time Tracking**: Identifies the most crowded events near you
- **Attendee Estimation**: Estimates event attendance from social media signals
- **Web Interface**: Clean, responsive UI with auto-refresh capabilities
- **RESTful API**: Full API for integration with other applications

## Project Structure

```
event-tracker/
├── app.py                      # Flask web application
├── requirements.txt            # Python dependencies
├── config/
│   └── settings.py            # Configuration settings
├── src/
│   ├── models/
│   │   ├── event.py           # Event data model
│   │   └── database.py        # In-memory event database
│   ├── scrapers/
│   │   ├── base.py            # Base scraper class
│   │   ├── twitter_scraper.py # Twitter/X event scraper
│   │   ├── facebook_scraper.py# Facebook events scraper
│   │   └── eventbrite_scraper.py # Eventbrite scraper
│   ├── services/
│   │   ├── google_location.py # Google location services
│   │   └── aggregator.py      # Event aggregation service
│   └── utils/
├── templates/
│   └── index.html             # Main HTML template
└── static/
    ├── css/
    │   └── style.css          # Stylesheet
    └── js/
        └── app.js             # Frontend JavaScript
```

## Installation

1. Clone or navigate to the project directory:
```bash
cd /workspace/event-tracker
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables (optional):
```bash
export GOOGLE_MAPS_API_KEY=your_api_key_here
export GOOGLE_CELLS_API_KEY=your_api_key_here
export SECRET_KEY=your_secret_key
```

## Usage

### Running the Application

Start the Flask server:
```bash
python app.py
```

The application will be available at `http://localhost:5000`

### Using the Web Interface

1. Open your browser and navigate to `http://localhost:5000`
2. Click "📍 Use My Location" to get your current location
3. Enter keywords (e.g., "concert, festival, meetup") to search for specific events
4. Click "🔍 Search Events" to start scraping
5. View all events and the most crowded event near you

### API Endpoints

#### Get All Events
```
GET /api/events?latitude=40.7128&longitude=-74.0060&radius_km=50
```

#### Get Popular Events
```
GET /api/events/popular?limit=10
```

#### Get Most Crowded Event
```
GET /api/events/most-crowded?latitude=40.7128&longitude=-74.0060
```

#### Get Location from Cell Towers
```
POST /api/location/cell
Content-Type: application/json

{
  "cellTowers": [
    {
      "cellId": 12345,
      "locationAreaCode": 100,
      "mobileCountryCode": 310,
      "mobileNetworkCode": 410,
      "signalStrength": -75
    }
  ]
}
```

#### Get Location from WiFi
```
POST /api/location/wifi
Content-Type: application/json

{
  "wifiAccessPoints": [
    {
      "macAddress": "00:11:22:33:44:55",
      "signalStrength": -65
    }
  ]
}
```

#### Trigger Event Scrape
```
POST /api/scrape
Content-Type: application/json

{
  "location": "New York",
  "keywords": ["concert", "festival"],
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

#### Update Attendee Count
```
POST /api/event/<event_id>/attendee
Content-Type: application/json

{
  "cellTowers": [...]
}
```

#### Search Events
```
GET /api/search?q=concert
```

## How It Works

### 1. Location Detection
- Uses Google's Geolocation API with cell tower and WiFi data
- Falls back to browser's Geolocation API
- Can accept manual location input

### 2. Event Scraping
- **Twitter**: Searches for event-related tweets with time indicators
- **Facebook**: Scrapes public event pages
- **Eventbrite**: Extracts events from event listings
- **Google Places**: Finds venues and event locations nearby

### 3. Attendee Estimation
- Analyzes social media engagement
- Parses explicit attendee counts
- Uses venue capacity as a factor
- Updates based on real-time cell tower density

### 4. Event Ranking
- Ranks events by estimated attendance
- Filters by geographic proximity
- Updates in real-time as new data arrives

## Important Notes

### Legal Considerations
⚠️ **Important**: This application is for educational purposes. When deploying:

1. **Respect robots.txt**: Always check and respect website robots.txt files
2. **Rate Limiting**: Implement proper rate limiting to avoid overwhelming servers
3. **API Terms**: Comply with Twitter, Facebook, and Google API terms of service
4. **Authentication**: Use official APIs with proper authentication where required
5. **Privacy**: Do not collect or store personal information without consent

### Production Deployment
For production use:
- Replace the in-memory database with PostgreSQL/MongoDB
- Add Redis for caching and Celery for background tasks
- Implement proper authentication and rate limiting
- Use official APIs instead of web scraping where possible
- Add error handling and logging
- Deploy with Gunicorn or uWSGI behind Nginx

## Configuration

Edit `config/settings.py` to customize:
- Default location coordinates
- Search radius
- Scrape interval
- Maximum events to store

## Technologies Used

- **Backend**: Python, Flask
- **Scraping**: BeautifulSoup4, Requests
- **Location Services**: Google Geolocation API
- **Frontend**: HTML5, CSS3, JavaScript
- **Data Models**: Custom in-memory database

## License

This project is provided as-is for educational purposes.

## Contributing

Feel free to submit issues and enhancement requests!
