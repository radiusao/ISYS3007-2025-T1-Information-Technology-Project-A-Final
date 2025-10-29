/**
 * Explore page component that provides an interactive farm exploration experience.
 * This page displays an overview of The Farm Byron Bay with an interactive map,
 * guided tours section, discovery content, and special events listings.
 * 
 * The component fetches and displays dynamic content including tours and events
 * from the API, manages map loading states, and handles URL parameters for
 * marker focusing functionality. It provides a comprehensive view of farm
 * activities and opportunities for visitors to engage with the space.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @author Mazine Mazine
 * @lastUpdate 8/6/25
 * @see Map
 * @see TourCard
 * @see EventBox
 * @see DiscoveryCard
 */

import React, {Suspense, useEffect, useState} from "react";
import style from "../components/CustomStyling.module.css";
import Navbar from "../components/navbar/Navbar";
import TourCard from "../components/ui/TourCard";
import DiscoveryCard from "../components/ui/DiscoveryCard";
import Footer from "../components/navbar/Footer";
import {useSearchParams} from "react-router-dom";
import {fetchFromAPI} from "../utils/apiUtils";
import EventBox from "../components/ui/EventBox";

/**
 * Lazily loads the Map component.
 *
 * @constant
 * @type {React.LazyExoticComponent<React.ComponentType<any>>}
 * @remarks This variable uses React's lazy loading to dynamically load the Map component
 * when it is needed, improving the application's performance.
 * @see {@link https://reactjs.org/docs/code-splitting.html#reactlazy React.lazy Documentation}
 */
const Map = React.lazy(() => import("../components/map/Map"));

/**
 * Represents the ExplorePage component used to display information about events, tours,
 * and other activities available at The Farm Byron Bay.
 *
 * @remarks
 * This component fetches data for events and tours from an API and dynamically loads
 * a map view. It also includes sections such as guided tours, special events, and more.
 *
 * @returns {JSX.Element} The rendered ExplorePage component including multiple sections such as the map,
 * tours, events, and additional informational content.
 *
 * @see Map
 * @see TourCard
 * @see EventBox
 * @see Navbar
 * @see Footer
 */
function ExplorePage() {
    const [searchParams] = useSearchParams();
    const markerIdToFocus = searchParams.get("id")?.toLowerCase();
    const [showMap, setShowMap] = useState(false);
    type Event = {
        id: string | number;
        title: string;
        date: string;
        hourStart?: string;
        hourEnd?: string;
        img?: string;
        emoji?: string;
        url: string;
        category?: string;
        special?: boolean;
        ticketsAvailable?: boolean;
        price?: string | number;
    };

    type Tour = {
        price: string;
        id: string | number;
        title: string;
        duration: string;
        description: string;
        url: string;
        backgroundImage?: string;
        special?: boolean;
    };

    const [events, setEvents] = useState<Event[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [tours, setTours] = useState<Tour[]>([]);
    const [toursLoading, setToursLoading] = useState(true);

    useEffect(() => {
        function onLoad() {
            setShowMap(true);
        }

        if (document.readyState === "complete") {
            // already loaded
            onLoad();
        } else {
            // wait for full window.load (images, fonts, etc)
            window.addEventListener("load", onLoad);
            return () => window.removeEventListener("load", onLoad);
        }
    }, []);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const data = await fetchFromAPI<Event[]>("events");
                setEvents(data);
            } catch (err) {
                setEvents([]);
            } finally {
                setEventsLoading(false);
            }
        };
        fetchEvents();
    }, []);

    useEffect(() => {
        const fetchTours = async () => {
            try {
                const data = await fetchFromAPI<Tour[]>("tours");
                setTours(data);
            } catch (err) {
                setTours([]);
            } finally {
                setToursLoading(false);
            }
        };
        fetchTours();
    }, []);

    return (<>
            <Navbar/>
            <div className="container mt-4">
                <h1 className={`display-2 ${style.display_1} mb-2`}>
                    Explore The Farm
                </h1>
                <p className="mb-4">
                    Welcome to The Farm Byron Bay, a unique space where you can experience
                    sustainable agriculture, connect with nature, and discover the journey
                    from paddock to plate. Our 80-acre working farm is home to a diverse
                    community of growers, producers, and educators committed to growing
                    healthy food using traditional farming practices.
                </p>
            </div>

            <div className="container mb-4">
                <div style={{
                    height: "30rem", position: "relative", borderRadius: "0.5rem", border: "1px solid #ddd",
                }}>
                    {!showMap && (<div
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                height: "100%",
                                width: "100%",
                                background: "rgba(255,255,255,0.8)",
                                zIndex: 10,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <div className="spinner-border text-primary" role="status"/>
                            <p className="mt-3">Loading map...</p>
                        </div>)}

                    {showMap && (<Suspense
                            fallback={<div
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    height: "100%",
                                    width: "100%",
                                    background: "rgba(255,255,255,0.8)",
                                    zIndex: 10,
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                            >
                                <div className="spinner-border text-primary" role="status"/>
                                <p className="mt-3">Loading map...</p>
                            </div>}
                        >
                            <Map markerIdToFocus={markerIdToFocus ?? undefined}/>
                        </Suspense>)}
                </div>
            </div>

            <div className="container mb-5">
                <h2 className={`fs-1 ${style.display_2} mb-3`}>Guided Tours</h2>
                <p className="mb-4">
                    Explore The Farm with our guided tours. Wander through our gardens,
                    visit our animals, and discover the beauty of our working farm. Each
                    tour offers a unique perspective on different aspects of farm life and
                    sustainable agriculture.
                </p>
                <div className="row g-4 align-items-stretch">
                    {toursLoading ? (<div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"/>
                            <p className="mt-3">Loading tours...</p>
                        </div>) : tours.length > 0 ? (tours.map((tour) => (
                            <div className="col-md-6 col-lg-4 d-flex" key={tour.id}>
                                <TourCard
                                    title={tour.title}
                                    price={Number(tour.price)}
                                    image={tour.backgroundImage}
                                    special={tour.special}
                                    description={tour.description}
                                    duration={tour.duration}
                                    url={`/tours/${tour.url}`}
                                />
                            </div>))) : (<div className="col-12 text-center">
                            <p>No tours available at the moment.</p>
                        </div>)}
                </div>
            </div>

            <div className="container mb-5">
                <DiscoveryCard/>
            </div>

            {!eventsLoading && events.length > 0 && (<div className="container mb-5">
                    <h2 className="fs-1 mb-3">Special Events</h2>
                    <div className="row g-4 align-items-stretch">
                        {events.map((event) => (<div className="col-md-6 col-lg-4 d-flex" key={event.id}>
                                <EventBox
                                    title={event.title}
                                    date={event.date}
                                    hourStart={event.hourStart ?? ""}
                                    hourEnd={event.hourEnd ?? ""}
                                    img={event.img ?? ""}
                                    emoji={event.emoji}
                                    url={`/events/${event.url}`}
                                    special={event.category === "special" || event.special}
                                    ticketed={event.ticketsAvailable}
                                    price={event.price?.toString() ?? ""}
                                />
                            </div>))}
                    </div>
                </div>)}

            <Footer/>
        </>);
}

export default ExplorePage;
