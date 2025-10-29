/**
 * A React component that displays tour specification details in an organized overview format.
 * This component renders tour information including type, price, duration, and age requirements
 * using a structured list layout with icons and styled formatting.
 *
 * @fileoverview Tour specification display component for showcasing tour details
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 6/6/25
 */

import TourSpecList from "./TourSpecList";
import styles from "../../CustomStyling.module.css";

/**
 * Represents the specifications or properties of a tour.
 *
 * @remarks
 * This interface defines the required attributes to describe the
 * specific details of a tour, including type, cost, time, and
 * age requirements.
 */
interface TourSpecProp {
  tourType: string;
  tourCost: string;
  tourTime: string;
  tourAgeReq: string;
}

/**
 * Renders the TourSpec component, which displays an overview of a tour's specifications.
 *
 * @param {TourSpecProp} props - The properties required to display the tour specifications.
 * @param {string} props.tourType - The type of the tour, such as "Adventure" or "Cultural".
 * @param {number} props.tourCost - The cost of the tour in the relevant currency.
 * @param {string} props.tourTime - The duration or time of the tour in a readable format.
 * @param {number} props.tourAgeReq - The minimum age required to participate in the tour.
 * @returns {JSX.Element} A JSX element containing the tour specification details.
 * @remarks This component uses the `TourSpecList` subcomponent to render each specification detail.
 * @see TourSpecList
 */
function TourSpec({
  tourType,
  tourCost,
  tourTime,
  tourAgeReq,
}: TourSpecProp) {
  return (
    <div className="container">
      <h4 className={`mt-3 ${styles.display_2}`}>Overview</h4>
      <TourSpecList
        title="Type"
        icon="bi-person-walking"
        specDetail={tourType}
      />
      <TourSpecList title="Ticket Price" icon="bi-cash" specDetail={`${tourCost}`} />
      <TourSpecList title="Time" icon="bi-clock" specDetail={tourTime} />
      <TourSpecList
        title="Minimum Age"
        icon="bi-emoji-laughing"
        specDetail={`${tourAgeReq}`}
      />
    </div>
  );
}
export default TourSpec;
