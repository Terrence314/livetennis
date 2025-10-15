# livetennis
Real-time tennis court availability tracker for Hong Kong tennis courts.

## Features

- **Real-time Availability**: View live availability for tennis courts across Hong Kong
- **Smart Filtering**: Filter by district, court type, and availability status
- **Search**: Quick search by venue name
- **Auto-refresh**: Automatically refreshes data every 5 minutes
- **CSV Import**: Upload CSV files to add or update location information

## CSV Import Feature

The application includes a CSV uploader that allows you to import and update tennis court location data.

### How to Use

1. Click "Choose CSV file..." to select a CSV file from your computer
2. Click "Import Data" to process and import the venues
3. The system will:
   - Update existing venues (matched by ID)
   - Add new venues that don't exist
   - Preserve existing time slot data for updated venues
   - Generate default time slots for new venues

### CSV Format

Your CSV file must include the following columns (in any order):

- `id` - Unique identifier for the venue (required)
- `name` - Venue name (required)
- `district` - District name (required): Hong Kong Island, Kowloon, or New Territories
- `address` - Full address (required)
- `courtType` - Type of court (required): Indoor, Outdoor, or Outdoor with Lighting
- `totalCourts` - Number of courts (required, must be a positive number)
- `contact` - Contact phone number (required)

### Example CSV

```csv
id,name,district,address,courtType,totalCourts,contact
"hk001","Victoria Park Tennis Courts","Hong Kong Island","1 Hing Fat Street, Causeway Bay","Outdoor with Lighting","14","2890 5824"
"kl001","King's Park Tennis Courts","Kowloon","12 Wylie Road, Yau Ma Tei","Outdoor","6","2385 7513"
```

### Download Template

Click the "Download Template" button to get a pre-formatted CSV template with example data that you can modify.

### Sample File

A sample CSV file (`sample_locations.csv`) is included in the repository for reference.

## Usage

Simply open `index.html` in a web browser to start using the application.

## Technologies

- Vanilla JavaScript
- HTML5
- CSS3 (with CSS custom properties for theming)
- FileReader API for CSV processing
