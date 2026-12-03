
# Application Architecture

## 1. Overview

The Visitor Photo Slideshow Application uses a client-server architecture.

The frontend provides the user interface. The backend handles visitor registration, photo uploads, consent management, photo retrieval, and slideshow data. SQLite stores application records, while the local filesystem stores processed image files.

The application runs locally and is not deployed to a public server.

## 2. Technology Components

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React and Vite | User interface and slideshow |
| Backend | Node.js and Express | API and application logic |
| Database | SQLite | Visitor, photo, and consent records |
| Image processing | Sharp | Image validation, resizing, and WebP conversion |
| Upload handling | Multer | Receives uploaded files |
| HTTP client | Axios | Frontend-to-backend communication |

## 3. High-Level Architecture

```mermaid
flowchart TD
    A[Visitor using browser] --> B[React frontend]
    B -->|HTTP API requests| C[Express backend]
    C --> D[Visitor authentication]
    C --> E[Photo processing]
    C --> F[SQLite database]
    E --> G[Local uploads folder]
    F --> H[Visitor and photo records]
    F --> I[Consent history]
    B -->|Displays approved images| C
```

## 4. Application Locations

| Resource | Local location |
|---|---|
| Frontend | `frontend/` |
| Backend | `backend/` |
| Backend source code | `backend/src/` |
| SQLite database | `backend/data/visitor-slideshow.db` |
| Uploaded images | `backend/uploads/` |
| Documentation | `docs/` |

## 5. Application Ports

- Frontend development server: `http://localhost:5174`
- Backend API server: `http://localhost:5000`
- API base path: `http://localhost:5000/api`

The frontend communicates with the backend using Axios and sends browser cookies with requests.

## 6. Visitor Registration and Authentication

1. A visitor enters their name in the registration page.
2. The frontend sends a registration request to the backend.
3. The backend generates a random visitor token.
4. The backend stores a SHA-256 hash of the token in SQLite.
5. The original token is sent to the browser in an HTTP-only cookie.
6. Later authenticated requests use that cookie to identify the visitor.

The visitor token is not stored as plain text in the database.

## 7. Photo Upload Workflow

1. The visitor selects one or more photos.
2. The visitor confirms the photo consent checkbox.
3. The frontend sends the files using a multipart form request.
4. The backend checks the visitor session and request origin.
5. Multer receives the files in memory.
6. The backend validates the image format and image dimensions.
7. Sharp rotates and resizes the image when needed.
8. The image is converted to WebP format.
9. The processed image is saved in the local uploads folder.
10. Photo metadata and the consent-granted event are saved in SQLite.

The application accepts JPEG, PNG, and WebP uploads.

## 8. Photo Retrieval

### Private visitor gallery

The endpoint `GET /api/photos/mine` returns photos belonging to the authenticated visitor.

The image endpoint `GET /api/photos/:id/image` checks ownership before serving the image.

### Public slideshow

The endpoint `GET /api/photos/public` returns photos that have not been deleted and whose latest consent status is granted.

The image endpoint `GET /api/photos/public/:id/image` serves only images with current granted consent.

## 9. Consent Withdrawal and Deletion

Visitors can withdraw consent for their photos.

When consent is withdrawn:

- A consent-withdrawal event is recorded in SQLite.
- The photo is excluded from the public slideshow.
- The photo remains in the visitor's collection unless it is deleted.

When a visitor deletes a photo:

- The photo is marked as deleted in the database.
- Its image file is removed from local storage.
- Consent history and photo metadata are retained.

## 10. Database Design

The application uses three main tables.

### visitors

Stores visitor account information.

- `id`
- `visitor_token_hash`
- `name`
- `created_at`

### photos

Stores photo metadata and ownership information.

- `id`
- `visitor_id`
- `stored_filename`
- `original_filename`
- `mime_type`
- `size_bytes`
- `width`
- `height`
- `created_at`
- `deleted_at`

### consent_events

Stores the history of consent decisions.

- `id`
- `photo_id`
- `event_type`
- `policy_version`
- `created_at`

## 11. Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend health |
| POST | `/api/visitors/register` | Register a visitor |
| GET | `/api/visitors/me` | Retrieve current visitor |
| POST | `/api/photos` | Upload photos |
| GET | `/api/photos/mine` | Retrieve visitor's photos |
| GET | `/api/photos/public` | Retrieve approved public photos |
| GET | `/api/photos/:id/image` | Retrieve an owner's image |
| GET | `/api/photos/public/:id/image` | Retrieve an approved public image |
| POST | `/api/photos/:id/withdraw-consent` | Withdraw photo consent |
| DELETE | `/api/photos/:id` | Delete a visitor's photo |

## 12. Security and Privacy

The application includes:

- HTTP-only visitor authentication cookies.
- Hashed visitor tokens in the database.
- Visitor ownership checks for private photo operations.
- Consent checks before public image retrieval.
- Request-origin checks for photo-changing operations.
- Helmet security headers.
- API rate limiting.
- Image format and size validation.
- Local storage of uploaded images.

## 13. Local-Only Operation

This application is designed to run on a local computer.

The SQLite database and uploaded images are stored locally. They are not automatically synchronized or backed up to another computer.

No cloud hosting or production deployment is included in this project.
