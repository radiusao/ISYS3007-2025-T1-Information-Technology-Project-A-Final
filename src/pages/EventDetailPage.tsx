/**
 * Event detail page component that displays comprehensive information about a specific event,
 * including title, date, time, location, pricing, and detailed description with booking functionality.
 * Fetches event data from the API and matches the current event based on URL parameters.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 23/5/25
 * @remarks This component uses React Router for navigation and DOMPurify for safe HTML rendering of event descriptions.
 * @see ../components/navbar/Navbar - Main navigation component
 * @see ../components/ui/Jumbotron - Hero section component
 * @see ../utils/apiUtils - API utility functions
 */

import {Link, useParams} from "react-router-dom";
import {useEffect, useState} from "react";
import Navbar from "../components/navbar/Navbar";
import Jumbotron from "../components/ui/Jumbotron";
import styles from "../components/CustomStyling.module.css";
import Footer from "../components/navbar/Footer";
import {fetchFromAPI} from "../utils/apiUtils";
import DOMPurify from "dompurify";

/**
 * Renders the Event Detail Page, displaying details about a specific event.
 * The page fetches event data from an API and determines the current event based on the `url` parameter.
 *
 * @returns {JSX.Element} The rendered Event Detail Page, including a navbar, event banner, breadcrumb navigation, and event information.
 * @throws Will throw an error if there is a failure in the API request or the necessary event properties are unavailable.
 * @remarks The component utilizes React hooks like `useState` and `useEffect` to manage state and fetch data.
 * @see {@link useState} for state management in React.
 * @see {@link useEffect} for performing API data fetching after component mount.
 * @see {@link useParams} for accessing the `url` parameter to find the relevant event.
 */
function EventDetailPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const {url} = useParams();

    useEffect(() => {
        fetchFromAPI("/events/")
            .then((data) => setEvents(data as any[]))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    // Find the event by url (url param should match event.url)
    const currentEvent = events.find((e) => e.url === url) || events[0];

    return (<>
            <Navbar/>
            <Jumbotron
                title={currentEvent.title}
                caption={currentEvent.bookingSite && (<a
                        href={currentEvent.bookingSite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-dark text-white-50 fw-bold _bg_primary_56ves_108 mt-3"
                    >
                        Book for this Event
                        <i className="bi bi-box-arrow-up-right ms-2"/>
                    </a>)}
                height="50vh"
                backgroundImage={currentEvent.img}
            />

            <div className="container mt-4">
                {/* Breadcrumb navigation */}
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                            <Link to="/">Home</Link>
                        </li>
                        <li className="breadcrumb-item">
                            <Link to="/event">Events</Link>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">
                            {currentEvent.title}
                        </li>
                    </ol>
                </nav>

                {/* Event details section */}
                <div className="row mb-5">
                    <div className="col-lg-8">
                        <div className="mb-4">
              <span className={`badge ${styles.bg_primary} me-2`}>
                {currentEvent.category}
              </span>
                            {currentEvent.ticketsAvailable ? (
                                <span className="badge bg-success">Tickets Available</span>) : (
                                <span className="badge bg-secondary">Free Entry</span>)}
                        </div>

                        <h1 className={`${styles.display_1} mb-3`}>{currentEvent.title}</h1>

                        <div className="d-flex flex-wrap gap-4 mb-4">
                            <div>
                                <i className="bi bi-calendar3 me-2"></i>
                                <span>{currentEvent.date}</span>
                            </div>
                            <div>
                                <i className="bi bi-clock me-2"></i>
                                <span>
                  {currentEvent.hourStart} - {currentEvent.hourEnd}
                </span>
                            </div>
                            <div>
                                <i className="bi bi-geo-alt me-2"></i>
                                <span>{currentEvent.location}</span>
                            </div>
                        </div>

                        <div
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(currentEvent.description || ""),
                            }}
                        />
                    </div>

                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-body">
                                <h4 className="card-title mb-3">Event Details</h4>

                                <div className="mb-3">
                                    <small className="text-muted d-block">Date</small>
                                    <strong>{currentEvent.date}</strong>
                                </div>

                                <div className="mb-3">
                                    <small className="text-muted d-block">Time</small>
                                    <strong>
                                        {currentEvent.hourStart} - {currentEvent.hourEnd}
                                    </strong>
                                </div>

                                <div className="mb-3">
                                    <small className="text-muted d-block">Location</small>
                                    <strong>{currentEvent.location}</strong>
                                </div>

                                <div className="mb-3">
                                    <small className="text-muted d-block">Price</small>
                                    <strong>{currentEvent.price === "0" ? "Free" : currentEvent.price}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
            <Footer/>
        </>);
}

export default EventDetailPage;
