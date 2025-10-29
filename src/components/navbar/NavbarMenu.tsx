/**
 * React component for rendering a collapsible navigation menu with a hamburger toggle button.
 * Provides a fixed position menu button that opens/closes a sliding navigation panel containing
 * the application logo and navigation links. Includes click outside functionality to automatically
 * close the menu when users click elsewhere on the page.
 *
 * @author Radius
 * @author Musa
 * @author Moss
 * @lastUpdate 3/6/25
 **/

import { useState, useEffect } from "react";
import styles from "../CustomStyling.module.css";
import NavbarLogo from "./NavbarLogo";
import NavbarList from "./NavbarList";

/**
 * Component responsible for rendering a navigation menu with toggle functionality.
 *
 * @returns {JSX.Element} A JSX element representing the navbar menu, including a toggle button
 * and a list of navigational links.
 * @remarks The menu can be toggled open or closed via a button. Clicks on the body will
 * automatically close the menu if it is open.
 * @see NavbarList
 * @see NavbarLogo
 */
function NavbarMenu() {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    // written in collaboration with genAI
    const handleBodyClick = () => {
      setIsOpen(false);
    };

    document.body.addEventListener("click", handleBodyClick);

    return () => {
      document.body.removeEventListener("click", handleBodyClick);
    };
  }, []);
  return (
    <>
      <button
        className={`btn btn-outline-secondary shadow bg-white`}
        style={{
          position: "fixed",
          top: "1rem",
          left: "1rem",
          zIndex: "9999",
        }}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        <i className="bi bi-list"></i>
      </button>
      <div
        className={`${styles.menu_container} ${isOpen ? styles.menu_open : ""}`}
      >
        <NavbarLogo></NavbarLogo>
        <div className={`mb-3 ${styles.menu_content}`}>
          <ul>
            <NavbarList pageName="Explore" url="explore" />
            {/* <NavbarList pageName="Upcoming Events" url="event" /> */}
            <NavbarList pageName="Tours" url="tours" />
            <NavbarList pageName="Our Makers" url="makers" />
            {/* <NavbarList pageName="Review" url="review" /> */}
            <NavbarList pageName="About Us" url="about" />
          </ul>
        </div>
      </div>
    </>
  );
}
export default NavbarMenu;
