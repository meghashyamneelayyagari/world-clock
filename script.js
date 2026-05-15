// A subset of timezones for autocomplete. In a real app, you'd use a larger JSON list.
const timeZones = Intl.supportedValuesOf('timeZone');

const localTimeEl = document.getElementById('local-time');
const localZoneEl = document.getElementById('local-zone');
const localOffsetEl = document.getElementById('local-offset');

const targetTimeEl = document.getElementById('target-time');
const targetZoneEl = document.getElementById('target-zone');
const targetOffsetEl = document.getElementById('target-offset');
const searchInput = document.getElementById('city-search');
const autocompleteList = document.getElementById('autocomplete-list');

let selectedTargetZone = null;

// Initialize Local Time
function updateLocalTime() {
    const now = new Date();
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    localTimeEl.textContent = now.toLocaleTimeString([], { hour12: false });
    localZoneEl.textContent = zone.replace('_', ' ');
    
    // Get GMT Offset
    const offset = -now.getTimezoneOffset() / 60;
    const offsetText = `GMT ${offset >= 0 ? '+' : ''}${offset}:00`;
    localOffsetEl.textContent = offsetText;
}

// Update Target Time
function updateTargetTime() {
    if (!selectedTargetZone) return;

    const now = new Date();
    try {
        const targetTime = now.toLocaleTimeString('en-GB', {
            timeZone: selectedTargetZone,
            hour12: false
        });
        
        const formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: selectedTargetZone,
            timeZoneName: 'shortOffset'
        });
        
        const parts = formatter.formatToParts(now);
        const offset = parts.find(p => p.type === 'timeZoneName').value;

        targetTimeEl.textContent = targetTime;
        targetZoneEl.textContent = selectedTargetZone.split('/').pop().replace('_', ' ');
        targetOffsetEl.textContent = offset;
    } catch (e) {
        console.error("Invalid Timezone");
    }
}

// Autocomplete Logic
searchInput.addEventListener('input', function() {
    const val = this.value;
    autocompleteList.innerHTML = '';
    if (!val) return false;

    const matches = timeZones.filter(tz => 
        tz.toLowerCase().includes(val.toLowerCase())
    ).slice(0, 5); // Limit to 5 results for UI cleanliness

    matches.forEach(match => {
        const b = document.createElement("DIV");
        b.innerHTML = `<strong>${match.substr(0, val.length)}</strong>${match.substr(val.length)}`;
        b.addEventListener("click", function() {
            searchInput.value = match;
            selectedTargetZone = match;
            autocompleteList.innerHTML = '';
            updateTargetTime();
        });
        autocompleteList.appendChild(b);
    });
});

// Run clocks every second
setInterval(() => {
    updateLocalTime();
    updateTargetTime();
}, 1000);

// Close autocomplete when clicking outside
document.addEventListener("click", (e) => {
    if (e.target !== searchInput) autocompleteList.innerHTML = '';
});

updateLocalTime();