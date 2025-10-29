/**
 * TourCard component for displaying tour information in a card format.
 *
 * This module exports a reusable React component that renders tour details as a Bootstrap card
 * with navigation capability. The component displays tour images, titles, badges for special
 * status and pricing, duration information, and truncated descriptions with HTML sanitization.
 * Each card is wrapped in a React Router Link for seamless navigation to the tour's detail page.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @lastUpdate 27/5/25
 * @remarks Uses DOMPurify for HTML sanitization and truncate-html for description truncation.
 * @see TourManagement.tsx for tour data management functionality.
 */

import {Link} from "react-router-dom";
import DOMPurify from "dompurify";
import truncate from "truncate-html";

/**
 * Represents the properties of a tour card component.
 *
 * @property {string} [image] - The URL of the tour image. Optional.
 * @property {string} title - The title of the tour. Required.
 * @property {boolean} [special] - Indicates whether the tour is marked as special. Optional.
 * @property {string} duration - The duration of the tour. Required.
 * @property {number} price - The price of the tour. Required.
 * @property {string} description - A brief description of the tour. Required.
 * @property {string} url - The URL link to the tour details. Required.
 */
interface TourCardProp {
    image?: string;
    title: string;
    special?: boolean;
    duration: string;
    price: number;
    description: string;
    url: string;
}

/**
 * Renders a tour card component that displays information about a tour, including an image, title, price, duration, and description.
 *
 * @param {Object} props - The properties used to render the TourCard.
 * @param {string} props.image - The URL of the image to display on the card.
 * @param {string} props.title - The title of the tour.
 * @param {boolean} props.special - Indicates if the tour is marked as "special".
 * @param {string} props.duration - The duration of the tour (e.g., "3 days").
 * @param {number} props.price - The price of the tour. Use `0` for free tours.
 * @param {string} props.description - A brief description of the tour.
 * @param {string} props.url - The URL to navigate to when the card is clicked.
 *
 * @returns {JSX.Element} A JSX element representing the tour card component.
 *
 * @remarks This component uses `DOMPurify.sanitize` for sanitizing the description to prevent XSS vulnerabilities.
 * @see {@link https://github.com/cure53/DOMPurify} for more information about DOMPurify.
 */
function TourCard({
                      image, title, special, duration, price, description, url,
                  }: TourCardProp) {
    return (<Link style={{textDecoration: "none"}} to={url}>
            <div className="shadow card h-100 d-flex flex-column overflow-hidden shadow-md">
                <div
                    className="card-img-top"
                    style={{
                        minHeight: "180px",
                        maxHeight: "220px",
                        backgroundImage: image ? `url(${image})` : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                        width: "100%",
                    }}
                ></div>
                <div className="card-body d-flex flex-column flex-grow-1">
                    <div className="mb-3">
                        <h5 className="card-title mb-1 fs-4">{title}</h5>
                        {special ? (<span className="badge bg-danger me-1 py-2">Special</span>) : ("")}
                        <span className="badge bg-secondary text-white py-2">
          {duration}
        </span>

                        <span className="badge bg-secondary text-white mx-2 py-2">
         {price === 0 ? "Free" : `$${price}`}
        </span>
                    </div>
                    <div
                        className="card-text mb-4 w-100 flex-grow-1"
                        style={{flexGrow: 1}}
                        dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(truncate(description, 180, {ellipsis: "..."})),
                        }}
                    />
                    <div className="mt-auto text-end">
                        <button className="btn btn-outline-dark">Explore Tour</button>
                    </div>
                </div>
            </div>
        </Link>);
}

export default TourCard;
