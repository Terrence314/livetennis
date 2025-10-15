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
            fileName: document.getElementById('fileName'),
            uploadBtn: document.getElementById('uploadBtn'),
            downloadTemplateBtn: document.getElementById('downloadTemplateBtn'),
            uploadFeedback: document.getElementById('uploadFeedback')
        };
    }

    setupEventListeners() {
        this.elements.manualRefresh.addEventListener('click', () => this.manualRefresh());
        this.elements.searchInput.addEventListener('input', () => this.applyFilters());
        this.elements.districtFilter.addEventListener('change', () => this.applyFilters());
        this.elements.courtTypeFilter.addEventListener('change', () => this.applyFilters());
        this.elements.availabilityFilter.addEventListener('change', () => this.applyFilters());
        
        // CSV Upload event listeners
        this.elements.csvFileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.elements.uploadBtn.addEventListener('click', () => this.handleUpload());
        this.elements.downloadTemplateBtn.addEventListener('click', () => this.downloadTemplate());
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

    // CSV Upload Methods
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.selectedFile = file;
            this.elements.fileName.textContent = file.name;
            this.elements.uploadBtn.disabled = false;
            this.hideFeedback();
        } else {
            this.selectedFile = null;
            this.elements.fileName.textContent = 'Choose CSV file...';
            this.elements.uploadBtn.disabled = true;
        }
    }

    async handleUpload() {
        if (!this.selectedFile) {
            this.showFeedback('Please select a CSV file first.', 'error');
            return;
        }

        this.elements.uploadBtn.disabled = true;
        this.elements.uploadBtn.innerHTML = '<span>⏳</span> Processing...';

        try {
            const csvText = await this.readFileAsText(this.selectedFile);
            const result = this.parseCSV(csvText);
            
            if (result.errors.length > 0) {
                this.showFeedback(`Errors found:\n${result.errors.join('\n')}`, 'error');
            } else if (result.data.length === 0) {
                this.showFeedback('No valid data found in CSV file.', 'warning');
            } else {
                this.importVenues(result.data);
                const { updated, added } = this.lastImportResult;
                this.showFeedback(
                    `Successfully imported ${result.data.length} venue(s). ${updated} updated, ${added} added.`, 
                    'success'
                );
                
                // Reset file input
                this.elements.csvFileInput.value = '';
                this.elements.fileName.textContent = 'Choose CSV file...';
                this.selectedFile = null;
            }
        } catch (error) {
            this.showFeedback(`Error processing file: ${error.message}`, 'error');
        } finally {
            this.elements.uploadBtn.disabled = false;
            this.elements.uploadBtn.innerHTML = '<span>📤</span> Import Data';
        }
    }

    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        const errors = [];
        const data = [];
        
        if (lines.length < 2) {
            errors.push('CSV file must contain a header row and at least one data row.');
            return { data: [], errors };
        }

        // Parse header
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const requiredFields = ['id', 'name', 'district', 'address', 'courttype', 'totalcourts', 'contact'];
        
        // Validate headers
        const missingHeaders = requiredFields.filter(field => !headers.includes(field));
        if (missingHeaders.length > 0) {
            errors.push(`Missing required columns: ${missingHeaders.join(', ')}`);
            return { data: [], errors };
        }

        // Parse data rows
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue; // Skip empty lines

            const values = this.parseCSVLine(line);
            
            if (values.length !== headers.length) {
                errors.push(`Row ${i + 1}: Column count mismatch (expected ${headers.length}, got ${values.length})`);
                continue;
            }

            const venue = {};
            headers.forEach((header, index) => {
                venue[header] = values[index].trim();
            });

            // Validate and convert data types
            const validationError = this.validateVenueData(venue, i + 1);
            if (validationError) {
                errors.push(validationError);
                continue;
            }

            // Convert to proper structure
            data.push({
                id: venue.id,
                name: venue.name,
                district: venue.district,
                address: venue.address,
                courtType: venue.courttype,
                totalCourts: parseInt(venue.totalcourts),
                contact: venue.contact,
                // Initialize with empty time slots or preserve existing ones
                timeSlots: []
            });
        }

        return { data, errors };
    }

    parseCSVLine(line) {
        const values = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current);

        return values.map(v => v.replace(/^"|"$/g, ''));
    }

    validateVenueData(venue, rowNum) {
        if (!venue.id || venue.id.length === 0) {
            return `Row ${rowNum}: ID is required`;
        }
        if (!venue.name || venue.name.length === 0) {
            return `Row ${rowNum}: Name is required`;
        }
        if (!venue.district || venue.district.length === 0) {
            return `Row ${rowNum}: District is required`;
        }
        if (!venue.address || venue.address.length === 0) {
            return `Row ${rowNum}: Address is required`;
        }
        if (!venue.courttype || venue.courttype.length === 0) {
            return `Row ${rowNum}: Court type is required`;
        }
        if (!venue.totalcourts || isNaN(parseInt(venue.totalcourts)) || parseInt(venue.totalcourts) <= 0) {
            return `Row ${rowNum}: Total courts must be a positive number`;
        }
        if (!venue.contact || venue.contact.length === 0) {
            return `Row ${rowNum}: Contact is required`;
        }
        return null;
    }

    importVenues(newVenues) {
        let updated = 0;
        let added = 0;

        newVenues.forEach(newVenue => {
            const existingIndex = this.venues.findIndex(v => v.id === newVenue.id);
            
            if (existingIndex !== -1) {
                // Update existing venue, preserve time slots if they exist
                const existingTimeSlots = this.venues[existingIndex].timeSlots || [];
                this.venues[existingIndex] = {
                    ...newVenue,
                    timeSlots: existingTimeSlots.length > 0 ? existingTimeSlots : this.generateDefaultTimeSlots(newVenue.totalCourts)
                };
                updated++;
            } else {
                // Add new venue with default time slots
                this.venues.push({
                    ...newVenue,
                    timeSlots: this.generateDefaultTimeSlots(newVenue.totalCourts)
                });
                added++;
            }
        });

        // Store the result counts for feedback
        this.lastImportResult = { updated, added };
        
        // Update the display
        this.applyFilters();
    }

    generateDefaultTimeSlots(totalCourts) {
        const timeSlots = [];
        for (let hour = 7; hour < 15; hour++) {
            const startTime = `${hour.toString().padStart(2, '0')}:00`;
            const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
            const available = Math.floor(Math.random() * (totalCourts + 1));
            
            let status = 'available';
            if (available === 0) {
                status = 'full';
            } else if (available <= Math.ceil(totalCourts * 0.3)) {
                status = 'limited';
            }

            timeSlots.push({
                time: `${startTime}-${endTime}`,
                available: available,
                total: totalCourts,
                status: status
            });
        }
        return timeSlots;
    }

    showFeedback(message, type) {
        this.elements.uploadFeedback.textContent = message;
        this.elements.uploadFeedback.className = `upload-feedback ${type}`;
        this.elements.uploadFeedback.style.display = 'block';
    }

    hideFeedback() {
        this.elements.uploadFeedback.style.display = 'none';
    }

    downloadTemplate() {
        const template = [
            ['id', 'name', 'district', 'address', 'courtType', 'totalCourts', 'contact'],
            ['hk001', 'Victoria Park Tennis Courts', 'Hong Kong Island', '1 Hing Fat Street, Causeway Bay', 'Outdoor with Lighting', '14', '2890 5824'],
            ['kl001', 'King\'s Park Tennis Courts', 'Kowloon', '12 Wylie Road, Yau Ma Tei', 'Outdoor', '6', '2385 7513'],
            ['nt001', 'Sha Tin Sports Centre', 'New Territories', '1 Yuen Wo Road, Sha Tin', 'Indoor', '4', '2605 4540']
        ];

        const csvContent = template.map(row => 
            row.map(cell => `"${cell}"`).join(',')
        ).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', 'tennis_courts_template.csv');
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TennisCourtTracker();
});