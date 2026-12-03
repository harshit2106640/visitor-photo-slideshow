
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";

import RegisterPage from "./pages/RegisterPage";
import UploadPage from "./pages/UploadPage";
import MyPhotosPage from "./pages/MyPhotosPage";
import SlideshowPage from "./pages/SlideshowPage";

import "./styles/global.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<RegisterPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/gallery" element={<MyPhotosPage />} />
        <Route path="/slideshow" element={<SlideshowPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
