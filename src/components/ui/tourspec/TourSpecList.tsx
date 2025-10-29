/**
 * Tour specification list component that displays tour details in a structured row format.
 * This component renders a three-column layout showing a title, icon, and specification detail
 * with Bootstrap styling and custom CSS modules for consistent tour information presentation.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 6/6/25
 */

import styles from "../../CustomStyling.module.css";

interface TourSpecListProp {
    title: string;
    icon: string;
    specDetail: string;
}

/**
 * Renders a Tour Specification List component consisting of a title, an icon, and a specification detail.
 *
 * @param {Object} props - The properties required for the component.
 * @param {string} props.title - The title of the tour specification.
 * @param {string} props.icon - The icon class representing the specification visually.
 * @param {string} props.specDetail - Detailed description of the specification.
 * @returns {JSX.Element} A JSX element rendering the tour specification list.
 */
function TourSpecList({title, icon, specDetail}: TourSpecListProp) {
    return (<div className="row border mb-1">
        <div style={{display: "flex", alignItems: "center"}} className="col-4">
            <p className={`fs-4 ${styles.display_1}`}>{title}</p>
        </div>
        <div className={`col-2 py-2 w-15 text-center ${styles.bg_secondary}`}>
            <i className={`bi ${icon} fs-2`}></i>
        </div>
        <div
            style={{display: "flex", alignItems: "center"}}
            className={`col-6 w-60 py-2 ${styles.bg_secondary}`}
        >
            <p style={{margin: "0"}} className={`fs-5 `}>
                {specDetail}
            </p>
        </div>
    </div>);
}

export default TourSpecList;
