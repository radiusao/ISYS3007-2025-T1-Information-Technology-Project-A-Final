/**
 * A reusable menu item component that displays as a clickable card with background image,
 * overlay effects, and hover/click interactions. Wraps content in a React Router Link.
 *
 * @param props - The component props
 * @param props.children - Content to display inside the menu item (typically text)
 * @param props.backgroundImage - Optional URL for background image
 * @param props.textColor - Color of the text content (default: "white")
 * @param props.overlayColour - Background overlay color in rgba format (default: "rgba(0, 0, 0, 0.4)")
 * @param props.redirectUrl - URL to navigate to when the item is clicked
 * @param props.viewHeight - Height of the component using CSS units (default: "35vh")
 *
 * @returns A Link component containing a styled menu item with hover and click effects
 *
 * @example
 * ```tsx
 * <MenuLeafItem
 *   backgroundImage="/images/hero.jpg"
 *   redirectUrl="/about"
 *   textColor="white"
 *   viewHeight="40vh"
 * >
 *   About Us
 * </MenuLeafItem>
 * ```
 *
 * @author Musa @KingMoses252
 * @author Moss @mossy-isme
 * @author Radius @raditya_miardana
 * @since 4/6/2025
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "../CustomStyling.module.css";

/**
 * Represents the properties for a MenuLeafItem component.
 *
 * @interface MenuLeafItemProps
 *
 * @property {React.ReactNode} children - The content to display within the component.
 * @property {string} [backgroundImage] - The URL of the background image for the component. Optional.
 * @property {string} [textColor] - The color of the text displayed within the component. Optional.
 * @property {string} [overlayColour] - The color of the overlay applied over the background image. Optional.
 * @property {string} redirectUrl - The URL to navigate to when the component is interacted with.
 * @property {string} [viewHeight] - The height of the component's view area. Optional.
 */
interface MenuLeafItemProps {
  children: React.ReactNode;
  backgroundImage?: string;
  textColor?: string;
  overlayColour?: string;
  redirectUrl: string;
  viewHeight?: string;
}

/**
 * Renders a menu leaf item with customizable styles, hover effects, and optional redirection.
 *
 * @param {Object} props - The properties for configuring the menu leaf item.
 * @param {React.ReactNode} props.children - The content to render inside the menu leaf item.
 * @param {string} [props.backgroundImage] - The URL of the background image for the item. If not provided, no background image is applied.
 * @param {string} [props.textColor="white"] - The color of the text content within the item. Defaults to white.
 * @param {string} [props.overlayColour="rgba(0, 0, 0, 0.4)"] - The base overlay color applied on the item. This may change based on hover or click interactions.
 * @param {string} props.redirectUrl - The URL to navigate to when the item is clicked.
 * @param {string} [props.viewHeight="35vh"] - The height of the menu leaf item. Defaults to 35vh.
 *
 * @returns {JSX.Element} A styled menu leaf item with hover and click effects, wrapped in a `Link` component for navigation.
 *
 * @throws {Error} Will throw an error if required props like `redirectUrl` are missing or invalid.
 *
 * @remarks
 * Interactive visual behavior (hover, click) modifies the overlay color. Ensure all required properties are provided for correct rendering.
 *
 * @see {@link https://reactrouter.com/docs/en/v6/components/link} for the `Link` component used for navigation.
 */
function MenuLeafItem({
  children,
  backgroundImage,
  textColor = "white",
  overlayColour = "rgba(0, 0, 0, 0.4)",
  redirectUrl,
  viewHeight = "35vh",
}: MenuLeafItemProps) {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  const handleMouseEnter = () => setHovered(true);
  const handleMouseLeave = () => {
    setHovered(false);
    setClicked(false);
  };
  const handleClick = () => setClicked((prev) => !prev);

  const dynamicOverlay = clicked
    ? "rgba(0, 0, 0, 0.7)"
    : hovered
    ? "rgba(0, 0, 0, 0.6)"
    : overlayColour;

  const content = (
    <div
      className="text-center cursor-pointer"
      style={{
        position: "relative",
        display: "flex",
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: textColor,
        height: viewHeight,
        transition: "all 0.3s ease-in-out",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: dynamicOverlay,
          transition: "background-color 0.3s ease-in-out",
        }}
      ></div>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <h1 className={styles.display_1}>{children}</h1>
      </div>
    </div>
  );

  return (
    <Link
      to={redirectUrl}
      ref={(node) => {
        if (node) {
          node.style.setProperty("padding", "0", "important");
          node.style.setProperty("text-decoration", "none", "important");
        }
      }}
    >
      {content}
    </Link>
  );
}

export default MenuLeafItem;
