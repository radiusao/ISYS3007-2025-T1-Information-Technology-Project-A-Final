/**
 * Event recommendation box component that displays event details in a compact card format.
 * Renders event information including title, date, image, and truncated description with
 * navigation to detailed event pages. Provides a clean, responsive layout using Bootstrap
 * styling for event discovery and browsing functionality.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @lastUpdate 23/5/25
 * @see EventBox.tsx for the full event card component
 * @see eventService.ts for event data management
 */

import {Link} from "react-router-dom";

/**
 * Represents the properties for an Event Box Recommendation component.
 *
 * @interface EventBoxRecommendationProp
 * @property keyID - A unique identifier for the event.
 * @property image - The URL of the image associated with the event.
 * @property title - The title of the event.
 * @property date - The date of the event in string format.
 * @property description - A brief description of the event.
 */
interface EventBoxRecommendationProp {
    keyID: string;
    image: string;
    title: string;
    date: string;
    description: string;
}

/**
 * Renders a recommendation card for an event, including details like the image, title, date, and description.
 *
 * @param {Object} props - Properties passed to the component.
 * @param {string} props.keyID - The unique identifier for the event.
 * @param {string} props.image - The URL of the event's image.
 * @param {string} props.title - The title of the event.
 * @param {string} props.date - The date of the event.
 * @param {string} props.description - A brief description of the event. This will be truncated to 100 characters.
 * @returns {JSX.Element} A JSX element that represents the event recommendation as a styled link.
 * @see Link - React Router's Link component is used to navigate to the event's page.
 */
function EventBoxRecommendation({
                                    keyID, image, title, date, description,
                                }: EventBoxRecommendationProp) {
    return (<Link style={{textDecoration: "none"}} to={`/events/${keyID}`}>
        <div className="container-fluid mt-3 border-1 border-black rounded" key={keyID}>
            <div className="card h-100 border overflow-hidden shadow">
                <div
                    className="card-img-top"
                    style={{
                        height: "200px",
                        backgroundImage: `url('${image}')`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                ></div>
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                        <h5 className="card-title mb-0">{title}</h5>
                        <span className="badge bg-light text-dark">{date}</span>
                    </div>
                    <p className="card-text">{description.substring(0, 100)}...</p>
                    <div className="text-end">
                        <button className="btn btn-outline-dark">View Event</button>
                    </div>
                </div>
            </div>
        </div>
    </Link>);
}

export default EventBoxRecommendation;
