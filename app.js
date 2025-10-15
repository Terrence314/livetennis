class TennisCourtTracker {
    constructor() {
        this.apiEndpoint = 'https://data.smartplay.lcsd.gov.hk/rest/cms/api/v1/publ/contents/open-data/tennis/file';
        this.refreshInterval = 300000; // 5 minutes
        this.venues = [];
        this.filteredVenues = [];
        this.isDemo = false;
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
            importCsvBtn: document.getElementById('importCsvBtn'),
            downloadTemplateBtn: document.getElementById('downloadTemplateBtn'),
            importStatus: document.getElementById('importStatus')
        };
    }

    setupEventListeners() {
        this.elements.manualRefresh.addEventListener('click', () => this.manualRefresh());
        this.elements.searchInput.addEventListener('input', () => this.applyFilters());
        this.elements.districtFilter.addEventListener('change', () => this.applyFilters());
        this.elements.courtTypeFilter.addEventListener('change', () => this.applyFilters());
        this.elements.availabilityFilter.addEventListener('change', () => this.applyFilters());

        // CSV import UI events
        if (this.elements.csvFileInput) {
            this.elements.csvFileInput.addEventListener('change', () => {
                const hasFile = this.elements.csvFileInput.files && this.elements.csvFileInput.files.length > 0;
                this.elements.importCsvBtn.disabled = !hasFile;
                this.setImportStatus('', 'info', false);
            });
        }
        if (this.elements.importCsvBtn) {
            this.elements.importCsvBtn.addEventListener('click', () => this.handleImportCsv());
        }
        if (this.elements.downloadTemplateBtn) {
            this.elements.downloadTemplateBtn.addEventListener('click', () => this.downloadCsvTemplate());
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

    // ===== CSV Import =====
    downloadCsvTemplate() {
        const headers = [
            'id','name','district','address','courtType','totalCourts','contact','timeSlots'
        ];
        const example = [
            'ex001',
            'Example Tennis Venue',
            'Kowloon',
            '123 Example Street',
            'Outdoor',
            '6',
            '2123 4567',
            // timeSlots as JSON string of array of objects with time, available, total, status
            '"[{\"time\":\"07:00-08:00\",\"available\":2,\"total\":6,\"status\":\"available\"}]"'
        ];
        const csvContent = `${headers.join(',')}\n${example.join(',')}`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'locations_template.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    setImportStatus(message, type = 'info', show = true) {
        if (!this.elements.importStatus) return;
        this.elements.importStatus.textContent = message;
        this.elements.importStatus.classList.remove('status--info','status--success','status--warning','status--error');
        this.elements.importStatus.classList.add(`status--${type}`);
        this.elements.importStatus.style.display = show ? 'inline-flex' : 'none';
    }

    handleImportCsv() {
        const file = this.elements.csvFileInput?.files?.[0];
        if (!file) {
            this.setImportStatus('Please choose a CSV file.', 'warning', true);
            return;
        }

        this.elements.importCsvBtn.disabled = true;
        this.setImportStatus('Parsing CSV...', 'info', true);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            transformHeader: h => h.trim(),
            complete: (results) => {
                try {
                    const venuesFromCsv = this.mapCsvRowsToVenues(results.data);
                    const mergeReport = this.mergeImportedVenues(venuesFromCsv);
                    this.applyFilters();
                    this.setImportStatus(`Imported ${mergeReport.added} new, updated ${mergeReport.updated}, skipped ${mergeReport.skipped}.`, 'success', true);
                } catch (e) {
                    console.error(e);
                    this.setImportStatus(`Import failed: ${e.message}`, 'error', true);
                } finally {
                    this.elements.importCsvBtn.disabled = false;
                }
            },
            error: (err) => {
                console.error(err);
                this.setImportStatus(`Parse error: ${err.message}`, 'error', true);
                this.elements.importCsvBtn.disabled = false;
            }
        });
    }

    mapCsvRowsToVenues(rows) {
        if (!Array.isArray(rows)) return [];
        const venues = [];
        for (const row of rows) {
            // Expected columns
            const id = (row.id || '').toString().trim();
            const name = (row.name || '').toString().trim();
            const district = (row.district || '').toString().trim();
            const address = (row.address || '').toString().trim();
            const courtType = (row.courtType || '').toString().trim();
            const totalCourts = Number(row.totalCourts || 0);
            const contact = (row.contact || '').toString().trim();
            let timeSlots = [];
            const timeSlotsRaw = row.timeSlots;
            if (typeof timeSlotsRaw === 'string' && timeSlotsRaw.trim().length > 0) {
                try {
                    timeSlots = JSON.parse(timeSlotsRaw);
                } catch (_) {
                    // try to recover simple semicolon format: 07:00-08:00|2|6|available;08:00-09:00|0|6|full
                    timeSlots = timeSlotsRaw.split(';').map(s => s.trim()).filter(Boolean).map(s => {
                        const [time, available, total, status] = s.split('|');
                        return { time, available: Number(available), total: Number(total), status };
                    });
                }
            }

            if (!id || !name) {
                continue; // skip invalid rows
            }
            venues.push({ id, name, district, address, courtType, totalCourts, contact, timeSlots });
        }
        return venues;
    }

    mergeImportedVenues(importedVenues) {
        let added = 0; let updated = 0; let skipped = 0;
        const byId = new Map(this.venues.map(v => [v.id, v]));
        for (const v of importedVenues) {
            if (!v.id) { skipped++; continue; }
            if (byId.has(v.id)) {
                const existing = byId.get(v.id);
                Object.assign(existing, v);
                updated++;
            } else {
                this.venues.push(v);
                added++;
            }
        }
        // After merge, update last updated and filtered list
        this.updateLastUpdated();
        return { added, updated, skipped };
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TennisCourtTracker();
});