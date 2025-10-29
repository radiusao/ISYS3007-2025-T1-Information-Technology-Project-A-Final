/**
 * React component page for displaying detailed information about a specific tour.
 *
 * This page handles tour retrieval based on URL parameters, displays comprehensive tour details
 * including specifications and recommendations, shows the tour start location on an interactive map,
 * and provides related tour suggestions. Features responsive design with Bootstrap components,
 * error handling with loading states, breadcrumb navigation, and integration with booking systems.
 * The component fetches tour and tenant data asynchronously and renders sanitized HTML descriptions
 * using DOMPurify for security.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 6/6/25
 * @remarks Integrates with the Map component to display tour start locations and uses external booking sites when available
 * @see TourCard - For rendering related tour recommendations
 * @see Map - For displaying tour start location markers
 * @see TourSpec - For displaying tour specifications and details
 */

import {useEffect, useState} from "react";
import Navbar from "../components/navbar/Navbar";
import Jumbotron from "../components/ui/Jumbotron";
import TourSpec from "../components/ui/tourspec/TourSpec";
import styles from "../components/CustomStyling.module.css";
import {Link, useParams} from "react-router-dom";
import Footer from "../components/navbar/Footer";
import TourCard from "../components/ui/TourCard";
import {fetchFromAPI} from "../utils/apiUtils";
import Map from "../components/map/Map";
import DOMPurify from "dompurify";
import truncate from "truncate-html";

/**
 * Represents the structure of a Tour object.
 *
 * @remarks
 * This interface defines the properties required for a tour, including details such as title, price, duration,
 * and specific features like age requirements, participant limits, and more.
 */
interface Tour {
    id: string;
    title: string;
    duration: string;
    price: string;
    time: string;
    maxParticipants: number;
    ageRequirement: string;
    special: boolean;
    featuredTour: boolean;
    backgroundImage: string;
    description: string;
    url: string;
    startMarker?: string;
    bookingSite?: string;
}

/**
 * Represents a Tenant entity.
 *
 * @remarks
 * This interface defines the structure of a Tenant object, including optional properties for additional functionality.
 */
interface Tenant {
    id: string;
    tenantName: string;
    mapMarker?: {
        id: string;
    };
}

/**
 * The TourDetailPage component renders the details of a specific tour, including its overview,
 * booking options, related tours, and other relevant information. It also handles error states,
 * loading states, and displays fallback UI when the tour is not found.
 *
 * @returns A React element containing the tour details page, or fallback/error UI if loading fails
 *          or the tour is not found.
 * @throws Logs errors related to network or API failures when fetching data.
 * @remarks This component fetches data from external APIs to dynamically render the page content.
 * @see useParams
 * @see useState
 * @see useEffect
 */
function TourDetailPage() {
    const {url} = useParams();
    const [tour, setTour] = useState<Tour | null>(null);
    const [relatedTours, setRelatedTours] = useState<Tour[]>([]);
    const [startMarkerTenantName, setStartMarkerTenantName] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        /**
         * Fetches tour data and updates the related state variables.
         *
         * @async
         * @function
         * @throws Will throw an error if the data fetching process fails.
         * @remarks
         * - This function fetches a list of tours and tenants from specific endpoints and processes the data.
         * - It identifies the selected tour based on the given URL, sets the related tours, and extracts relevant tenant information.
         *
         * @template T
         *
         * @see fetchFromAPI
         * @see Tour
         * @see Tenant
         */
        const fetchTourData = async () => {
            try {
                setIsLoading(true);

                if (url) {
                    const [allTours, tenants] = await Promise.all([fetchFromAPI<Tour[]>('/tours'), fetchFromAPI<Tenant[]>('/tenants/')]);

                    const tourData = allTours.find(t => t.url === url) || null;
                    setRelatedTours(allTours.filter(t => t.url !== url).slice(0, 2));

                    if (tourData?.startMarker) {
                        const startMarker = tenants.find(tenant => tenant.mapMarker?.id === tourData.startMarker);

                        if (startMarker) {
                            setStartMarkerTenantName(startMarker.tenantName);
                        } else {
                            console.warn(`No tenant found with map marker ID: ${tourData.startMarker}`);
                        }
                    }

                    setTour(tourData);
                }
                setIsLoading(false);
            } catch (err) {
                console.error('Error fetching tour data:', err);
                setError("Failed to load tour information. Please try again later.");
                setIsLoading(false);
            }
        };
        fetchTourData();
    }, [url]);

    if (isLoading) {
        return (<>
                <Navbar/>
                <div className="container mt-5 pt-5 text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading tour details...</p>
                </div>
            </>);
    }

    if (error) {
        return (<>
                <Navbar/>
                <div className="container mt-5 pt-5 text-center">
                    <div className="alert alert-danger" role="alert">
                        <i className="bi bi-exclamation-triangle me-2"/>
                        {error}
                    </div>
                    <button
                        type="button"
                        className="btn btn-primary mt-3"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            </>);
    }

    if (!tour) {
        return (<>
                <Navbar/>
                <div className="container mt-5 pt-5 text-center">
                    <div className="alert alert-warning" role="alert">
                        <i className="bi bi-question-circle me-2"/>
                        Tour not found
                    </div>
                    <Link to="/tours" className="btn btn-primary mt-3">
                        Browse All Tours
                    </Link>
                </div>
            </>);
    }

    return (<>
            <Navbar/>
            <Jumbotron
                title={tour.title}
                caption={tour.bookingSite && (<a
                        href={tour.bookingSite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-dark text-white fw-bold _bg_primary_56ves_108 mt-3"
                    >
                        Book This Tour
                        <i className="bi bi-box-arrow-up-right ms-2"/>
                    </a>)}
                height="40vh"
                backgroundImage={tour.backgroundImage}
            />

            <div className="container mt-4">
                {}
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                            <Link to="/">Home</Link>
                        </li>
                        <li className="breadcrumb-item">
                            <Link to="/tours">Tours</Link>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">
                            {tour.title}
                        </li>
                    </ol>
                </nav>

                {}
                <div className="row mb-5">
                    <div className="row md-12">
                        <div className="contcol-md-12">
                            <h2 className={`${styles.display_1} mb-3`}>Tour Overview</h2>
                            <div
                                dangerouslySetInnerHTML={{
                                    __html: DOMPurify.sanitize(tour.description || "", {USE_PROFILES: {html: true}}),
                                }}
                            />
                        </div>
                    </div>
                    <div className="row md-12">
                        <div className="col-md-6">
                            <div className="mb-4">
                                <TourSpec
                                    tourType="Guided"
                                    tourCost={tour.price === "0" ? "Free" : `$${tour.price}`}
                                    tourTime={tour.duration}
                                    tourAgeReq={tour.ageRequirement || "All Ages"}
                                />
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="container align-items-center">
                                <h4 className={`mt-3 ${styles.display_2}`}>What to Bring</h4>
                                <div className="row border mb-1">
                                    <div className={`col-4 py-2 w-25 text-end ${styles.bg_secondary}`}>
                                        <i className="bi bi-person-walking fs-2"></i>
                                    </div>
                                    <div style={{display: "flex", alignItems: "center"}} className="col-4 w-75 py-2">
                                        <p style={{margin: 0}} className="fs-5 _display_1_ys9cc_85">Comfortable walking
                                            shoes</p>
                                    </div>
                                </div>
                                <div className="row border mb-1">
                                    <div className={`col-4 py-2 w-25 text-end ${styles.bg_secondary}`}>
                                        <i className="bi bi-cup-straw fs-2"></i>
                                    </div>
                                    <div style={{display: "flex", alignItems: "center"}} className="col-4 w-75 py-2 ">
                                        <p style={{margin: 0}} className="fs-5 _display_1_ys9cc_85">Water bottle</p>
                                    </div>
                                </div>
                                <div className="row border mb-1">
                                    <div className={`col-4 py-2 w-25 text-end ${styles.bg_secondary}`}>
                                        <i className="bi  bi-sunglasses  fs-2"></i>
                                    </div>
                                    <div style={{display: "flex", alignItems: "center"}} className="col-4 w-75 py-2 ">
                                        <p style={{margin: 0}} className="fs-5 _display_1_ys9cc_85">Sun protection (hat,
                                            sunscreen)</p>
                                    </div>
                                </div>
                                <div className="row border mb-1">
                                    <div className={`col-4 py-2 w-25 text-end ${styles.bg_secondary}`}>
                                        <i className="bi bi-camera fs-2"></i>
                                    </div>
                                    <div style={{display: "flex", alignItems: "center"}} className="col-4 w-75 py-2 ">
                                        <p style={{margin: 0}} className="fs-5 _display_1_ys9cc_85">Camera
                                            (optional)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            {startMarkerTenantName && (<div className="bg-light py-5">
                    <div className="container">
                        <h2 className={`${styles.display_2} text-center mb-4`}>
                            Tour Start Location
                        </h2>
                        <p className="text-center mb-4">
                            The map below highlights the starting point for this tour.
                        </p>
                        <div className="row justify-content-center">
                            <div className="col-lg-10">
                                <div
                                    style={{
                                        height: "450px",
                                        position: "relative",
                                        overflow: "hidden",
                                        border: "1px solid #ddd",
                                        borderRadius: "8px",
                                    }}
                                >
                                    <Map markerIdToFocus={startMarkerTenantName.toLowerCase()}/>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>)}

            {}
            <div className="container my-5">
                <h2 className={`${styles.display_2} mb-4`}>
                    Other Tours You Might Enjoy
                </h2>
                <div className="row g-4">
                    {relatedTours.map((relatedTour) => (<div className="col-md-6" key={relatedTour.id}>
                            <TourCard
                                title={relatedTour.title}
                                image={relatedTour.backgroundImage}
                                price={Number(relatedTour.price)}
                                description={truncate(DOMPurify.sanitize(relatedTour.description || ""), 180, {ellipsis: "..."})}
                                duration={relatedTour.duration}
                                url={`/tours/${relatedTour.url}`}
                                special={relatedTour.special}
                            />
                        </div>))}
                </div>
            </div>
            <Footer/>
        </>);
}

export default TourDetailPage;
