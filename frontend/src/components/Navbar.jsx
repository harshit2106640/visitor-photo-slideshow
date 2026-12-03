
import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        Visitor Slideshow
      </div>

      <div className="navbar-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/upload">Upload Photos</NavLink>
        <NavLink to="/gallery">My Gallery</NavLink>
        <NavLink to="/slideshow">Public Slideshow</NavLink>
      </div>
    </nav>
  );
}

export default Navbar;
