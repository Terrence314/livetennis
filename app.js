class TennisCourtTracker {
    constructor() {
        this.apiEndpoint = 'https://data.smartplay.lcsd.gov.hk/rest/cms/api/v1/publ/contents/open-data/tennis/file';
        this.refreshInterval = 300000; // 5 minutes
        this.venues = [];
        this.filteredVenues = [];
        this.isDemo = false;
        this.isCsvMode = false;
        this.refreshTimer = null;
        this.countdownTimer = null;
        this.countdownSeconds = 300; // 5 minutes in seconds
        
        this.demoData = {
            venues: [
                {
                    id: "hk001",
                    name: "Victoria Park Tennis Courts",
                    district: "Hong Kong Island",
                    address: "1 Hing Fat Street, Causeway Bay",
                    courtType: "Outdoor with Lighting",
                    totalCourts: 14,
                    contact: "2890 5824",
                    timeSlots: [
                        {time: "07:00-08:00", available: 3, total: 14, status: "available"},
                        {time: "08:00-09:00", available: 1, total: 14, status: "limited"},
                        {time: "09:00-10:00", available: 0, total: 14, status: "full"},
                        {time: "10:00-11:00", available: 5, total: 14, status: "available"},
                        {time: "11:00-12:00", available: 8, total: 14, status: "available"},
                        {time: "12:00-13:00", available: 12, total: 14, status: "available"},
                        {time: "13:00-14:00", available: 6, total: 14, status: "available"},
                        {time: "14:00-15:00", available: 2, total: 14, status: "limited"}
                    ]
                },
                {
                    id: "kl001", 
                    name: "King's Park Tennis Courts",
                    district: "Kowloon",
                    address: "12 Wylie Road, Yau Ma Tei",
                    courtType: "Outdoor",
                    totalCourts: 6,
                    contact: "2385 7513",
                    timeSlots: [
                        {time: "07:00-08:00", available: 2, total: 6, status: "available"},
                        {time: "08:00-09:00", available: 0, total: 6, status: "full"},
                        {time: "09:00-10:00", available: 1, total: 6, status: "limited"},
                        {time: "10:00-11:00", available: 4, total: 6, status: "available"},
                        {time: "11:00-12:00", available: 6, total: 6, status: "available"},
                        {time: "12:00-13:00", available: 3, total: 6, status: "available"},
                        {time: "13:00-14:00", available: 1, total: 6, status: "limited"},
                        {time: "14:00-15:00", available: 0, total: 6, status: "full"}
                    ]
                },
                {
                    id: "nt001",
                    name: "Sha Tin Sports Centre",
                    district: "New Territories", 
                    address: "1 Yuen Wo Road, Sha Tin",
                    courtType: "Indoor",
                    totalCourts: 4,
                    contact: "2605 4540",
                    timeSlots: [
                        {time: "07:00-08:00", available: 4, total: 4, status: "available"},
                        {time: "08:00-09:00", available: 2, total: 4, status: "available"},
                        {time: "09:00-10:00", available: 0, total: 4, status: "full"},
                        {time: "10:00-11:00", available: 1, total: 4, status: "limited"},
                        {time: "11:00-12:00", available: 3, total: 4, status: "available"},
                        {time: "12:00-13:00", available: 4, total: 4, status: "available"},
                        {time: "13:00-14:00", available: 2, total: 4, status: "available"},
                        {time: "14:00-15:00", available: 1, total: 4, status: "limited"}
                    ]
                },
                {
                    id: "hk002",
                    name: "Happy Valley Recreation Ground",
                    district: "Hong Kong Island",
                    address: "6 Shan Kwong Road, Happy Valley",
                    courtType: "Outdoor",
                    totalCourts: 8,
                    contact: "2574 9122",
                    timeSlots: [
                        {time: "07:00-08:00", available: 5, total: 8, status: "available"},
                        {time: "08:00-09:00", available: 3, total: 8, status: "available"},
                        {time: "09:00-10:00", available: 1, total: 8, status: "limited"},
                        {time: "10:00-11:00", available: 0, total: 8, status: "full"},
                        {time: "11:00-12:00", available: 7, total: 8, status: "available"},
                        {time: "12:00-13:00", available: 4, total: 8, status: "available"},
                        {time: "13:00-14:00", available: 2, total: 8, status: "limited"},
                        {time: "14:00-15:00", available: 6, total: 8, status: "available"}
                    ]
                }
            ],
            lastUpdated: new Date().toISOString()
        };

        this.init();
    }

    init() {
        this.setupDOM();
        this.setupEventListeners();
        this.updateCurrentTime();
        this.loadCourtData();
        this.startTimers();
    }

    setupDOM() {
        this.elements = {
            currentTime: document.getElementById('currentTime'),
            lastUpdated: document.getElementById('lastUpdated'),
            countdown: document.getElementById('countdown'),
            manualRefresh: document.getElementById('manualRefresh'),
            demoBanner: document.getElementById('demoBanner'),
            loadingIndicator: document.getElementById('loadingIndicator'),
            searchInput: document.getElementById('searchInput'),
            districtFilter: document.getElementById('districtFilter'),
            courtTypeFilter: document.getElementById('courtTypeFilter'),
            availabilityFilter: document.getElementById('availabilityFilter'),
            courtsGrid: document.getElementById('courtsGrid'),
            noResults: document.getElementById('noResults'),
            csvFileInput: document.getElementById('csvFileInput'),
            csvImportBtn: document.getElementById('csvImportBtn'),
            csvTemplateBtn: document.getElementById('csvTemplateBtn'),
            csvClearBtn: document.getElementById('csvClearBtn'),
            csvStatus: document.getElementById('csvStatus')
        };
    }

    setupEventListeners() {
        this.elements.manualRefresh.addEventListener('click', () => this.manualRefresh());
        this.elements.searchInput.addEventListener('input', () => this.applyFilters());
        this.elements.districtFilter.addEventListener('change', () => this.applyFilters());
        this.elements.courtTypeFilter.addEventListener('change', () => this.applyFilters());
        this.elements.availabilityFilter.addEventListener('change', () => this.applyFilters());

        if (this.elements.csvImportBtn) {
            this.elements.csvImportBtn.addEventListener('click', () => this.handleCsvImport());
        }
        if (this.elements.csvTemplateBtn) {
            this.elements.csvTemplateBtn.addEventListener('click', () => this.downloadCsvTemplate());
        }
        if (this.elements.csvClearBtn) {
            this.elements.csvClearBtn.addEventListener('click', () => this.clearCsvMode());
        }
    }

    updateCurrentTime() {
        const now = new Date();
        this.elements.currentTime.textContent = now.toLocaleTimeString('en-HK', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
        setTimeout(() => this.updateCurrentTime(), 1000);
    }

    async loadCourtData() {
        this.showLoading(true);
        
        // When CSV mode is active, we keep using the imported data
        // and skip fetching from the remote API.
        if (this.isCsvMode) {
            this.updateLastUpdated();
            this.applyFilters();
            this.showLoading(false);
            return;
        }

        try {
            const response = await fetch(this.apiEndpoint, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                mode: 'cors'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.venues = this.parseAPIData(data);
            this.isDemo = false;
            this.elements.demoBanner.style.display = 'none';
            
        } catch (error) {
            console.warn('API fetch failed, using demo data:', error);
            this.venues = this.demoData.venues;
            this.isDemo = true;
            this.elements.demoBanner.style.display = 'flex';
        }
        
        this.updateLastUpdated();
        this.applyFilters();
        this.showLoading(false);
    }

    parseAPIData(data) {
        // This would parse the actual API response format
        // For now, assuming it matches our demo structure
        return data.venues || this.demoData.venues;
    }

    updateLastUpdated() {
        const now = new Date();
        this.elements.lastUpdated.textContent = `Last updated: ${now.toLocaleTimeString('en-HK', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        })}`;
    }

    showLoading(show) {
        this.elements.loadingIndicator.style.display = show ? 'flex' : 'none';
    }

    applyFilters() {
        const searchTerm = this.elements.searchInput.value.toLowerCase();
        const districtFilter = this.elements.districtFilter.value;
        const courtTypeFilter = this.elements.courtTypeFilter.value;
        const availabilityFilter = this.elements.availabilityFilter.value;

        this.filteredVenues = this.venues.filter(venue => {
            const matchesSearch = venue.name.toLowerCase().includes(searchTerm);
            const matchesDistrict = !districtFilter || venue.district === districtFilter;
            const matchesCourtType = !courtTypeFilter || venue.courtType === courtTypeFilter;
            const matchesAvailability = !availabilityFilter || this.getVenueAvailabilityStatus(venue) === availabilityFilter;

            return matchesSearch && matchesDistrict && matchesCourtType && matchesAvailability;
        });

        this.renderCourts();
    }

    getVenueAvailabilityStatus(venue) {
        const currentHour = new Date().getHours();
        const currentTimeSlot = venue.timeSlots.find(slot => {
            const slotHour = parseInt(slot.time.split(':')[0]);
            return slotHour === currentHour;
        });

        if (!currentTimeSlot) return 'available';
        return currentTimeSlot.status;
    }

    renderCourts() {
        if (this.filteredVenues.length === 0) {
            this.elements.courtsGrid.innerHTML = '';
            this.elements.noResults.style.display = 'block';
            return;
        }

        this.elements.noResults.style.display = 'none';
        
        this.elements.courtsGrid.innerHTML = this.filteredVenues.map(venue => 
            this.createCourtCard(venue)
        ).join('');
    }

    createCourtCard(venue) {
        const overallStatus = this.getOverallStatus(venue);
        const currentHour = new Date().getHours();
        
        return `
            <div class="court-card">
                <div class="court-header">
                    <h3 class="court-name">${venue.name}</h3>
                    <p class="court-location">${venue.address}</p>
                    <div class="court-info">
                        <span class="court-type">${venue.courtType}</span>
                        <span class="court-contact">☎ ${venue.contact}</span>
                    </div>
                </div>
                
                <div class="court-status">
                    <div class="overall-status">
                        <span class="status status--${overallStatus.class}">${overallStatus.text}</span>
                        <span>${venue.totalCourts} courts total</span>
                    </div>
                </div>
                
                <div class="time-slots">
                    ${venue.timeSlots.map(slot => {
                        const slotHour = parseInt(slot.time.split(':')[0]);
                        const isPast = slotHour < currentHour;
                        const slotClass = isPast ? 'past' : slot.status;
                        
                        return `
                            <div class="time-slot ${slotClass}">
                                <div class="slot-time">${slot.time}</div>
                                <div class="slot-availability">
                                    ${isPast ? 'Closed' : `${slot.available}/${slot.total}`}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    getOverallStatus(venue) {
        const currentHour = new Date().getHours();
        const availableSlots = venue.timeSlots.filter(slot => {
            const slotHour = parseInt(slot.time.split(':')[0]);
            return slotHour >= currentHour && slot.available > 0;
        });

        if (availableSlots.length === 0) {
            return { class: 'error', text: 'Fully Booked' };
        }

        const totalAvailable = availableSlots.reduce((sum, slot) => sum + slot.available, 0);
        const totalCapacity = availableSlots.reduce((sum, slot) => sum + slot.total, 0);
        const availabilityRatio = totalAvailable / totalCapacity;

        if (availabilityRatio > 0.5) {
            return { class: 'success', text: 'Good Availability' };
        } else if (availabilityRatio > 0.2) {
            return { class: 'warning', text: 'Limited Availability' };
        } else {
            return { class: 'error', text: 'Very Limited' };
        }
    }

    startTimers() {
        // Auto refresh timer
        this.refreshTimer = setInterval(() => {
            this.loadCourtData();
            this.resetCountdown();
        }, this.refreshInterval);

        // Countdown timer
        this.startCountdown();
    }

    startCountdown() {
        this.countdownSeconds = 300; // Reset to 5 minutes
        this.countdownTimer = setInterval(() => {
            this.countdownSeconds--;
            this.updateCountdownDisplay();
            
            if (this.countdownSeconds <= 0) {
                this.resetCountdown();
            }
        }, 1000);
    }

    resetCountdown() {
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
        }
        this.startCountdown();
    }

    updateCountdownDisplay() {
        const minutes = Math.floor(this.countdownSeconds / 60);
        const seconds = this.countdownSeconds % 60;
        this.elements.countdown.textContent = 
            `Next refresh in: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    async manualRefresh() {
        this.elements.manualRefresh.disabled = true;
        this.elements.manualRefresh.innerHTML = '<span class="refresh-icon">↻</span> Refreshing...';
        
        await this.loadCourtData();
        this.resetCountdown();
        
        this.elements.manualRefresh.disabled = false;
        this.elements.manualRefresh.innerHTML = '<span class="refresh-icon">↻</span> Refresh';
    }

    // --- CSV Import utilities ---
    showCsvStatus(message, type = 'info') {
        if (!this.elements.csvStatus) return;
        this.elements.csvStatus.textContent = message;
        this.elements.csvStatus.className = `csv-status ${type}`;
    }

    downloadCsvTemplate() {
        const headers = ['id','name','district','address','courtType','totalCourts','contact'];
        const sampleRow = ['hk999','Sample Venue','Hong Kong Island','1 Sample Road','Outdoor',8,'2123 4567'];
        const csv = `${headers.join(',')}\n${sampleRow.join(',')}\n`;
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'locations_template.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    clearCsvMode() {
        this.isCsvMode = false;
        if (this.elements.csvClearBtn) {
            this.elements.csvClearBtn.style.display = 'none';
        }
        if (this.elements.csvFileInput) {
            this.elements.csvFileInput.value = '';
        }
        this.showCsvStatus('', '');
        // Reload from API
        this.loadCourtData();
    }

    handleCsvImport() {
        const fileInput = this.elements.csvFileInput;
        if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
            this.showCsvStatus('Please choose a CSV file.', 'error');
            return;
        }
        const file = fileInput.files[0];

        this.elements.csvImportBtn.disabled = true;
        this.showCsvStatus('Parsing CSV...', 'info');

        // Use PapaParse (loaded in index.html)
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    const { addedCount, updatedCount, totalCount } = this.mergeCsvResults(results);
                    this.isCsvMode = true;
                    if (this.elements.csvClearBtn) {
                        this.elements.csvClearBtn.style.display = 'inline-flex';
                    }
                    this.applyFilters();
                    this.updateLastUpdated();
                    this.showCsvStatus(`Imported ${totalCount} rows: ${updatedCount} updated, ${addedCount} added.`, 'success');
                } catch (e) {
                    console.error(e);
                    this.showCsvStatus(`Import failed: ${e.message}`, 'error');
                } finally {
                    this.elements.csvImportBtn.disabled = false;
                }
            },
            error: (err) => {
                console.error(err);
                this.showCsvStatus(`Parse error: ${err?.message || 'Unknown error'}`, 'error');
                this.elements.csvImportBtn.disabled = false;
            }
        });
    }

    mergeCsvResults(results) {
        const required = ['id','name','district','address','courtType','totalCourts','contact'];
        const rawRows = Array.isArray(results?.data) ? results.data : [];

        // Normalize each row's keys into our required schema
        const rows = rawRows.map((raw) => this.normalizeCsvRow(raw)).filter(Boolean);

        if (rows.length === 0) {
            throw new Error('No valid rows found in CSV.');
        }

        // Validate headers presence by checking normalized keys exist in at least one row
        const hasAllFields = required.every((key) => key in rows[0]);
        if (!hasAllFields) {
            throw new Error('Missing required headers. Expected: id,name,district,address,courtType,totalCourts,contact');
        }

        // Build index for quick lookup
        const idToVenue = new Map(this.venues.map(v => [String(v.id), v]));
        let addedCount = 0;
        let updatedCount = 0;

        for (const row of rows) {
            const venueId = String(row.id).trim();
            if (!venueId) continue;

            const existing = idToVenue.get(venueId);
            if (existing) {
                existing.name = row.name;
                existing.district = row.district;
                existing.address = row.address;
                existing.courtType = row.courtType;
                existing.totalCourts = row.totalCourts;
                existing.contact = row.contact;
                // Keep existing timeSlots as-is when updating location info
                updatedCount++;
            } else {
                const newVenue = {
                    id: venueId,
                    name: row.name,
                    district: row.district,
                    address: row.address,
                    courtType: row.courtType,
                    totalCourts: row.totalCourts,
                    contact: row.contact,
                    timeSlots: this.generateDefaultTimeSlots(row.totalCourts)
                };
                this.venues.push(newVenue);
                idToVenue.set(venueId, newVenue);
                addedCount++;
            }
        }

        return { addedCount, updatedCount, totalCount: rows.length };
    }

    normalizeCsvRow(raw) {
        if (!raw || typeof raw !== 'object') return null;

        const get = (variants) => {
            for (const key of variants) {
                if (raw[key] !== undefined && raw[key] !== null && String(raw[key]).trim() !== '') {
                    return String(raw[key]).trim();
                }
            }
            return '';
        };

        const id = get(['id','ID','Id']);
        const name = get(['name','Name']);
        const district = get(['district','District']);
        const address = get(['address','Address']);
        const courtType = get(['courtType','CourtType','court_type','Court Type']);
        const totalCourtsStr = get(['totalCourts','TotalCourts','total_courts','Total Courts']);
        const contact = get(['contact','Contact','phone','Phone']);

        if (!id || !name) {
            return null;
        }

        const totalCourts = Number.parseInt(totalCourtsStr || '0', 10);
        return { id, name, district, address, courtType, totalCourts: Number.isFinite(totalCourts) ? totalCourts : 0, contact };
    }

    generateDefaultTimeSlots(totalCourts) {
        const slots = [];
        for (let hour = 7; hour <= 21; hour++) {
            const start = String(hour).padStart(2, '0');
            const end = String(hour + 1).padStart(2, '0');
            slots.push({
                time: `${start}:00-${end}:00`,
                available: totalCourts,
                total: totalCourts,
                status: 'available'
            });
        }
        return slots;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TennisCourtTracker();
});