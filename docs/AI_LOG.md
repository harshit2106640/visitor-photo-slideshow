
# AI Usage Log

## 1. Purpose

This document records the use of AI assistance during the development of the Visitor Photo Slideshow Application.

AI was used as a development support tool for planning, implementation guidance, debugging, testing guidance, and documentation.

## 2. Areas Where AI Assistance Was Used

| Area | AI assistance |
|---|---|
| Requirement analysis | Helped organize application requirements and define assumptions |
| Technology selection | Explained suitable frontend, backend, and database technologies |
| Project setup | Provided commands and instructions for creating the project structure |
| Backend development | Assisted with API structure, visitor authentication, photo uploads, and consent handling |
| Database development | Assisted with SQLite table design and database initialization |
| Frontend development | Provided guidance for React pages, navigation, gallery, and slideshow controls |
| Security | Explained visitor authentication, upload validation, and consent checks |
| Testing | Provided test commands and helped interpret test results |
| Documentation | Assisted with README and project documentation |

## 3. Debugging Assistance

AI assistance was used to investigate and resolve several development issues.

### Image format validation

An image validation issue occurred because the file detection library and Sharp used different names for JPEG formats.

The validation logic was adjusted to recognize both `jpg` and `jpeg`.

### Image processing

An issue occurred when the image-processing function did not return the processed image data.

The function was corrected to return the image buffer and its metadata.

### Browser image loading

The browser initially blocked images served by the backend because of a cross-origin resource policy setting.

The Helmet configuration was adjusted to allow the frontend to display backend images.

### PowerShell commands

Some inline Node.js commands caused quoting problems in PowerShell.

The development process used separate script files or alternative commands where appropriate.

### Visitor session testing

A visitor authentication cookie stored in a PowerShell session was no longer available after the terminal session was closed.

The testing process was adjusted to create a new visitor session when necessary.

## 4. Human Verification

AI-generated suggestions and code were reviewed and applied during development.

The backend automated test suite was run by the developer.

The latest recorded automated test result was:

- Total tests: 9
- Passed: 9
- Failed: 0

## 5. Limitations of AI Assistance

- AI-generated code may contain errors and requires testing.
- AI suggestions do not replace independent security reviews.
- AI cannot confirm that a feature works unless its actual execution or test results are available.
- The developer remains responsible for reviewing, understanding, and maintaining the application.

## 6. Declaration

AI assistance was used during the planning, development, debugging, testing guidance, and documentation of this project.

The application was developed and tested locally by the developer, with AI providing guidance and support.
