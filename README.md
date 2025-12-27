# WCLN Cricket Website

A modern, real-time cricket scores and updates website with a responsive design.

## Features

- Live cricket scores with auto-updates
- Match schedules and results
- Team and player rankings
- News and updates
- Responsive design for all devices
- Real-time updates using WebSockets

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

## Getting Started

1. **Navigate to the project directory**
   ```bash
   cd wcln
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory and add your API key:
   ```
   CRICKET_API_KEY=your_api_key_here
   PORT=3000
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Visit `http://localhost:3000` in your web browser.

## Project Structure

```
wcln/
├── public/                 # Static files
│   ├── css/               # Stylesheets
│   ├── js/                # Client-side JavaScript
│   └── images/            # Image assets
├── server.js              # Express server
├── package.json           # Project dependencies
└── README.md              # This file
```

## API Integration

The website uses the CricAPI for live cricket data. You'll need to sign up for an API key at [CricAPI](https://www.cricapi.com/) and add it to your `.env` file.

## Deployment

1. **Build for production**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

## Contributing

1. Fork the repository
2. Create a new branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Contact

For any questions or feedback, please contact [your-email@example.com](mailto:your-email@example.com)
