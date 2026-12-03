
# Testing Documentation

## 1. Introduction

This document describes the testing performed for the Visitor Photo Slideshow Application.

The backend uses Node.js's built-in test runner and Supertest to test API endpoints.

## 2. Running Automated Tests

Open a terminal in Visual Studio Code and run:

```powershell
cd E:\visitor-photo-slideshow\backend
npm test
```

The test runner executes the backend tests and displays the results in the terminal.

## 3. Automated Backend Tests

The following nine automated tests passed during the latest recorded test run.

| No. | Test | Expected result |
|---|---|---|
| 1 | Health endpoint returns success | Health endpoint responds successfully |
| 2 | Visitor can register successfully | Visitor registration succeeds |
| 3 | Visitor name cannot be empty | Invalid registration is rejected |
| 4 | Visitor can access their account using the session cookie | Authenticated visitor is recognized |
| 5 | Private photo collection requires authentication | Unauthenticated request is rejected |
| 6 | Photo upload requires consent confirmation | Upload without consent is rejected |
| 7 | Photo upload rejects unsupported file types | Unsupported image is rejected |
| 8 | Visitor can upload a valid PNG photograph | Valid photo upload succeeds |
| 9 | Visitor can withdraw consent and delete their photo | Consent withdrawal and deletion succeed |

### Latest recorded automated test result

- Total tests: 9
- Passed: 9
- Failed: 0

An unsupported-file test may produce an error message in the backend terminal. This is expected when the application correctly rejects the invalid upload.

## 4. Manual Testing Checklist

Use the following checklist to record manual testing performed through the browser.

- [ ] Open the frontend application.
- [ ] Register a visitor with a valid name.
- [ ] Verify that the visitor reaches the upload page.
- [ ] Attempt to upload without confirming consent.
- [ ] Upload a valid JPEG, PNG, or WebP image with consent.
- [ ] Verify that the uploaded image appears in the visitor gallery.
- [ ] Verify that an approved image appears in the public slideshow.
- [ ] Test slideshow play and pause controls.
- [ ] Test next and previous photo controls.
- [ ] Change the slideshow interval.
- [ ] Test fullscreen mode.
- [ ] Withdraw consent and verify the photo disappears from the public slideshow.
- [ ] Delete a photo and verify it no longer appears in the gallery.

Only mark a checklist item after personally performing and verifying that test.

## 5. Test Environment

| Component | Environment |
|---|---|
| Operating system | Windows 11 |
| Runtime | Node.js v24.11.1 |
| Package manager | npm 11.6.2 |
| Backend | Node.js and Express |
| Database | SQLite |
| API testing | Node.js test runner and Supertest |
| Browser interface | React and Vite |

## 6. Testing Limitations

The recorded automated tests cover important backend operations, including registration, authentication, photo uploads, consent, and deletion.

They do not by themselves prove that every browser feature works correctly or that the application has undergone a professional security audit.

Manual browser testing should also be completed before submitting the project.
