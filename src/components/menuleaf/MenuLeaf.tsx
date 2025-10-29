/**
 * Main navigation menu component that displays a grid layout of interactive menu items
 * for a farm or agricultural business website. Renders various sections including
 * exploration, tours, makers, and about information using a responsive Bootstrap grid.
 *
 * @author Moss (mossy-isme)
 * @author Raidus (raditya_miardana)
 * @author Musa (KingMoses252)
 * @lastUpdate 4/6/2025
 */

import MenuLeafItem from "./MenuLeafItem";
import styles from "../CustomStyling.module.css";

/**
 * Renders the main menu interface composed of multiple menu items.
 *
 * @returns {JSX.Element} A JSX element containing the layout and styled sections of the menu, including interactive links to different views or pages.
 * @remarks Each menu section is styled with custom properties and linked to specific URLs. This function contains inline styles and hardcoded configurations for the menu layout.
 * @see MenuLeafItem
 */
function MenuLeaf() {
  return (
    <div id="menu" style={{ height: "100vh" }}>
      <div
        className="row"
        ref={(node) => {
          if (node) {
            node.style.setProperty("margin", "0", "important");
          }
        }}
      >
        <div className="col-12 p-0">
          <MenuLeafItem
            backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1647229260544-E9VCKG3M6CR8P5MKRSYY/The%2BFarm_Melissa%2BButters_DSC_4219.jpg?format=750w"
            redirectUrl="/explore"
            viewHeight="40vh"
          >
            Explore
            <br />
            <span className={styles.display_1}>Map & Information</span>
          </MenuLeafItem>
        </div>
        {}
        <div className="col-12 p-0">
          <MenuLeafItem
            backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524538014129-ZSK8NZOWU9ELPT63CCUO/image-asset.jpeg"
            redirectUrl="/tours"
            viewHeight="30vh"
          >
            Guided <br /> Tours
          </MenuLeafItem>
        </div>
        <div className="col-6 p-0">
          <MenuLeafItem
            backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524541674896-5R0COGPS8JV0OGGZHN17/the+farm+byron+bay+33.jpg?format=2500w"
            redirectUrl="/makers"
            viewHeight="30vh"
          >
            Our <br /> Makers
          </MenuLeafItem>
        </div>
        {}
        {}
        <div className="col-6 p-0">
          <MenuLeafItem
            backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1541546108515-0U6GE4G62F3JFNXB6VMW/IMG_3944+copy.jpg"
            redirectUrl="/about"
            viewHeight="30vh"
          >
            About us
          </MenuLeafItem>
          {}
        </div>
      </div>
    </div>
  );
}

export default MenuLeaf;
