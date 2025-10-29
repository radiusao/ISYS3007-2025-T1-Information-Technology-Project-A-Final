/**
 * React component for displaying maker recommendation cards with navigable links.
 *
 * This component renders a styled recommendation box showcasing individual makers or venues
 * with their logo, category, description, and background imagery. Each box functions as a
 * clickable navigation element that routes to the maker's detailed page, providing an
 * intuitive browsing experience for discovering local businesses and services.
 *
 * @author Radius raditya-miarda
 * @author Musa KingMoses252
 * @lastUpdate 4/6/25
 * @see ../CustomStyling.module.css
 * @see TenantManagement.tsx
 */

import {Link} from "react-router-dom";
import styles from "../CustomStyling.module.css";

/**
 * Represents the properties required to render a Maker's Recommendation Box.
 *
 * @interface MakersRecommendationBoxProp
 * @property makerName - The name of the maker or creator being recommended.
 * @property makerLogo - The URL to the logo or image representing the maker.
 * @property backgroundImage - (Optional) The URL to the background image for the recommendation box.
 * @property category - The category or type of recommendation being made.
 * @property description - A brief description or summary about the maker or*/
interface MakersRecommendationBoxProp {
    makerName: string;
    makerLogo: string;
    backgroundImage?: string;
    category: string;
    description: string;
    url: string;
}

/**
 * A functional component that renders a recommendation box for a maker, including their name, logo,
 * background image, category, description,*/
function MakersRecommendationBox({
                                     makerName, makerLogo, backgroundImage, category, description, url,
                                 }: MakersRecommendationBoxProp) {
    return (<Link
        to={url}
        style={{
            textDecoration: "none",
        }}
    >
        <div className="container-fluid mt-3 border border border-1 border-black rounded">
            <div className="row">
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
                            position: "relative", zIndex: 1,
                        }}
                    >
                        <div className="container">
                            <img
                                src={makerLogo}
                                className="img-responsive border border-1 rounded- object-fit-contain w-100 mw-100 border-black bg-white"
                                alt=""
                                height="80px"
                            />
                        </div>
                    </div>
                </div>
                <div className="col-7 py-3">
                    <h2 className={`mb-0 ${styles.display_2}`}>{makerName}</h2>
                    <p className={`mt-0 mb-3 ${styles.subheading}`}>{category}</p>
                    <p>{description}</p>
                </div>
            </div>
        </div>
    </Link>);
}

export default MakersRecommendationBox;
