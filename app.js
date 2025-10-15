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
            // CSV Uploader elements
            uploadArea: document.getElementById('uploadArea'),
            csvFileInput: document.getElementById('csvFileInput'),
            browseBtn: document.getElementById('browseBtn'),
            uploadActions: document.getElementById('uploadActions'),
            importBtn: document.getElementById('importBtn'),
            cancelBtn: document.getElementById('cancelBtn'),
            uploadProgress: document.getElementById('uploadProgress'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText'),
            uploadResults: document.getElementById('uploadResults'),
            resultsContent: document.getElementById('resultsContent'),
            downloadTemplate: document.getElementById('downloadTemplate')
        };
    }

    setupEventListeners() {
        this.elements.manualRefresh.addEventListener('click', () => this.manualRefresh());
        this.elements.searchInput.addEventListener('input', () => this.applyFilters());
        this.elements.districtFilter.addEventListener('change', () => this.applyFilters());
        this.elements.courtTypeFilter.addEventListener('change', () => this.applyFilters());
        this.elements.availabilityFilter.addEventListener('change', () => this.applyFilters());
        
        // CSV Uploader event listeners
        this.setupCSVUploaderListeners();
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

    // CSV Uploader Methods
    setupCSVUploaderListeners() {
        // File input change
        this.elements.csvFileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Browse button click
        this.elements.browseBtn.addEventListener('click', () => this.elements.csvFileInput.click());
        
        // Upload area click
        this.elements.uploadArea.addEventListener('click', () => this.elements.csvFileInput.click());
        
        // Drag and drop events
        this.elements.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.elements.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.elements.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Action buttons
        this.elements.importBtn.addEventListener('click', () => this.importCSVData());
        this.elements.cancelBtn.addEventListener('click', () => this.cancelImport());
        this.elements.downloadTemplate.addEventListener('click', () => this.downloadTemplate());
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file && file.type === 'text/csv') {
            this.selectedFile = file;
            this.showUploadActions();
        } else {
            this.showError('Please select a valid CSV file.');
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        this.elements.uploadArea.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.preventDefault();
        this.elements.uploadArea.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        this.elements.uploadArea.classList.remove('dragover');
        
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type === 'text/csv') {
                this.selectedFile = file;
                this.elements.csvFileInput.files = files;
                this.showUploadActions();
            } else {
                this.showError('Please drop a valid CSV file.');
            }
        }
    }

    showUploadActions() {
        this.elements.uploadActions.style.display = 'flex';
        this.elements.uploadArea.style.display = 'none';
    }

    hideUploadActions() {
        this.elements.uploadActions.style.display = 'none';
        this.elements.uploadArea.style.display = 'block';
        this.elements.uploadProgress.style.display = 'none';
        this.elements.uploadResults.style.display = 'none';
        this.selectedFile = null;
        this.elements.csvFileInput.value = '';
    }

    async importCSVData() {
        if (!this.selectedFile) {
            this.showError('No file selected.');
            return;
        }

        try {
            this.showProgress(0, 'Reading file...');
            
            const csvText = await this.readFileAsText(this.selectedFile);
            this.showProgress(25, 'Parsing CSV...');
            
            const csvData = this.parseCSV(csvText);
            this.showProgress(50, 'Validating data...');
            
            const validationResult = this.validateCSVData(csvData);
            if (!validationResult.isValid) {
                this.showError(`Validation failed: ${validationResult.errors.join(', ')}`);
                return;
            }
            
            this.showProgress(75, 'Importing data...');
            
            // Import the data into the application
            const importResult = this.importLocationData(csvData);
            this.showProgress(100, 'Import complete!');
            
            this.showImportResults(importResult);
            
        } catch (error) {
            this.showError(`Import failed: ${error.message}`);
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
        const lines = csvText.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
            throw new Error('CSV file must have at least a header row and one data row');
        }

        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                data.push(row);
            }
        }

        return { headers, data };
    }

    validateCSVData(csvData) {
        const requiredFields = ['id', 'name', 'district', 'address', 'courtType', 'totalCourts', 'contact'];
        const errors = [];

        // Check if all required headers are present
        const missingHeaders = requiredFields.filter(field => !csvData.headers.includes(field));
        if (missingHeaders.length > 0) {
            errors.push(`Missing required columns: ${missingHeaders.join(', ')}`);
        }

        // Validate each row
        csvData.data.forEach((row, index) => {
            const rowNum = index + 2; // +2 because we start from row 2 (after header)
            
            requiredFields.forEach(field => {
                if (!row[field] || row[field].trim() === '') {
                    errors.push(`Row ${rowNum}: Missing value for ${field}`);
                }
            });

            // Validate totalCourts is a number
            if (row.totalCourts && isNaN(parseInt(row.totalCourts))) {
                errors.push(`Row ${rowNum}: totalCourts must be a number`);
            }
        });

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    importLocationData(csvData) {
        const results = {
            imported: 0,
            updated: 0,
            errors: []
        };

        csvData.data.forEach((row, index) => {
            try {
                const venueData = {
                    id: row.id,
                    name: row.name,
                    district: row.district,
                    address: row.address,
                    courtType: row.courtType,
                    totalCourts: parseInt(row.totalCourts),
                    contact: row.contact,
                    timeSlots: this.generateDefaultTimeSlots(parseInt(row.totalCourts))
                };

                // Check if venue already exists
                const existingIndex = this.venues.findIndex(v => v.id === venueData.id);
                if (existingIndex >= 0) {
                    // Update existing venue
                    this.venues[existingIndex] = venueData;
                    results.updated++;
                } else {
                    // Add new venue
                    this.venues.push(venueData);
                    results.imported++;
                }
            } catch (error) {
                results.errors.push(`Row ${index + 2}: ${error.message}`);
            }
        });

        // Refresh the display
        this.applyFilters();
        this.updateLastUpdated();

        return results;
    }

    generateDefaultTimeSlots(totalCourts) {
        const timeSlots = [];
        for (let hour = 7; hour <= 14; hour++) {
            const time = `${hour.toString().padStart(2, '0')}:00-${(hour + 1).toString().padStart(2, '0')}:00`;
            const available = Math.floor(Math.random() * (totalCourts + 1));
            const status = available === 0 ? 'full' : available < totalCourts * 0.3 ? 'limited' : 'available';
            
            timeSlots.push({
                time,
                available,
                total: totalCourts,
                status
            });
        }
        return timeSlots;
    }

    showProgress(percentage, message) {
        this.elements.uploadProgress.style.display = 'block';
        this.elements.progressFill.style.width = `${percentage}%`;
        this.elements.progressText.textContent = message;
    }

    showImportResults(results) {
        this.elements.uploadResults.style.display = 'block';
        
        let content = `
            <div class="status status--success">Import completed successfully!</div>
            <p><strong>Imported:</strong> ${results.imported} new venues</p>
            <p><strong>Updated:</strong> ${results.updated} existing venues</p>
        `;
        
        if (results.errors.length > 0) {
            content += `<p><strong>Errors:</strong></p><ul>`;
            results.errors.forEach(error => {
                content += `<li>${error}</li>`;
            });
            content += `</ul>`;
        }
        
        this.elements.resultsContent.innerHTML = content;
        
        // Hide progress and show actions again
        this.elements.uploadProgress.style.display = 'none';
        this.elements.uploadActions.style.display = 'flex';
    }

    showError(message) {
        this.elements.uploadResults.style.display = 'block';
        this.elements.resultsContent.innerHTML = `
            <div class="status status--error">${message}</div>
        `;
        this.elements.uploadProgress.style.display = 'none';
        this.elements.uploadActions.style.display = 'flex';
    }

    cancelImport() {
        this.hideUploadActions();
    }

    downloadTemplate() {
        const templateData = [
            ['id', 'name', 'district', 'address', 'courtType', 'totalCourts', 'contact'],
            ['hk001', 'Victoria Park Tennis Courts', 'Hong Kong Island', '1 Hing Fat Street, Causeway Bay', 'Outdoor with Lighting', '14', '2890 5824'],
            ['kl001', 'King\'s Park Tennis Courts', 'Kowloon', '12 Wylie Road, Yau Ma Tei', 'Outdoor', '6', '2385 7513'],
            ['nt001', 'Sha Tin Sports Centre', 'New Territories', '1 Yuen Wo Road, Sha Tin', 'Indoor', '4', '2605 4540']
        ];

        const csvContent = templateData.map(row => 
            row.map(field => `"${field}"`).join(',')
        ).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tennis_courts_template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TennisCourtTracker();
});