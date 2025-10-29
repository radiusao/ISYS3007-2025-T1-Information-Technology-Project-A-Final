/**
 * @fileoverview React component that renders a centered navigation logo with routing functionality.
 * This component provides a clickable logo that navigates to the home page when clicked.
 *
 * @author KingMoses252
 * @lastUpdate 15/4/25
 */


import { Link } from "react-router-dom";
function NavbarLogo() {
  return (
    <>
      <ul className="nav mt-2 mb-4" style={{ display: "flex" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <Link to="/" className="navbar-brand">
            <img
              src="/src/assets/logo.png"
              alt="the farm logo"
              width="auto"
              height="40"
            />
          </Link>
        </div>
      </ul>
    </>
  );
}

export default NavbarLogo;
