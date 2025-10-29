/**
 * A React component that renders an expandable tour information box with background image support.
 * Displays tour title, duration, description, and navigation link with smooth expand/collapse animations.
 * Features customizable styling, special tour badge highlighting, and Bootstrap integration for responsive design.
 * 
 * @author Musa KingMoses252
 * @lastUpdate 15/4/25
 * @remarks Integrates with React Router for tour navigation and supports dynamic background images with overlay effects.
 * @see Link from react-router-dom for navigation functionality
 */

import {useState} from "react";
import styles from "../CustomStyling.module.css";
import {Link} from "react-router-dom";

/**
 * Represents the properties for a TourBox component, which showcases information about a tour.
 *
 * @interface
 * @property title - The title of the tour.
 * @property duration - The duration of the tour.
 * @property backgroundImage - An optional background image for the tour box.
 * @property textColor - An optional color for the text in the tour box.
 * @property children - The React child elements to render inside the tour box.
 * @property special - An optional flag indicating if the tour is special.
 * @property url - The URL associated with the tour.
 */
interface TourBoxProps {
    title: string;
    duration: string;
    backgroundImage?: string;
    textColor?: string;
    children: React.ReactNode;
    special?: boolean;
    url: string;
}

/**
 * Represents a TourBox component, which displays a customizable tour card with expandable content.
 *
 * @param {Object} props - The properties to configure the TourBox component.
 * @param {string} props.title - The title of the tour.
 * @param {string} props.duration - The duration of the tour, typically formatted as a string.
 * @param {string} [props.backgroundImage] - The URL of the background image for the tour card.
 * @param {string} [props.textColor="white"] - The color of the text for the tour card.
 * @param {React.ReactNode} props.children - The content to display inside the expanded section of the card.
 * @param {boolean} props.special - Whether this tour is marked as special and displays a badge.
 * @param {string} props.url - The URL link for the "Explore" button when the card is expanded.
 *
 * @returns {JSX.Element} The JSX element representing the TourBox component.
 *
 * @remarks The component uses internal state to toggle between expanded and collapsed views. The design includes custom styling for transition animations.
 *
 * @see {@link https://react.dev/reference/react/useState | useState (React Docs)}
 * @see {@link https://reactrouter.com/en/main/hooks/link | Link (React Router)}
 */
function TourBox({
                     title, duration, backgroundImage, textColor = "white", children, special, url,
                 }: TourBoxProps) {
    const [expanded, setExpanded] = useState(false);

    return (<div
            className="mb-3"
            style={{
                position: "relative",
                flexDirection: "column",
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                color: textColor,
                height: expanded ? "350px" : "150px",
                transition: "height 0.4s ease-in-out",
                padding: "2rem 0",
                overflow: "hidden",
                cursor: "pointer",
            }}
            onClick={() => setExpanded(!expanded)}
        >
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    backgroundColor: "rgba(0, 0, 0, 0.6)",
                }}
            ></div>
            <div
                style={{
                    position: "relative", zIndex: 1, width: "100%", paddingLeft: "1rem",
                }}
            >
                <p className={`display-6 ${styles.display_2} mb-2`}>
                    {title}{" "}
                    {special ? (<span
                            className="align-top text-white badge bg-danger rounded-pill"
                            style={{fontSize: ".9rem", fontWeight: "300"}}
                        >
              special!
            </span>) : ("")}
                </p>
                <p>
                    Duration: &nbsp;
                    <span
                        className={`align-middle text-black badge rounded-pill ${styles.subheading} ${styles.bg_secondary}`}
                    >
            {duration}
          </span>
                </p>
                {expanded && (<>
                        <p
                            style={{
                                //generate by genAI
                                marginTop: "1rem", opacity: expanded ? 1 : 0, transition: "opacity 0.4s ease-in-out",
                            }} //generate by genAI
                        >
                            {children}
                        </p>
                        <Link
                            to={url}
                            className={`btn btn-lg text-white ${styles.bg_secondary_outline}`}
                        >
                            Explore&nbsp;
                            <i className={`bi bi-arrow-right-circle align-middle`}></i>
                        </Link>
                    </>)}
            </div>
        </div>);
}

export default TourBox;
