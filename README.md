
# Visitor Photo Slideshow Application

## 1. Project Overview

The Visitor Photo Slideshow Application is a web-based application that allows visitors to upload photographs and share approved photographs through a public slideshow.

Visitors can register using their name, upload photographs, view their personal photo collection, withdraw public display consent, and delete their photographs.

The application runs locally and is not deployed.

## 2. Features

- Visitor registration and authentication
- Multiple photograph uploads
- JPEG, PNG and WebP image support
- Image validation and WebP conversion
- Personal photo gallery
- Public slideshow of approved photographs
- Automatic slideshow playback
- Play, pause, previous and next controls
- Adjustable slideshow duration
- Full-screen slideshow
- Consent withdrawal
- Photo deletion
- Responsive user interface

## 3. Technology Stack

### Frontend
- React
- Vite
- Axios
- React Router
- CSS

### Backend
- Node.js
- Express.js
- SQLite
- better-sqlite3
- Multer
- Sharp
- Helmet
- Zod

### Testing
- Node.js Test Runner
- Supertest

## 4. Project Structure

visitor-photo-slideshow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
│   ├── tests/
│   ├── uploads/
│   ├── data/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
├── docs/
├── .gitignore
└── README.md

## 5. Requirements

- Node.js 24 or compatible supported version
- npm
- Visual Studio Code (recommended)
- Git

## 6. Installation

Clone the repository:

git clone YOUR_GITHUB_REPOSITORY_URL

Open the project:

cd visitor-photo-slideshow

Install frontend dependencies:

cd frontend
npm install

Install backend dependencies:

cd ../backend
npm install

Create backend/.env using backend/.env.example.

Create frontend/.env with:

VITE_API_URL=http://localhost:5000/api

## 7. Running the Application

Start the backend:

cd backend
npm run dev

Start the frontend in a second terminal:

cd frontend
npm run dev

Open the local frontend address displayed by Vite.

The backend API runs on port 5000.

## 8. Testing

Run backend automated tests:

cd backend
npm test

The current automated test suite contains nine tests, all passing in the recorded test run.

## 9. Application Routes

| Route | Purpose |
|---|---|
| / | Visitor registration |
| /upload | Upload photographs |
| /gallery | Personal photo gallery |
| /slideshow | Public photo slideshow |

## 10. Privacy and Security

- Visitor authentication uses an HTTP-only cookie.
- Visitor tokens are stored as hashes in the database.
- Uploaded files are validated.
- Image files are converted to WebP.
- Public photographs require consent.
- Visitors can withdraw consent.
- Visitors can delete their photographs.
- Private photo collections require authentication.

## 11. Storage

The application uses SQLite for database storage and the local filesystem for uploaded photographs.

Uploaded photographs are stored in backend/uploads.

The SQLite database is stored in backend/data.

## 12. Deployment

This project is designed to run locally.

It has not been deployed to a public hosting platform.
