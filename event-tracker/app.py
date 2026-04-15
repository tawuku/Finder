from flask import Flask, render_template, request, jsonify
from src.services.aggregator import EventAggregator
from config.settings import Config

app = Flask(__name__)
app.config.from_object(Config)

aggregator = EventAggregator(google_api_key=app.config.get('GOOGLE_CELLS_API_KEY'))

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/events', methods=['GET'])
def get_events():
    latitude = request.args.get('latitude', type=float)
    longitude = request.args.get('longitude', type=float)
    radius_km = request.args.get('radius_km', default=50, type=int)
    
    if latitude and longitude:
        events_with_distance = aggregator.get_events_by_location(latitude, longitude, radius_km)
        events = [event.to_dict() for event, distance in events_with_distance]
    else:
        events = [event.to_dict() for event in aggregator.database.get_all_events()]
    
    return jsonify({
        'success': True,
        'count': len(events),
        'events': events
    })

@app.route('/api/events/popular', methods=['GET'])
def get_popular_events():
    limit = request.args.get('limit', default=10, type=int)
    events = aggregator.get_popular_events(limit=limit)
    
    return jsonify({
        'success': True,
        'count': len(events),
        'events': [event.to_dict() for event in events]
    })

@app.route('/api/events/most-crowded', methods=['GET'])
def get_most_crowded():
    latitude = request.args.get('latitude', type=float)
    longitude = request.args.get('longitude', type=float)
    radius_km = request.args.get('radius_km', default=50, type=int)
    
    event = aggregator.get_most_crowded_event(latitude, longitude, radius_km)
    
    if event:
        return jsonify({
            'success': True,
            'event': event.to_dict()
        })
    else:
        return jsonify({
            'success': False,
            'message': 'No events found'
        }), 404

@app.route('/api/location/cell', methods=['POST'])
def get_location_from_cell():
    data = request.get_json()
    cell_towers = data.get('cellTowers', [])
    
    if not cell_towers:
        return jsonify({
            'success': False,
            'message': 'No cell tower data provided'
        }), 400
    
    location = aggregator.get_user_location_from_cell(cell_towers)
    
    return jsonify({
        'success': True,
        'location': location
    })

@app.route('/api/location/wifi', methods=['POST'])
def get_location_from_wifi():
    data = request.get_json()
    wifi_points = data.get('wifiAccessPoints', [])
    
    if not wifi_points:
        return jsonify({
            'success': False,
            'message': 'No WiFi data provided'
        }), 400
    
    location = aggregator.get_user_location_from_wifi(wifi_points)
    
    return jsonify({
        'success': True,
        'location': location
    })

@app.route('/api/scrape', methods=['POST'])
def trigger_scrape():
    data = request.get_json() or {}
    location = data.get('location')
    keywords = data.get('keywords')
    latitude = data.get('latitude', type=float)
    longitude = data.get('longitude', type=float)
    
    events = aggregator.run_full_scrape(
        location=location,
        keywords=keywords,
        user_latitude=latitude,
        user_longitude=longitude
    )
    
    return jsonify({
        'success': True,
        'message': f'Scraped {len(events)} events',
        'count': len(events)
    })

@app.route('/api/event/<int:event_id>/attendee', methods=['POST'])
def update_attendee(event_id):
    data = request.get_json()
    cell_towers = data.get('cellTowers', [])
    
    new_count = aggregator.update_attendee_estimates(cell_towers, event_id)
    
    if new_count is not None:
        return jsonify({
            'success': True,
            'attendees_estimate': new_count
        })
    else:
        return jsonify({
            'success': False,
            'message': 'Event not found'
        }), 404

@app.route('/api/search', methods=['GET'])
def search_events():
    query = request.args.get('q', '')
    
    if not query:
        return jsonify({
            'success': False,
            'message': 'Search query required'
        }), 400
    
    results = aggregator.database.search_events(query)
    
    return jsonify({
        'success': True,
        'count': len(results),
        'events': [event.to_dict() for event in results]
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
