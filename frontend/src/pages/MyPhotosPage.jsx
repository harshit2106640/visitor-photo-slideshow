
import { useEffect, useState } from "react";
import api from "../services/api";

function MyPhotosPage() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const serverUrl = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  async function loadPhotos() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/photos/mine");
      setPhotos(response.data.photos || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your photos."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPhotos();
  }, []);

  async function withdrawConsent(photoId) {
    const confirmed = window.confirm(
      "Withdraw permission to display this photo publicly?"
    );

    if (!confirmed) return;

    try {
      await api.post(`/photos/${photoId}/withdraw-consent`);

      setMessage("Photo consent withdrawn successfully.");
      await loadPhotos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to withdraw consent."
      );
    }
  }

  async function deletePhoto(photoId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this photo? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      await api.delete(`/photos/${photoId}`);

      setMessage("Photo deleted successfully.");
      await loadPhotos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this photo."
      );
    }
  }

  if (loading) {
    return <main className="gallery-page">Loading your photos...</main>;
  }

  return (
    <main className="gallery-page">
      <section className="gallery-container">
        <h1>My Photo Gallery</h1>

        <p className="gallery-subtitle">
          Manage your uploaded photographs.
        </p>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        {photos.length === 0 ? (
          <p>You haven't uploaded any photos yet.</p>
        ) : (
          <div className="photo-grid">
            {photos.map((photo) => (
              <article className="photo-card" key={photo.id}>
                <img
                  src={`${serverUrl}${photo.imageUrl}`}
                  alt={photo.original_filename}
                  loading="lazy"
                />

                <div className="photo-details">
                  <h3>{photo.original_filename}</h3>

                  <p>
                    Consent: <strong>{photo.consent_status}</strong>
                  </p>

                  <p>
                    Size: {(photo.size_bytes / 1024).toFixed(1)} KB
                  </p>

                  {photo.consent_status === "granted" && (
                    <button
                      className="withdraw-button"
                      onClick={() => withdrawConsent(photo.id)}
                    >
                      Withdraw Consent
                    </button>
                  )}

                  <button
                    className="delete-button"
                    onClick={() => deletePhoto(photo.id)}
                  >
                    Delete Photo
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default MyPhotosPage;
