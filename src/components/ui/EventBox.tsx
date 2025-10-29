/**
 * Event card component that renders interactive event information with booking and location details.
 * Displays event details in a card layout with image, badges for special/ticketed events, timing information,
 * location data, booking links, and sanitized HTML descriptions. Provides navigation to individual event pages
 * through React Router integration and supports external booking site links with visual indicators.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 27/5/25
 * @remarks Uses DOMPurify for HTML sanitization and Bootstrap styling for responsive layout.
 * @see eventService.ts for related event data management functionality
 */

import {Link} from "react-router-dom";
import styles from "../CustomStyling.module.css";
import DOMPurify from "dompurify";

/**
 * Represents the properties for an event box component.
 *
 * @remarks
 * This interface is used to define the structure of data required for rendering event information.
 * Optional properties allow flexibility for specialized events or ticketing details.
 *
 * @property title - The title of the event.
 * @property date - The date of the event in string format.
 * @property hourStart - The starting time of the event.
 * @property hourEnd - The ending time of the event.
 * @property img - The URL of the image representing the event.
 * @property emoji - Optional. An emoji associated with the event.
 * @property url - The URL of the event's details page.
 * @property special - Optional. Indicates if the event is marked as special.
 * @property ticketed - Optional. Specifies if the event requires a ticket.
 * @property price - Optional. The price of the event ticket, if applicable.
 * @property location - Optional. The location of the event.
 * @property bookingSite - Optional. The URL for booking tickets, if available.
 * @property description - Optional. A description or additional details about the event.
 */
interface EventBoxProp {
    title: string;
    date: string;
    hourStart: string;
    hourEnd: string;
    img: string;
    emoji?: string;
    url: string;
    special?: boolean;
    ticketed?: boolean;
    price?: string;
    location?: string;
    bookingSite?: string;
    description?: string;
}

/**
 * Renders the `EventBox` component, which represents an event with details such as a title, date, time, location, image, and more.
 *
 * @param {Object} props - The properties object for the `EventBox` component.
 * @param {string} props.title - The title of the event.
 * @param {string} props.date - The date of the event in a user-friendly format.
 * @param {string} props.hourStart - The start time of the event.
 * @param {string} props.hourEnd - The end time of the event.
 * @param {string} [props.img] - The URL of the image representing the event. Defaults to a placeholder if not provided.
 * @param {string} [props.emoji] - A visual emoji or icon representing the event type.
 * @param {string} props.url - The URL where the user will be redirected when interacting with the `EventBox`.
 * @param {boolean} [props.special=false] - Indicates if the event is marked as a special event.
 * @param {boolean} [props.ticketed=false] - Indicates if the event requires a ticket.
 * @param {string} [props.price] - The price of admission for the event. Use "Free" for free events.
 * @param {string} [props.location] - The location where the event is being held.
 * @param {string} [props.bookingSite] - An optional URL where users can book tickets for the event.
 * @param {string} [props.description] - A detailed description of the event, supporting HTML content.
 * @returns {JSX.Element} The rendered `EventBox` component.
 * @remarks
 * The component is wrapped in a navigational `<Link>` element, enabling redirection to the specified event URL.
 *
 * @see {@link Link} from `react-router-dom` for navigation usage.
 */
function EventBox({
                      title,
                      date,
                      hourStart,
                      hourEnd,
                      img,
                      emoji,
                      url,
                      special,
                      ticketed,
                      price,
                      location,
                      bookingSite,
                      description,
                  }: EventBoxProp) {
    return (<Link
        to={url}
        style={{
            textDecoration: "none",
        }}
    >
        <div className="shadow card h-100 d-flex flex-column overflow-hidden shadow-md">
            <div
                style={{
                    position: "absolute",
                    margin: ".5rem",
                    zIndex: "1",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: "5px"
                }}
            >
                {special && (<span className="badge bg-danger me-1 fs-6">Special Event</span>)}
                {ticketed && (<span className="badge bg-success me-1 fs-6">
              {price && Number.parseFloat(price) > 0 ? `$${price}` : 'Free'}
            </span>)}
            </div>
            <div
                style={{
                    backgroundImage: `url(${img})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    height: "15rem",
                    padding: "20px 0",
                    width: "100%",
                    borderRadius: ".3rem .3rem 0 0",
                    position: "relative",
                }}
            />

            <div className="container-fluid border-top border-secondary">
                <div className="row">
                    <div className="col-7 py-3">
                        <h1 className={` ${styles.display_2}`}>{title}</h1>
                    </div>
                    <div className="col-5 py-3 text-end ">
                        <p className={`mb-0 ${styles.display_2}`}>{date}</p>
                        <p className={`fs-4 mb-0 ${styles.subheading}`}>{hourStart}</p>
                        <p className={`fs-4 ${styles.subheading}`}>{hourEnd}</p>
                    </div>
                    <div className="col-6 pt-3">
                        <h4>{emoji}</h4>
                    </div>
                    <div className="col-6 pt-3 text-end">
                        <p>
                            <i className="bi bi-clock align-middle"/> 24m 34s
                        </p>
                    </div>
                    <div className="col-12 pt-3">
                        {location && (<div>
                            <i className="bi bi-geo-alt me-1"></i>
                            {location}
                        </div>)}
                        {bookingSite && (<Link style={{textDecoration: "none"}} to={bookingSite}>
                                <button className="btn btn-outline-dark">
                                    Book Online
                                    <i className="bi bi-box-arrow-up-right ms-1"/>
                                </button>
                            </Link>

                        )}
                        {description && (// ...
                            <div
                                dangerouslySetInnerHTML={{
                                    __html: DOMPurify.sanitize(description || ""),
                                }}
                            />)}
                    </div>
                </div>
            </div>
        </div>
    </Link>);
}

export default EventBox;
