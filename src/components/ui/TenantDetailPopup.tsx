/**
 * A React component that displays detailed information about a tenant/maker at The Farm Byron Bay.
 * Renders a comprehensive profile page including business details, contact information, operating hours,
 * and related business recommendations. The component fetches tenant data from the API and provides
 * an interactive interface for users to learn about and contact local makers and venues.
 *
 * Features include sanitized HTML content display, responsive layout with Bootstrap styling,
 * recommendation system based on category similarity, and conditional rendering based on venue status.
 * Handles loading states, error conditions, and provides fallback content when tenant data is unavailable.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 8/6/25
 * @remarks Integrates with The Farm Byron Bay's tenant directory system and maker recommendation engine.
 * @see MakersRecommendationBox, Jumbotron, Footer
 */


import {Link} from "react-router-dom";
import {fetchFromAPI} from "../../utils/apiUtils";
import Jumbotron from "../../components/ui/Jumbotron";
import styles from "../../components/CustomStyling.module.css";
import Footer from "../../components/navbar/Footer";
import React, {useEffect, useState} from "react";
import DOMPurify from "dompurify";
import LoadingScreen from "../../components/ui/LoadingScreen";
import {Maker} from "../map/useFetchMakers";
import {renderRelatedTenants} from "./RelatedTenants.tsx";
/**
 * Represents the properties required for the `TenantDetailPopup` component.
 *
 * @interface TenantDetailPopupProps
 *
 * @property currentTenant - The current tenant's information or `null` if no tenant is selected.
 * @remarks The `currentTenant` is of type `Maker` or `null`, indicating optional tenant data.
 */
interface TenantDetailPopupProps {
    currentTenant: Maker | null;
}

/**
 * TenantDetailPopup component responsible for rendering the tenant details page.
 * Displays current tenant information, related tenants, business hours, and contact details.
 *
 * @param {TenantDetailPopupProps} param0 - Props containing current tenant information.
 * @param {TenantDetailPopupProps["currentTenant"]} param0.currentTenant - The current tenant whose details are displayed.
 *
 * @returns {JSX.Element} A JSX element representing the tenant details or fallback UI for loading or error states.
 *
 * @throws {Error} When the fetchFromAPI call to retrieve tenants fails.
 *
 * @remarks
 * - This component fetches tenant data from an API endpoint, handles loading and error states,
 *   and sanitizes HTML output for descriptions using DOMPurify.
 * - Displays recommendations for related tenants based on category similarity.
 *
 * @see TenantDetailPopupProps
 * @see fetchFromAPI
 */
const TenantDetailPopup: React.FC<TenantDetailPopupProps> = ({
                                                                 currentTenant,
                                                             }) => {
    const [tenants, setTenants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        fetchFromAPI<any[]>("/tenants/")
            .then((data) => {
                setTenants(data);
                setLoading(false);
            })
            .catch(() => {
                setError("Failed to load tenants");
                setLoading(false);
            });
    }, []);

    if (loading) return <LoadingScreen loading={true} showLogoPhase={false}/>;
    if (error) return <div>{error}</div>;
    if (!currentTenant) return <div>Tenant not found.</div>;
    const nonVenueTenants = tenants.filter((t) => t.id !== currentTenant?.id && !t.isVenue);

    const sameCategoryTenants = nonVenueTenants.filter((t) => t.category === currentTenant?.category);
    const otherTenants = nonVenueTenants.filter((t) => t.category !== currentTenant?.category);
    const relatedTenants = sameCategoryTenants.length > 0 ? sameCategoryTenants.slice(0, 2) : otherTenants.slice(0, 2);

    return (<div className="m-0">
        <Jumbotron
            titleImg={currentTenant.tenantLogo}
            caption={currentTenant.businessHours || "Open for hiring!"}
            textColour="black"
            height="40vh"
            backgroundImage={currentTenant.backgroundImage}
            overlayColour="rgba(255, 255, 255, 0.5)"
        >
            {/* Scroll indicator for mobile */}
            <div
                className="d-md-none"
                style={{
                    position: "relative",
                    transform: "translateY(1.5rem)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    zIndex: 2,
                    pointerEvents: "none"
                }}
            >
        <span style={{ color: "#4c4c4c", fontWeight: 800, fontSize: "1.3rem", opacity: "0.8", marginBottom: "0.25rem" }}>
            Scroll
        </span>
                <i className="bi bi-chevron-down" style={{ fontSize: "2rem", opacity: "0.8", color: "#4c4c4c" }}></i>
            </div>
        </Jumbotron>

        <div className="container mt-2 m-0">
            {}
            <div className="col-lg-12">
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
                    <div
                        className="lead mb-2"
                        dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(currentTenant.description || ""),
                        }}
                    />
                </div>
            </div>
            <div className="row-cols-2 d-flex g-4 mb-5">
                {}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <h3 className={`${styles.display_2} mb-3`}>Contact</h3>
                        <ul className="list-unstyled mb-4">
                            {currentTenant.phone && (<li className="mb-2">
                                <i className="bi bi-telephone me-2"></i>
                                <a href={`tel:${currentTenant.phone}`}>
                                    {currentTenant.phone}
                                </a>
                            </li>)}
                            <li className="mb-2">
                                <i className="bi bi-globe me-2"></i>
                                <a
                                    href={currentTenant.website.includes('@') ? `mailto:${currentTenant.website}` : currentTenant.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {currentTenant.website}
                                </a>
                            </li>
                            <li>
                                <i className="bi bi-geo-alt me-2"></i>
                                {currentTenant.location}, The Farm Byron Bay
                            </li>
                        </ul>
                        <Link
                            to={currentTenant.website.includes('@') ? `mailto:${currentTenant.website}` : currentTenant.website}>
                            <button className={`btn btn-dark`}>
                                {currentTenant.isVenue ? "Contact Us" : "Visit Website"}
                                <i className="bi bi-box-arrow-up-right ms-2"></i>
                            </button>
                        </Link>
                    </div>
                </div>

                {}
                {currentTenant.businessHours && (<div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <h3 className={`${styles.display_2} mb-3`}>
                            Regular Business Hours
                        </h3>
                        <div className="mb-4">
                            <strong className="mb-4">
                                {currentTenant.businessHours}
                            </strong>
                        </div>
                        <Link
                            style={{textDecoration: "none"}}
                            to={`${currentTenant.website}`}
                        >
                            <button className={`btn btn-dark w-100`}>
                                {" "}
                                For up-to-date hours, please check Maker website.
                                <i className="bi bi-box-arrow-up-right ms-2"></i>
                            </button>
                        </Link>
                    </div>
                </div>)}
            </div>

            {/* Related Businesses Section */}
            {renderRelatedTenants(relatedTenants)}
        </div>
        <Footer/>
    </div>);
};

export default TenantDetailPopup;
