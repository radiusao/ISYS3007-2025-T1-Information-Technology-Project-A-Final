/**
 * A React component that displays detailed information about a tenant/maker at The Farm Byron Bay.
 * Renders a comprehensive profile page including business details, contact information, operating hours,
 * gallery images, embedded Google Maps, and related business recommendations. The component fetches tenant
 * data from both API endpoints and GeoJSON features, providing an interactive interface for users to learn
 * about and contact local makers and venues.
 *
 * Features include sanitized HTML content display, responsive Bootstrap layout, email/website link formatting,
 * recommendation system based on category similarity, conditional rendering for venues vs makers, and
 * comprehensive error handling with loading states and fallback content.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 8/6/25
 * @remarks Integrates with The Farm Byron Bay's tenant directory system, GeoJSON zone makers, and recommendation engine.
 * @see RelatedTenants, Jumbotron, Navbar, Footer
 */

import {Link, useParams} from "react-router-dom";
import {fetchFromAPI} from "../utils/apiUtils";
import Navbar from "../components/navbar/Navbar";
import Jumbotron from "../components/ui/Jumbotron";
import styles from "../components/CustomStyling.module.css";
import Footer from "../components/navbar/Footer";
import {useEffect, useState} from "react";
import DOMPurify from "dompurify";
import LoadingScreen from "../components/ui/LoadingScreen";
import {useGeoJSON} from "../utils/useGeoJSON";
import {renderRelatedTenants} from "../components/ui/RelatedTenants.tsx";

/**
 * Represents the Tenant Detail Page component that displays detailed information
 * about a specific tenant and related tenants.
 *
 * @returns {JSX.Element} The rendered component for the tenant details page.
 * @remarks
 * This component handles loading and error states, processes tenant and geoJSON data
 * to find the specific tenant based on a given URL, and fetches related tenants to display.
 * @see {@link useParams} - For extracting URL parameters.
 * @see {@link useGeoJSON} - For loading geoJSON data.
 */
const TenantDetailPage = () => {
    const {url} = useParams();
    const [tenants, setTenants] = useState<any[]>([]);
    const [zoneMakers, setZoneMakers] = useState<any[]>([]);
    const {geoJsonData, isLoading: isLoadingGeoJSON} = useGeoJSON();
    const [currentTenant, setCurrentTenant] = useState<any | null>(null);
    const [relatedTenants, setRelatedTenants] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * Validates whether a given string is an email address.
     *
     * @param website - The string to be validated.
     * @returns A boolean indicating whether the input string is a valid email address.
     * @remarks
     * If the string starts with "mailto:", it will be removed before validation.
     * @see RegExp
     */
    const isEmail = (website: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const cleanWebsite = website.replace(/^mailto:/, "");
        return emailRegex.test(cleanWebsite);
    };

    /**
     * Formats a website link by ensuring it has the correct protocol or mailto prefix.
     *
     * @param website - The website URL or email address to be formatted.
     * @returns A properly formatted website URL or email string.
     * @throws Will not throw an error, but returns an empty string if the input is falsy.
     * @remarks
     * If the input is an email, it is prefixed with `mailto:`. If the input is a website URL
     * without a protocol (`http://` or `https://`), it defaults to using `https://`.
     *
     * @see isEmail
     */
    const formatWebsiteLink = (website: string) => {
        if (!website) return "";

        if (isEmail(website)) {
            const cleanEmail = website.replace(/^mailto:/, "");
            return `mailto:${cleanEmail}`;
        }

        if (!website.startsWith("http://") && !website.startsWith("https://")) {
            return `https://${website}`;
        }

        return website;
    };

    /**
     * Processes and formats a website string for display purposes.
     *
     * @param website - The website string to format. This can be a URL, an email, or an empty string.
     * @returns The formatted display text. For emails, the "mailto:" prefix is removed, and for URLs, the "http://" or "https://" prefix is removed.
     * @throws Will not explicitly throw errors but may behave unexpectedly if `website` is not a string.
     * @remarks Returns an empty string if the input `website` is falsy.
     * @see isEmail - A related utility function used to check if the input is an email.
     */
    const getWebsiteDisplayText = (website: string) => {
        if (!website) return "";

        if (isEmail(website)) {
            return website.replace(/^mailto:/, "");
        }

        return website.replace(/^https?:\/\//, "");
    };

    useEffect(() => {

        /**
         * Asynchronously fetches and processes tenant and maker data, updating relevant state variables.
         *
         * @async
         * @function fetchData
         * @throws Will throw an error if any step in the fetching or processing of data fails.
         * @remarks
         * This function retrieves tenant data from the API and processes GeoJSON data to extract and format maker details.
         * It also searches for and sets a current tenant based on the provided URL and identifies related tenants.
         * Additional error handling is in place for potential failures during data fetching and processing.
         *
         * @see fetchFromAPI - Function used to retrieve the tenant data from the API.
         */
        const fetchData = async () => {
            setLoading(true);
            try {
                /**
                 * Represents the data fetched from the API containing an array of tenant objects.
                 *
                 * @remarks
                 * The variable retrieves data asynchronously using the `fetchFromAPI` function.
                 * The expected data type is an array of objects, but the precise structure of the
                 * objects may vary and should match the API contract.
                 *
                 * @see fetchFromAPI
                 */
                const tenantsData = await fetchFromAPI<any[]>("/tenants/");
                setTenants(tenantsData);

                if (!isLoadingGeoJSON && geoJsonData) {
                    try {
                        if (geoJsonData.features) {
                            console.log("Processing GeoJSON features for detail page", geoJsonData.features.length);

                            if (geoJsonData.features.length > 0) {
                                console.log("Sample feature:", JSON.stringify(geoJsonData.features[0].properties, null, 2));
                            }

                            /**
                             * Generates an array of transformed maker objects from GeoJSON feature data.
                             *
                             * @param geoJsonData - The GeoJSON data containing features with maker information.
                             * @returns An array of maker objects with detailed properties.
                             * @remarks
                             * Filters the input features to include only those with `hasMakerPage` set to `true`.
                             * Transforms each feature to create a standardized maker object with specific properties.
                             * Default values are used for properties if they are not provided in the feature.
                             * @see https://geojson.org for information on the GeoJSON format.
                             */
                            const makers = geoJsonData.features
                                .filter((feature: any) => feature.properties?.hasMakerPage === true)
                                .map((feature: any) => ({
                                    id: feature.id || feature.properties?.name,
                                    tenantName: feature.properties?.name || "Unnamed Maker",
                                    tenantLogo: feature.properties?.makerPageData?.tenantLogo || "/src/assets/logo.png",
                                    category: feature.properties?.makerPageData?.category || "Zone Maker",
                                    location: feature.properties?.makerPageData?.location || "",
                                    isVenue: false,
                                    businessHours: feature.properties?.makerPageData?.businessHours || "",
                                    phone: feature.properties?.makerPageData?.phone || "",
                                    website: feature.properties?.makerPageData?.website || "",
                                    description: feature.properties?.description || "",
                                    backgroundImage: feature.properties?.makerPageData?.backgroundImage || "/src/assets/default_backgroundimage.JPG",
                                    featured: feature.properties?.makerPageData?.featured || false,
                                    url: feature.properties?.makerPageData?.url || feature.id || feature.properties?.name,
                                    isZoneMaker: true
                                }));

                            console.log("Zone makers processed for detail page:", makers.length);
                            if (makers.length > 0) {
                                console.log("First zone maker:", makers[0]);
                            }

                            setZoneMakers(makers);
                        }
                    } catch (geoError) {
                        console.warn("Could not process zone makers:", geoError);
                    }
                }


                setLoading(false);
            } catch (err) {
                console.error("Failed to load tenants:", err);
                setError("Failed to load tenant details. Please try again later.");
                setLoading(false);
            }
        };

        fetchData().catch(error => {
            console.error("Fetch data error:", error);
            setError("Failed to load data");
        });
    }, [url, geoJsonData, isLoadingGeoJSON]);

    useEffect(() => {
        // Only run if both tenants and zoneMakers are loaded
        if (tenants.length === 0 && zoneMakers.length === 0) return;

        const allMakers = [...tenants, ...zoneMakers];
        if (!url) return;

        const found = allMakers.find((t) => t.id === url || t.url === url);
        if (found) {
            setCurrentTenant(found);
            const sameCategoryTenants = allMakers.filter((t) => t.id !== found.id && t.category === found.category && !t.isVenue);
            const otherTenants = allMakers.filter((t) => t.id !== found.id && t.category !== found.category && !t.isVenue);
            setRelatedTenants(sameCategoryTenants.length > 0 ? sameCategoryTenants.slice(0, 2) : otherTenants.slice(0, 2));
        } else {
            setCurrentTenant(null);
        }
        setLoading(false);
    }, [tenants, zoneMakers, url]);
    if (loading || isLoadingGeoJSON) {
        return <LoadingScreen loading={true} showLogoPhase={false}/>;
    }

    if (error) {
        return (<>
            <Navbar/>
            <div className="container mt-5 pt-5">
                <div className="alert alert-danger">
                    <h2>Error</h2>
                    <p>{error}</p>
                    <Link to="/makers" className="btn btn-primary mt-3">
                        Browse All Makers
                    </Link>
                </div>
            </div>
            <Footer/>
        </>);
    }

    if (!currentTenant) {
        return (<>
            <Navbar/>
            <div className="container mt-5 pt-5">
                <div className="alert alert-warning">
                    <h2>Maker not found</h2>
                    <p>We couldn't find a maker with the URL: {url}</p>
                    <Link to="/makers" className="btn btn-primary mt-3">
                        Browse All Makers
                    </Link>
                </div>
            </div>
            <Footer/>
        </>);
    }

    const galleryImages = Array.isArray(currentTenant.galleryImages) ? currentTenant.galleryImages : [];

    return (<>
        <Navbar/>
        <Jumbotron
            titleImg={currentTenant.tenantLogo}
            caption={currentTenant.businessHours || currentTenant.tenantName}
            textColour="black"
            height="40vh"
            backgroundImage={currentTenant.backgroundImage}
            overlayColour="rgba(255, 255, 255, 0.5)"
        />

        <div className="container mt-4">
            {}
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                        <Link to="/">Home</Link>
                    </li>
                    <li className="breadcrumb-item">
                        <Link to="/makers">Makers</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                        {currentTenant.tenantName}
                    </li>
                </ol>
            </nav>

            {}
            <div className="row mb-5">
                <div className="col-lg-8">
                    <div className="mb-4">
                        <h1 className={`${styles.display_1} mb-2`}>
                            {currentTenant.tenantName}
                        </h1>
                        <span className={`badge ${styles.bg_primary} me-2`}>
                {currentTenant.category}
              </span>
                        <span className="badge bg-light text-dark">
                {currentTenant.location}
              </span>
                    </div>

                    <div className="mb-4">
                        <h2 className={`${styles.display_2} mb-3`}>About</h2>
                        {currentTenant.description ? (<div
                            className="lead mb-2"
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(currentTenant.description || ""),
                            }}
                        />) : (<p className="lead mb-2">
                            {currentTenant.tenantName} is located in the{" "}
                            {currentTenant.location} area of The Farm.
                        </p>)}
                        {currentTenant.longDescription && (<p>{currentTenant.longDescription}</p>)}
                    </div>

                    {}
                    {currentTenant.isVenue && (<div className="mb-4">
                        <div className="alert alert-info">
                            <h5 className="alert-heading">
                                <i className="bi bi-calendar-event me-2"></i>
                                Available for Events
                            </h5>
                            <p className="mb-0">
                                This venue is perfect for weddings, corporate events,
                                private parties, and special celebrations. Contact us for
                                availability, pricing, and to schedule a viewing.
                            </p>
                        </div>
                    </div>)}

                    {}
                    <div className="mb-5">
                        {galleryImages.length > 0 ? (<div className="row g-3">
                            <h2 className={`${styles.display_2} mb-3`}>Gallery</h2>

                            {galleryImages.map((image: string, index: number) => (<div className="col-md-4" key={index}>
                                <div
                                    className="ratio ratio-1x1 shadow-sm rounded overflow-hidden"
                                    style={{
                                        backgroundImage: `url(${image})`,
                                        backgroundSize: "cover",
                                        backgroundPosition: "center",
                                    }}
                                ></div>
                            </div>))}
                        </div>) : (<br></br>)}
                    </div>
                </div>

                <div className="col-lg-4">
                    {}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <h3 className={`${styles.display_2} mb-3`}>
                                {" "}
                                {currentTenant.isVenue ? "Venue Enquiries" : "Contact"}
                            </h3>
                            <ul className="list-unstyled mb-4">
                                {currentTenant.phone && (<li className="mb-2">
                                    <i className="bi bi-telephone me-2"></i>
                                    <a href={`tel:${currentTenant.phone}`}>
                                        {currentTenant.phone}
                                    </a>
                                </li>)}
                                {currentTenant.email && (<li className="mb-2">
                                    <i className="bi bi-envelope me-2"></i>
                                    <a
                                        href={`mailto:${currentTenant.email}${currentTenant.isVenue ? "?subject=Venue Hire Enquiry" : ""}`}
                                    >
                                        {currentTenant.email}
                                    </a>
                                </li>)}
                                {currentTenant.website && (<li className="mb-2">
                                    <i
                                        className={`bi ${isEmail(currentTenant.website) ? "bi-envelope" : "bi-globe"} me-2`}
                                    ></i>
                                    <a
                                        href={formatWebsiteLink(currentTenant.website)}
                                        target={isEmail(currentTenant.website) ? "_self" : "_blank"}
                                        rel={isEmail(currentTenant.website) ? "" : "noopener noreferrer"}
                                    >
                                        {getWebsiteDisplayText(currentTenant.website)}
                                    </a>
                                </li>)}
                                <li>
                                    <i className="bi bi-geo-alt me-2"></i>
                                    {currentTenant.location}, The Farm Byron Bay
                                </li>
                            </ul>
                            {currentTenant.website && (<a
                                href={formatWebsiteLink(currentTenant.website)}
                                target={isEmail(currentTenant.website) ? "_self" : "_blank"}
                                rel={isEmail(currentTenant.website) ? "" : "noopener noreferrer"}
                                style={{textDecoration: "none"}}
                            >
                                <button className={`btn btn-dark`}>
                                    {currentTenant.isVenue ? isEmail(currentTenant.website) ? "Send Venue Enquiry" : "Venue Information" : isEmail(currentTenant.website) ? "Send Email" : "Visit Website"}
                                    <i
                                        className={`bi ${isEmail(currentTenant.website) ? "bi-envelope" : "bi-box-arrow-up-right"} ms-2`}
                                    ></i>
                                </button>
                            </a>)}
                        </div>
                    </div>

                    {}
                    {currentTenant.businessHours && (<div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <h3 className={`${styles.display_2} mb-3`}>
                                {currentTenant.isVenue ? "Venue Availability" : "Regular Business Hours"}
                            </h3>
                            <strong>{currentTenant.businessHours}</strong>
                            {currentTenant.website && !isEmail(currentTenant.website) && (<a
                                href={formatWebsiteLink(currentTenant.website)}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{textDecoration: "none"}}
                            >
                                <button className={`btn btn-dark w-100 mt-3`}>
                                    {currentTenant.isVenue ? "Check availability and pricing" : "For up-to-date hours, please check website"}
                                    <i className="bi bi-box-arrow-up-right ms-2"></i>
                                </button>
                            </a>)}
                            {currentTenant.website && isEmail(currentTenant.website) && (<a
                                href={`${formatWebsiteLink(currentTenant.website)}${currentTenant.isVenue ? "?subject=Venue Hire Enquiry" : ""}`}
                                style={{textDecoration: "none"}}
                            >
                                <button className={`btn btn-dark w-100 mt-3`}>
                                    {currentTenant.isVenue ? "Send venue enquiry email" : "Send email for current hours"}
                                    <i className="bi bi-envelope ms-2"></i>
                                </button>
                            </a>)}
                        </div>
                    </div>)}
                </div>
            </div>

            {}
            <div className="card border-0 shadow-sm mb-5">
                <div className="card-body p-0">
                    <div className="row g-0">
                        <div className="col-md-4 p-4">
                            <h3 className={`${styles.display_2} mb-3`}>
                                Find Us at The Farm
                            </h3>
                            <p className="mb-4">
                                {currentTenant.tenantName} is located in the{" "}
                                {currentTenant.location} area of The Farm. Visit us at 11
                                Ewingsdale Road, Ewingsdale NSW 2481, just a few minutes from
                                Byron Bay.
                            </p>
                            <Link
                                style={{
                                    textDecoration: "none", textDecorationColor: "none",
                                }}
                                to="https://goo.gl/maps/1TkT3d58xcKWgp7F6"
                            >
                                <button className={`btn mb-3 btn-outline-dark`}>
                                    Get Directions
                                    <i className="mx-2 bi bi-box-arrow-up-right"></i>
                                </button>
                            </Link>
                            <br></br>
                            <Link
                                style={{
                                    textDecoration: "none", textDecorationColor: "none",
                                }}
                                to={`/explore?id=${encodeURIComponent(currentTenant.tenantName.toLowerCase())}`}
                            >
                                <button className={`btn btn-outline-dark`}>
                                    Find on interactive map
                                    <i className="mx-2 bi bi-box-arrow-up-right"></i>
                                </button>
                            </Link>
                        </div>
                        <div className="col-md-8">
                            <div className="ratio ratio-16x9">
                                <iframe
                                    title={"The Farm, Byron Bay - Google Maps"}
                                    src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3893917.7439862066!2d153.248291!3d-27.8682166!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b90899547c96aa9%3A0x3746ccd0481dd6aa!2sThe%20Farm%20Byron%20Bay!5e1!3m2!1sen!2sau!4v1743852062026!5m2!1sen!2sau"
                                    style={{border: "0"}}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {}
            {renderRelatedTenants(relatedTenants)}
        </div>
        <Footer/>
    </>);
};

export default TenantDetailPage;
