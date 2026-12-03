
# Project Assumptions and Design Decisions

## 1. Project Scope

The Visitor Photo Slideshow Application is designed as a local application for collecting visitor photographs and displaying photographs that have current consent.

The application is not deployed to a public hosting service.

## 2. Visitor Registration

- Visitors register using their name.
- A visitor name is required.
- The name must contain between 1 and 80 characters after trimming whitespace.
- Visitor names do not need to be unique.
- The application generates a random token for visitor authentication.
- The token is stored in the browser as an HTTP-only cookie.
- Only a hash of the token is stored in SQLite.

## 3. Photo Upload Rules

- Supported upload formats are JPEG, PNG, and WebP.
- Each uploaded file can be up to 10 MB.
- A visitor can upload up to 10 files in one upload request.
- A visitor can have up to 100 photos in their collection.
- Uploaded images are validated before processing.
- Images are rotated according to orientation metadata when needed.
- Images are resized to fit within 1920 × 1080 pixels without enlargement.
- Processed images are converted to WebP format.
- Original image files are not retained as the stored photo files.

## 4. Photo Consent

- Visitors must explicitly confirm consent before uploading photographs.
- A consent-granted event is recorded when an upload succeeds.
- Visitors can withdraw consent for an individual photo.
- A photo is publicly accessible only while its latest consent status is granted.
- Consent events are retained as a history.

## 5. Public and Private Photo Collections

The application provides two types of photo collections.

### Private collection

- Visitors can access their own photographs.
- Visitors cannot access another visitor's private photographs through the authenticated photo endpoints.

### Public slideshow

- The public slideshow displays photographs with current granted consent.
- Photographs with withdrawn consent are excluded.
- Deleted photographs are excluded.

## 6. Slideshow Behaviour

- The slideshow displays approved public photographs.
- The default slideshow interval is 5 seconds.
- Visitors can select an interval between 2 and 30 seconds.
- The slideshow provides play, pause, next, and previous controls.
- Fullscreen mode is supported by the browser where available.

## 7. Database and File Storage

- SQLite is used for application records.
- Uploaded image files are stored in the local backend uploads directory.
- Photo metadata and consent events are stored in SQLite.
- Database and upload files are not automatically synchronized to another computer.
- Users are responsible for maintaining appropriate local backups.

## 8. Photo Deletion

- Deletion marks the photo record as deleted in SQLite.
- The corresponding stored image file is removed.
- The photo metadata and consent history are retained.
- Deleted photographs are excluded from private and public photo listings.

## 9. Security Assumptions

- The application is intended to run on a trusted local computer.
- Visitor authentication is based on a random browser cookie.
- The backend checks photo ownership for private operations.
- The backend checks consent before serving public photographs.
- Photo-changing requests are checked against the configured frontend origin.
- Uploaded files are validated by their actual image content, not only their filename.

## 10. Known Limitations

- Visitor sessions depend on the browser retaining the authentication cookie.
- Losing the visitor cookie can prevent access to that visitor's private collection.
- There is no password-based account recovery.
- Data is stored locally and is not automatically backed up.
- The application does not provide cloud synchronization.
- The application has not been deployed to a production server.
- The application has not undergone an independent professional security audit.

## 11. Future Improvements

Possible future enhancements include:

- Visitor account recovery.
- Export and backup functionality.
- More advanced slideshow customization.
- Administrative moderation tools.
- Additional accessibility improvements.
- Automated frontend browser tests.
