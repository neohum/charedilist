# Internet Usage Tracker Project

## Overview
This project creates a service for collecting internet usage history from student Chromebooks with user consent and transmitting it daily to a Windows desktop app. Users are grouped by a shared code for data sharing. The system consists of three main components: a Chrome extension, a server, and a Windows app.

## Features
- **User Consent**: Collects browsing history only with explicit user permission.
- **Code-Based Grouping**: Users with the same numeric code can share and view data.
- **Automatic Transmission**: Data is sent daily from Chromebook to the server.
- **Data Viewing**: Windows app displays collected data filtered by code.

## Components

### 1. Chrome Extension (`chrome-extension/`)
Collects internet usage history from Chromebooks and sends it to the server.

**Files:**
- `manifest.json`: Extension manifest (Manifest V3).
- `background.js`: Background script for history collection and daily transmission.
- `popup.html`: Popup UI for code input and manual collection.
- `popup.js`: Handles popup interactions (code saving, collect button).
- `content.js`: Placeholder for content scripts (if needed).

**Permissions:**
- `history`: Access browsing history.
- `storage`: Store user code.
- `activeTab`: For popup interactions.

### 3. Electron App (`electron-app/`)
Windows 데스크톱 앱으로, 서버 역할도 겸함. 데이터를 수집하고 표시.

**Files:**
- `package.json`: Electron 및 서버 의존성.
- `main.js`: Electron 메인 프로세스 + Express 서버.
- `index.html`: UI.
- `renderer.js`: 클라이언트 측 로직.

**Dependencies:**
- Electron
- Express
- sqlite3

### 3. Server (`server/`)
Node.js server for data storage and API endpoints.

**Files:**
- `package.json`: Node.js dependencies.
- `server.js`: Express server with MongoDB integration.

**Endpoints:**
- `POST /upload`: Receives data with code and saves to DB.
- `GET /data/:code`: Returns data filtered by code.

**Dependencies:**
- Express.js
- Mongoose (MongoDB ODM)

### Chrome Extension Design
- **Color Palette**: Blue gradient (#667eea to #764ba2), Green buttons (#4CAF50).
- **UI Elements**: Gradient background, rounded inputs/buttons, emoji icons.
- **Example Layout**: Title, input field, buttons, status message.
- **Database**: MongoDB.
- **Tools**: VS Code, Git.

## Installation and Setup

### Prerequisites
- Node.js (for server)
- .NET 6 SDK (for Windows app)
- MongoDB (local or cloud)
- Chrome browser (for extension)

### 1. Clone or Setup Project
Ensure the project is in your workspace.

### 2. Server Setup
```bash
cd server
npm install
# Start MongoDB locally or set connection string
npm start
```
Server runs on `http://localhost:3000`.

### 3. Chrome Extension Setup
- Open Chrome and go to `chrome://extensions/`.
- Enable "Developer mode".
- Click "Load unpacked" and select the `chrome-extension` folder.
- Grant permissions when prompted.

### 4. Windows App Setup
```bash
cd windows-app
dotnet build
dotnet run
```

## Usage

### Chrome Extension
1. Click the extension icon in Chrome.
2. Enter a numeric code in the popup.
3. Click "Save Code".
4. Data is automatically sent daily. Manual collection via "Collect History".

### Windows App
1. Launch the app.
2. Enter the same code used in the extension.
3. Click "Load Data" to fetch and display history.

### Data Flow
1. User sets code in extension.
2. Extension collects history daily and sends to server with code.
3. Windows app queries server with code to view data.

## Security Considerations
- Use HTTPS in production.
- Implement authentication for API endpoints.
- Encrypt sensitive data.
- Ensure user consent is properly handled.

## Development Notes
- Test on Chromebook and Windows environments.
- Handle errors in network requests.
- Add logging for debugging.

## License
[Add license if applicable]

## Contributing
[Add contribution guidelines]