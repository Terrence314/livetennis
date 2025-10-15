# HK Tennis Courts Tracker

A real-time tennis court availability tracker for Hong Kong public courts. This web application provides live updates on court availability across different districts in Hong Kong.

## Features

- **Real-time Updates**: Automatically refreshes court data every 5 minutes
- **Multi-District Support**: Covers Hong Kong Island, Kowloon, and New Territories
- **Advanced Filtering**: Filter by district, court type, and availability status
- **Search Functionality**: Search courts by venue name
- **Responsive Design**: Works on desktop and mobile devices
- **Dark Mode Support**: Automatic dark/light mode based on system preferences
- **Demo Mode**: Falls back to demo data when API is unavailable

## Court Types

- **Indoor**: Covered courts for year-round play
- **Outdoor**: Open-air courts
- **Outdoor with Lighting**: Outdoor courts with lighting for evening play

## Availability Status

- **Available**: Good availability (50%+ courts free)
- **Limited**: Limited availability (20-50% courts free)
- **Fully Booked**: No available courts
- **Past/Closed**: Time slots that have already passed

## Getting Started

### Prerequisites

- A modern web browser
- Python 3 (for local development server)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/hk-tennis-courts-tracker.git
cd hk-tennis-courts-tracker
```

2. Start the local development server:
```bash
npm start
# or
python -m http.server 8000
```

3. Open your browser and navigate to `http://localhost:8000`

## Usage

1. **Search Courts**: Use the search bar to find specific venues
2. **Filter by District**: Select from Hong Kong Island, Kowloon, or New Territories
3. **Filter by Court Type**: Choose Indoor, Outdoor, or Outdoor with Lighting
4. **Filter by Availability**: Show only available, limited, or fully booked courts
5. **Manual Refresh**: Click the refresh button to update data immediately

## API Integration

The application integrates with the Hong Kong Leisure and Cultural Services Department (LCSD) API to fetch real-time court availability data. When the API is unavailable, the application gracefully falls back to demo data.

## Project Structure

```
hk-tennis-courts-tracker/
├── index.html          # Main HTML file
├── app.js             # JavaScript application logic
├── style.css          # CSS styles and responsive design
├── package.json       # Project configuration
├── README.md          # Project documentation
└── .gitignore         # Git ignore rules
```

## Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS Grid and Flexbox
- **Vanilla JavaScript**: No frameworks, pure JavaScript
- **Fetch API**: For API calls
- **CSS Custom Properties**: For theming and responsive design

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Hong Kong Leisure and Cultural Services Department for providing the court data API
- The tennis community in Hong Kong for feedback and suggestions

## Support

If you encounter any issues or have suggestions, please open an issue on GitHub.
