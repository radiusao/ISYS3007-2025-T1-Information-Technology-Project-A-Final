/**
 * A React component that renders a 404 Not Found page with navigation and visual elements.
 * This page displays a "Page Not Found" message with a button to navigate back to the home page,
 * along with a background video for visual appeal. The component integrates with React Router
 * for navigation and uses Bootstrap styling for layout and appearance.
 *
 * @author Radius raditya-miarda
 * @author Musa KingMoses252
 * @lastUpdate 22/4/25
 * @remarks This component serves as the fallback page for undefined routes in the application.
 * @see ../components/navbar/Navbar - Navigation component
 * @see ../components/navbar/Footer - Footer component
 * @see ../components/ui/JumbotronVideo - Video background component
 */

import {Link} from "react-router-dom";
import styles from "../components/CustomStyling.module.css";
import Navbar from "../components/navbar/Navbar";
import Footer from "../components/navbar/Footer";
import JumbotronVideo from "../components/ui/JumbotronVideo";

/**
 * Renders the "Not Found" page, typically displayed when the requested route does not exist.
 *
 * @returns {JSX.Element} The JSX content representing the Not Found page, including a navigation bar,
 * a styled message, a redirect link to the home page, an embedded video, and a footer.
 * @remarks This page is designed to handle 404 errors and provides a link to redirect users back to the home page.
 */
function NotFoundPage() {
    return (<>
        <Navbar/>
        <div className="container mt-5">
            <h1 className={`display-1 ${styles.display_1}`}>
                Page <br/> Not Found
            </h1>
            <Link to={"/"} className={`btn btn-large ${styles.bg_primary} my-3`}>
                Go back home
            </Link>
        </div>
        <JumbotronVideo
            height="60vh"
            src="https://player.vimeo.com/video/1017399635?autoplay=1&muted=1&loop=1&byline=0&portrait=0&title=0&controls=0"
        />
        <Footer/>
    </>);
}

export default NotFoundPage;
