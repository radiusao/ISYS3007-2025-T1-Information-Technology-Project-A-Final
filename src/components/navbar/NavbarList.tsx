/**
 * @fileoverview React component for rendering navigation list items with active state detection.
 * This component creates clickable navigation links that highlight the current page.
 *
 * @author Musa (KingMoses252)
 * @lastUpdate 2025-06-09
 */

import { Link } from "react-router-dom";
import styles from "../CustomStyling.module.css";

interface NavbarListProp {
  url: string;
  pageName: string;
}

/**
 * Represents a navigation bar list item with active state detection.
 *
 * @param {Object} props - The props object.
 * @param {string} props.url - The relative URL path associated with the navbar item.
 * @param {string} props.pageName - The display name for the navbar item.
 * @returns {JSX.Element} A list item element wrapped in a link component.
 * @remarks The component determines if the current page matches the given URL and applies an active CSS class accordingly.
 * @see Link
 */
function NavbarList({ url, pageName }: NavbarListProp) {
  const rawPageUrl = String(window.location.pathname);
  const filterUrl = new RegExp(`\/(${url})(\/|$)`);
  const isCurrentPageMatchedMenuName = rawPageUrl.match(filterUrl);

  return (
    <Link to={`/${url}`}>
      <li className={isCurrentPageMatchedMenuName ? styles.active : ""}>
        {pageName}
      </li>
    </Link>
  );
}
export default NavbarList;
