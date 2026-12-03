import { useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

function UploadPage() {
  const [files, setFiles] = useState([]);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(event) {
    setFiles(Array.from(event.target.files || []));
    setMessage("");
    setError("");
  }

  async function handleUpload(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (files.length === 0) {
      setError("Please select at least one photo.");
      return;
    }

    if (files.length > 10) {
      setError("You can upload a maximum of 10 photos at once.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    const invalidFile = files.find(
      (file) =>
        !allowedTypes.includes(file.type) ||
        file.size > 10 * 1024 * 1024
    );

    if (invalidFile) {
      setError(
        "Only JPEG, PNG and WebP photos up to 10 MB each are allowed."
      );
      return;
    }

    if (!consent) {
      setError("Please confirm your consent before uploading.");
      return;
    }

    const formData = new FormData();

    files.forEach((file) => {
      formData.append("photos", file);
    });

    formData.append("consentConfirmed", "true");

    try {
      setLoading(true);

      const response = await api.post("/photos", formData);

      setMessage(response.data.message || "Photos uploaded successfully!");
      setFiles([]);
      setConsent(false);

      event.target.reset();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Photo upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="upload-page">
      <section className="upload-card">
        <h1>Upload Your Photos</h1>

        <p className="subtitle">
          Share your memories with the visitor slideshow.
        </p>

        <form onSubmit={handleUpload}>
          <label htmlFor="photos">Choose your photos</label>

          <input
            id="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
          />

          <p className="file-info">
            JPEG, PNG or WebP. Maximum 10 MB per photo
            and 10 photos per upload.
          </p>

          {files.length > 0 && (
            <div className="selected-files">
              <h3>Selected photos ({files.length})</h3>

              {files.map((file, index) => (
                <p key={`${file.name}-${index}`}>
                  {file.name} — {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              ))}
            </div>
          )}

          <div className="consent-box">
            <label className="consent-label">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) =>
                  setConsent(event.target.checked)
                }
              />

              <span>
                I confirm that I have permission to share
                these photos and consent to their display
                in the public visitor slideshow. I understand
                that I can withdraw my consent later.
              </span>
            </label>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload Photos"}
          </button>
        </form>

        <p className="gallery-link">
  <Link to="/gallery">View My Photo Gallery</Link>
</p>

        {message && (
          <p className="success-message">{message}</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}
      </section>
    </main>
  );
}

export default UploadPage;