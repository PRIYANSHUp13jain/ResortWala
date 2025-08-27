// Check if listing and geometry exist and coordinates are valid
if (!listing || !listing.geometry || !listing.geometry.coordinates || listing.geometry.coordinates.length === 0 || 
    listing.geometry.coordinates[0] === undefined || listing.geometry.coordinates[1] === undefined) {
    console.error("Listing coordinates not found or invalid");
    // Set default coordinates (Delhi, India)
    var coordinates = [28.6139, 77.2090];
} else {
    // Leaflet expects [lat, lng], Mapbox uses [lng, lat]
    // So we need to reverse the coordinates
    var coordinates = [listing.geometry.coordinates[1], listing.geometry.coordinates[0]];
}

console.log("Using coordinates:", coordinates);

// Initialize the map
const map = L.map('map').setView(coordinates, 9);

// Add OpenStreetMap tiles
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Create custom red marker
const redIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Add marker with popup
const marker = L.marker(coordinates, {icon: redIcon})
    .addTo(map)
    .bindPopup(`<h4>${listing.title}</h4><p>Exact Location will be provided after Booking</p>`)
    .openPopup();

// Force map to refresh after a short delay
setTimeout(() => {
    map.invalidateSize();
}, 100);