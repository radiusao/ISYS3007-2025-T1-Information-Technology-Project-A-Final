/**
 * Tour page component that displays an interactive catalog of farm tours with featured sections,
 * filtering capabilities, and booking information. Renders a comprehensive tour listing with
 * detailed cards, featured tour highlights, and group booking options for The Farm Byron Bay.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 27/5/25
 */

import {useEffect, useState} from "react";
import {fetchFromAPI} from "../utils/apiUtils";
import {Link} from "react-router-dom";
import Jumbotron from "../components/ui/Jumbotron";
import Navbar from "../components/navbar/Navbar";
import styles from "../components/CustomStyling.module.css";
import TourCard from "../components/ui/TourCard.tsx";
import Footer from "../components/navbar/Footer.tsx";
import DOMPurify from "dompurify";
import truncate from "truncate-html";

// Define Tour type based on our Prisma schema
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
}

function TourPage() {
    const [tours, setTours] = useState<Tour[]>([]);
    const [featuredTour, setFeaturedTour] = useState<Tour | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch tours from API
    useEffect(() => {
        const fetchTours = async () => {
            try {
                setIsLoading(true);
                const data = await fetchFromAPI<Tour[]>('tours');
                setTours(data);

                // Find the first featured tour to display in the featured section
                const featured = data.find((tour: Tour) => tour.featuredTour);
                if (featured) {
                    setFeaturedTour(featured);
                }

                setIsLoading(false);
            } catch (err) {
                console.error("Error fetching tours:", err);
                setError("Failed to load tours. Please try again later.");
                setIsLoading(false);
            }
        };

        fetchTours();
    }, []);

    // Loading state
    if (isLoading) {
        return (<>
                <Navbar/>
                <div className="container mt-5 pt-5 text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading tours...</p>
                </div>
            </>);
    }

    // Error state
    if (error) {
        return (<>
                <Navbar/>
                <div className="container mt-5 pt-5 text-center">
                    <div className="alert alert-danger" role="alert">
                        <i className="bi bi-exclamation-triangle me-2"></i>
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

    return (<>
            <Navbar/>
            <Jumbotron
                title="Farm Tours"
                height="40vh"
                backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524538014129-ZSK8NZOWU9ELPT63CCUO/image-asset.jpeg"
            />

            <div className="container mt-3 mb-5">
                <div className="row mb-5">
                    <div className="col-lg-8">
                        <h2 className={styles.display_2}>
                            Experience The Farm with Expert Guides
                        </h2>
                        <p className="mb-2">
                            Our guided tours offer an immersive experience of The Farm's
                            sustainable practices, diverse ecosystems, and agricultural
                            heritage. Led by knowledgeable guides, each tour provides unique
                            insights and behind-the-scenes access.
                        </p>
                        <div className="d-flex gap-3 mb-4">
                            <Link to="/explore" className="btn btn-outline-secondary">
                                <i className="bi bi-arrow-left me-2"></i>
                                Self-Guided Exploration
                            </Link>
                        </div>
                    </div>
                    <div className="col-lg-4">
                        <div className="card border shadow h-100">
                            <div className="card-body">
                                <h5 className="card-title mb-3">Tour Information</h5>
                                <ul className="list-unstyled">
                                    <li className="mb-3">
                                        <i className="bi bi-info-circle me-2 text-primary fs-5"></i>
                                        Tours run daily, weather permitting
                                    </li>
                                    <li className="mb-3">
                                        <i className="bi bi-person-check me-2 text-primary fs-5"></i>
                                        Advance booking recommended
                                    </li>
                                    <li className="mb-3">
                                        <i className="bi bi-person-walking me-2 text-primary fs-5"></i>
                                        Wear comfortable walking shoes
                                    </li>
                                    <li>
                                        <i className="bi bi-umbrella me-2 text-primary fs-5"></i>
                                        Tours may be rescheduled in case of heavy rain
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Featured tour section */}
                {featuredTour && (<div className="mb-5">
                        <h3 className={`${styles.display_2} mb-4`}>Featured Tour</h3>
                        <div className="card border shadow overflow-hidden">
                            <div className="row g-0">
                                <div className="col-md-6">
                                    <div
                                        className="card-img-top"
                                        style={{
                                            minHeight: "180px",
                                            height: "100%",
                                            backgroundImage: `url(${featuredTour.backgroundImage})`,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                            backgroundRepeat: "no-repeat",
                                            width: "100%",
                                        }}
                                    ></div>
                                </div>
                                <div className="col-md-6">
                                    <div className="card-body p-4 p-xl-5">
                                        <h4 className={`${styles.display_2} mb-1`}>
                                            {featuredTour.title}
                                        </h4>
                                        <div className="d-flex gap-1 mb-3">
                      <span className="badge bg-dark fs-6 fw-light">
                        {featuredTour.duration}
                      </span>
                                            <span className="badge bg-dark fs-6 fw-light">
                        ${featuredTour.price}
                      </span>
                                        </div>
                                        <div
                                            className="card-text mb-4"
                                            dangerouslySetInnerHTML={{
                                                __html: DOMPurify.sanitize(truncate(featuredTour.description, 180, {ellipsis: "..."})),
                                            }}
                                        />
                                        <div className="d-flex gap-3 mb-3">
                                            <div>
                                                <small className="text-muted d-block">Times</small>
                                                <strong>{featuredTour.time}</strong>
                                            </div>
                                        </div>

                                        <Link
                                            to={featuredTour.url}
                                            className="btn btn-outline-dark mt-2"
                                        >
                                            View Tour Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>)}

                {/* Tour category filter */}
                {/*  <div className="mb-3" id="book-now">
          <h3 className={styles.display_2}>Available Tours</h3>
          <p className="mb-0">Filter by:</p>
          <div className="container shadow">
            <div className="row">
              {tourCategories.map((category) => (
                <div
                  key={category.value}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "3.5rem",
                  }}
                  className={`col-4 col-md-2 text-center border border-1 border-black ${
                    selectedCategory === category.value
                      ? styles.bg_primary
                      : "btn-outline-secondary"
                  }`}
                  onClick={() => setSelectedCategory(category.value)}
                >
                  {category.label}
                </div>
              ))}
            </div>
          </div>
        </div> */}

                {/* Tours grid display */}
                <div className="row g-4 mb-5 align-items-stretch">
                    {tours.length > 0 ? (tours
                            .filter((tour) => !featuredTour || tour.id !== featuredTour.id)
                            .map((tour) => (<div className="col-md-6 col-lg-4 d-flex" key={tour.id}>
                                    <TourCard
                                        title={tour.title}
                                        price={parseInt(tour.price)}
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

                {/* Group booking section */}
                <div className="card border-0 shadow-sm bg-secondary text-white">
                    <div className="card-body p-4">
                        <div className="row align-items-center">
                            <div className="col-lg-8">
                                <h3 className={`${styles.display_2} mb-3`}>
                                    Need Group Bookings? or Private Tours?
                                </h3>
                                <p className="mb-0">
                                    Planning a visit with a large group or looking for a
                                    customized tour experience? We offer special rates for groups
                                    of 10 or more, as well as private tours for families,
                                    corporate events, and educational institutions.
                                </p>
                            </div>
                            <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
                                <a
                                    href="mailto:tours@thefarmbyronbay.com.au"
                                    className={`btn btn-lg ${styles.bg_primary}`}
                                >
                                    Contact for Group Rates
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer/>
        </>);
}

export default TourPage;
