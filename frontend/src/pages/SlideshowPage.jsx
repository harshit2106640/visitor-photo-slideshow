
import { useEffect, useState } from "react";
import api from "../services/api";

function SlideshowPage() {
  const [photos, setPhotos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [duration, setDuration] = useState(5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const serverUrl = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  useEffect(() => {
    async function loadPhotos() {
      try {
        const response = await api.get("/photos/public");
        setPhotos(response.data.photos || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load public photos."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPhotos();
  }, []);

  useEffect(() => {
    if (!playing || photos.length <= 1) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((previous) =>
        (previous + 1) % photos.length
      );
    }, duration * 1000);

    return () => window.clearInterval(timer);
  }, [playing, duration, photos.length]);

  function nextPhoto() {
    if (photos.length === 0) return;

    setCurrentIndex((previous) =>
      (previous + 1) % photos.length
    );
  }

  function previousPhoto() {
    if (photos.length === 0) return;

    setCurrentIndex((previous) =>
      (previous - 1 + photos.length) % photos.length
    );
  }

  async function enterFullscreen() {
    try {
      await document.documentElement.requestFullscreen();
    } catch (err) {
      setError("Unable to enter full-screen mode.");
    }
  }

  if (loading) {
    return <main className="slideshow-message">Loading slideshow...</main>;
  }

  if (error) {
    return <main className="slideshow-message error-message">{error}</main>;
  }

  if (photos.length === 0) {
    return (
      <main className="slideshow-message">
        <h1>Visitor Photo Slideshow</h1>
        <p>No publicly approved photos are available yet.</p>
      </main>
    );
  }

  const currentPhoto = photos[currentIndex];

  return (
    <main className="slideshow-page">
      <header className="slideshow-header">
        <h1>Visitor Photo Slideshow</h1>
        <p>Sharing memories together</p>
      </header>

      <section className="slideshow-container">
        <img
          key={currentPhoto.id}
          className="slideshow-image"
          src={`${serverUrl}${currentPhoto.imageUrl}`}
          alt={currentPhoto.original_filename}
        />
      </section>

      <section className="slideshow-controls">
        <div className="navigation-controls">
          <button onClick={previousPhoto}>
            Previous
          </button>

          <button onClick={() => setPlaying(!playing)}>
            {playing ? "Pause" : "Play"}
          </button>

          <button onClick={nextPhoto}>
            Next
          </button>
        </div>

        <div className="timing-control">
          <label htmlFor="duration">
            Display time: {duration} seconds
          </label>

          <input
            id="duration"
            type="range"
            min="2"
            max="30"
            value={duration}
            onChange={(event) =>
              setDuration(Number(event.target.value))
            }
          />
        </div>

        <p className="photo-counter">
          Photo {currentIndex + 1} of {photos.length}
        </p>

        <button
          className="fullscreen-button"
          onClick={enterFullscreen}
        >
          Full Screen
        </button>
      </section>
    </main>
  );
}

export default SlideshowPage;
