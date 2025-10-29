/**
 * TenantBox component that renders a clickable card displaying tenant information.
 *
 * This component creates a Bootstrap-styled tenant display card with a logo, background image,
 * name, category, location, and business hours. The entire card is wrapped in a React Router
 * Link component to enable navigation to the tenant's detail page. Features responsive layout
 * with proper image handling including error fallback for broken logo images.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 8/6/25
 */

import {Link} from "react-router-dom";
import styles from "../CustomStyling.module.css";

/**
 * Represents the properties of a tenant box in the application.
 *
 * @interface TenantBoxProp
 * @property tenantName - The name of the tenant.
 * @property tenantLogo - The logo of the tenant.
 * @property backgroundImage - Optional background image associated with the tenant.
 * @property category - The category or type of business the tenant belongs to.
 * @property location - The location details of the tenant.
 * @property businessHours - Optional business hours of the tenant.
 * @property url - The website URL or link associated with the tenant.
 */
interface TenantBoxProp {
    tenantName: string;
    tenantLogo: string;
    backgroundImage?: string;
    category: string;
    location: string;
    businessHours?: string;
    url: string;
}

/**
 * Renders a tenant card component with a logo, background image, name, category, location, and business hours.
 *
 * @param {object} props - The properties for the TenantBox component.
 * @param {string} props.tenantName - The name of the tenant to display.
 * @param {string} props.tenantLogo - The URL of the tenant's logo image. If the image fails to load, a fallback image is displayed.
 * @param {string} [props.backgroundImage] - The URL of the background image for the tenant card. Defaults to none if not provided.
 * @param {string} props.location - The physical location of the tenant.
 * @param {string} [props.businessHours] - The business hours of the tenant. If unavailable, "Check with maker" is displayed.
 * @param {string} props.category - The category or type of the tenant's business.
 * @param {string} props.url - The URL to navigate to when the card is clicked.
 * @returns {JSX.Element} A clickable tenant card styled with the provided properties.
 * @remarks This component uses a styled `Link` from `react-router-dom` for navigation. It gracefully handles missing or invalid images.
 * @see {@link https://reactrouter.com/en/main/components/link} for more about the `Link` component.
 */
function TenantBox({
                       tenantName, tenantLogo, backgroundImage, location, businessHours, category, url,
                   }: TenantBoxProp) {
    return (<Link
            to={url}
            style={{
                textDecoration: "none", display: "block", height: "100%", width: "100%"
            }}
        >
            <div className="container-fluid mt-3 border border-1 border-black rounded h-100">
                <div className="row h-100">
                    <div
                        className="col-5"
                        style={{
                            position: "relative",
                            backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            padding: "0",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            borderRadius: ".3rem 0 0 .3rem",
                        }}
                    >
                        <div
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: "100%",
                                backgroundColor: "rgba(0, 0, 0, 0.3)",
                                borderRadius: ".3rem 0 0 .3rem",
                            }}
                        ></div>
                        <div
                            style={{
                                position: "relative", zIndex: 1, width: "100%",
                            }}
                        >
                            <div className="container w-100">
                                <img
                                    src={tenantLogo}
                                    onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).src = "/src/assets/damage-file-icon.svg";
                                    }}
                                    className="img-responsive border border-1 rounded-0 border-black object-fit-contain w-100 mw-100 bg-white"
                                    alt=""
                                    height="80px"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-7 py-3 d-flex flex-column">
                        <div>
                            <h2 className={`mb-0 ${styles.display_2}`} style={{lineHeight: "1.2"}}>{tenantName}</h2>
                            <p className={`mt-0 mb-3 ${styles.subheading}`}>{category}</p>
                        </div>
                        <div className="mt-auto">
                            <p className="mb-0">
                                <i className="bi bi-geo-alt align-middle"></i>&nbsp;{location}
                            </p>
                            <p className="mb-0">
                                <i className="bi bi-clock align-middle"></i>{" "}
                                {businessHours ? businessHours : "Check with maker"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </Link>);
}

export default TenantBox;