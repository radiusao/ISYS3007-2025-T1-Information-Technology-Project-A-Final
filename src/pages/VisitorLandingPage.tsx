/**
 * Landing page component for visitors that displays the main hero section with promotional
 * content and navigation menu for The Farm Byron Bay website. Renders the primary call-to-action
 * with display text encouraging exploration, education, and community engagement, along with
 * a featured video component and interactive menu navigation.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 4/6/25
 */

import styles from "../components/CustomStyling.module.css";
import Navbar from "../components/navbar/Navbar";
import JumbotronVideo from "../components/ui/JumbotronVideo";
import MenuLeaf from "../components/menuleaf/MenuLeaf";

/**
 * Renders the landing page for visitors, including a navigation bar, introductory text,
 * a video section, and an interactive menu component.
 *
 * @returns {JSX.Element} The JSX structure of the visitor landing page.
 */
function VisitorLandingPage() {
    return (<>
            <Navbar/>
            <div className="container-fluid">
                <h1 className={`display-1 ${styles.display_1} mb-1`}>
                    Grow.
                    <br/> Feed. <br/>
                    Educate.
                    <br/> Give Back.
                </h1>
                <h2 className={`${styles.subheading}`}>
                    Explore our interactive map to discover everything The Farm has to
                    offer.
                </h2>
            </div>
            <JumbotronVideo
                height="62vh"
                src="https://player.vimeo.com/video/1017399635?autoplay=1&muted=1&loop=1&byline=0&portrait=0&title=0&controls=0"
            />
            <MenuLeaf/>
        </>);
}

export default VisitorLandingPage;
