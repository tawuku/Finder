let currentLatitude = null;
let currentLongitude = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    loadEvents();
});

// Get user's current location using browser Geolocation API
function getLocation() {
    const statusText = document.getElementById('statusText');
    statusText.textContent = 'Getting location...';
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                currentLatitude = position.coords.latitude;
                currentLongitude = position.coords.longitude;
                
                statusText.textContent = `Location: ${currentLatitude.toFixed(4)}, ${currentLongitude.toFixed(4)}`;
                
                // Load events for this location
                loadEvents(currentLatitude, currentLongitude);
                
                // Update most crowded event
                updateMostCrowdedEvent(currentLatitude, currentLongitude);
            },
            function(error) {
                statusText.textContent = 'Location access denied';
                console.error('Error getting location:', error);
                alert('Unable to get your location. Please enter a city name instead.');
            }
        );
    } else {
        statusText.textContent = 'Geolocation not supported';
        alert('Geolocation is not supported by your browser');
    }
}

// Trigger scraping for events
async function triggerScrape() {
    const location = document.getElementById('location').value;
    const keywords = document.getElementById('keywords').value;
    const statusText = document.getElementById('statusText');
    
    statusText.textContent = 'Searching for events...';
    
    try {
        const response = await fetch('/api/scrape', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                location: location || null,
                keywords: keywords ? keywords.split(',').map(k => k.trim()) : null,
                latitude: currentLatitude,
                longitude: currentLongitude
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            statusText.textContent = `Found ${data.count} events!`;
            loadEvents(currentLatitude, currentLongitude);
            if (currentLatitude && currentLongitude) {
                updateMostCrowdedEvent(currentLatitude, currentLongitude);
            }
        } else {
            statusText.textContent = 'Error searching events';
        }
    } catch (error) {
        statusText.textContent = 'Error connecting to server';
        console.error('Error:', error);
    }
}

// Load and display events
async function loadEvents(latitude = null, longitude = null) {
    const eventList = document.getElementById('eventList');
    const eventCount = document.getElementById('eventCount');
    const statusText = document.getElementById('statusText');
    
    eventList.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading events...</p></div>';
    
    try {
        let url = '/api/events?';
        if (latitude && longitude) {
            url += `latitude=${latitude}&longitude=${longitude}&radius_km=50`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        eventCount.textContent = `Events: ${data.count}`;
        
        if (data.events.length === 0) {
            eventList.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No events found. Try searching with different keywords or location.</p>';
            return;
        }
        
        eventList.innerHTML = '';
        data.events.forEach(event => {
            const card = createEventCard(event);
            eventList.appendChild(card);
        });
        
        statusText.textContent = 'Events loaded successfully';
    } catch (error) {
        eventList.innerHTML = '<p style="text-align: center; color: #f5576c; padding: 40px;">Error loading events</p>';
        statusText.textContent = 'Error loading events';
        console.error('Error:', error);
    }
}

// Update the most crowded event section
async function updateMostCrowdedEvent(latitude, longitude) {
    const section = document.getElementById('mostCrowdedSection');
    const cardContainer = document.getElementById('mostCrowdedCard');
    
    try {
        const response = await fetch(`/api/events/most-crowded?latitude=${latitude}&longitude=${longitude}&radius_km=50`);
        const data = await response.json();
        
        if (data.success && data.event) {
            section.style.display = 'block';
            cardContainer.innerHTML = '';
            const card = createEventCard(data.event, true);
            cardContainer.appendChild(card);
        } else {
            section.style.display = 'none';
        }
    } catch (error) {
        console.error('Error updating most crowded event:', error);
        section.style.display = 'none';
    }
}

// Create an event card element
function createEventCard(event, highlighted = false) {
    const card = document.createElement('div');
    card.className = `event-card ${highlighted ? 'highlighted' : ''}`;
    
    const sourceLabel = event.source.charAt(0).toUpperCase() + event.source.slice(1);
    
    let timeDisplay = '';
    if (event.start_time) {
        const startDate = new Date(event.start_time);
        timeDisplay = `<div class="time">📅 ${startDate.toLocaleDateString()} at ${startDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>`;
    }
    
    card.innerHTML = `
        <h3>${escapeHtml(event.title)}</h3>
        <div class="location">📍 ${escapeHtml(event.location)}</div>
        <div class="attendees">👥 Est. Attendees: ${event.attendees_estimate || 'Unknown'}</div>
        ${timeDisplay}
        <span class="source">${sourceLabel}</span>
    `;
    
    if (event.url) {
        card.style.cursor = 'pointer';
        card.onclick = () => window.open(event.url, '_blank');
    }
    
    return card;
}

// Helper function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto-refresh events every 5 minutes
setInterval(function() {
    if (currentLatitude && currentLongitude) {
        loadEvents(currentLatitude, currentLongitude);
        updateMostCrowdedEvent(currentLatitude, currentLongitude);
    }
}, 300000);
