#!/usr/bin/env python3
"""
Demo script to test the Event Tracker without running the full web server.
This demonstrates the core functionality of scraping and location services.
"""

import sys
sys.path.insert(0, '/workspace/event-tracker')

from src.services.aggregator import EventAggregator
from src.services.google_location import GoogleLocationService

def demo():
    print("=" * 60)
    print("🎯 Live Event Tracker - Demo")
    print("=" * 60)
    
    # Initialize aggregator (without API key for demo)
    aggregator = EventAggregator(google_api_key=None)
    
    print("\n1. Testing Google Location Service")
    print("-" * 60)
    
    # Test cell tower location
    mock_cell_towers = [
        {"cellId": 12345, "locationAreaCode": 100, "mobileCountryCode": 310, 
         "mobileNetworkCode": 410, "signalStrength": -75},
        {"cellId": 12346, "locationAreaCode": 100, "mobileCountryCode": 310, 
         "mobileNetworkCode": 410, "signalStrength": -80}
    ]
    
    location = aggregator.get_user_location_from_cell(mock_cell_towers)
    print(f"✓ Cell Tower Location: {location['latitude']:.4f}, {location['longitude']:.4f}")
    print(f"  Accuracy: {location['accuracy']}m")
    
    # Test WiFi location
    mock_wifi = [
        {"macAddress": "00:11:22:33:44:55", "signalStrength": -65},
        {"macAddress": "00:11:22:33:44:56", "signalStrength": -70}
    ]
    
    wifi_location = aggregator.get_user_location_from_wifi(mock_wifi)
    print(f"✓ WiFi Location: {wifi_location['latitude']:.4f}, {wifi_location['longitude']:.4f}")
    print(f"  Accuracy: {wifi_location['accuracy']}m")
    
    print("\n2. Testing Event Scraping")
    print("-" * 60)
    
    # Run a scrape cycle with mock data
    print("Scraping events for New York...")
    events = aggregator.run_full_scrape(
        location="New York",
        keywords=["concert", "meetup"],
        use_google_places=True,
        user_latitude=location['latitude'],
        user_longitude=location['longitude']
    )
    
    print(f"\n✓ Total events collected: {len(events)}")
    
    print("\n3. Testing Event Queries")
    print("-" * 60)
    
    # Get popular events
    popular = aggregator.get_popular_events(limit=3)
    print("\nTop 3 Most Popular Events:")
    for i, event in enumerate(popular, 1):
        print(f"  {i}. {event.title[:50]}")
        print(f"     Attendees: {event.attendees_estimate}")
        print(f"     Source: {event.source}")
    
    # Get most crowded event
    most_crowded = aggregator.get_most_crowded_event(
        latitude=location['latitude'],
        longitude=location['longitude'],
        radius_km=50
    )
    
    if most_crowded:
        print(f"\n🔥 Most Crowded Event Near You:")
        print(f"   Title: {most_crowded.title}")
        print(f"   Location: {most_crowded.location}")
        print(f"   Est. Attendees: {most_crowded.attendees_estimate}")
        print(f"   Source: {most_crowded.source}")
    
    print("\n4. Testing Search")
    print("-" * 60)
    
    search_results = aggregator.database.search_events("concert")
    print(f"Found {len(search_results)} events matching 'concert'")
    
    print("\n" + "=" * 60)
    print("✅ Demo completed successfully!")
    print("=" * 60)
    print("\nTo run the full web application:")
    print("  cd /workspace/event-tracker")
    print("  pip install -r requirements.txt")
    print("  python app.py")
    print("\nThen open http://localhost:5000 in your browser")
    print("=" * 60)

if __name__ == '__main__':
    demo()
