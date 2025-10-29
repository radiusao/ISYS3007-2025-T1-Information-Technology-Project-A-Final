/**
 * Interactive discovery card component displaying farm and educational information in expandable cards.
 * Renders a grid of collapsible cards with icons, titles, and detailed descriptions about sustainable
 * agriculture practices, farm-to-table experiences, and educational opportunities. Each card features
 * smooth CSS transitions and click-to-expand functionality for enhanced user engagement.
 *
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 3/6/25
 * @remarks Uses Bootstrap Icons and CSS modules for styling with React state management for card interactions.
 */

import {useState} from "react";
import style from "../CustomStyling.module.css";

/**
 * Represents discovery information for various topics.s
 *
 * @remarks
 * Each object in the array contains details about a specific topic,
 * including an icon, title, and descriptive text.
 *
 * @see {@link https://icons.getbootstrap.com/ Bootstrap Icons} for icon references.
 */
const discoveryData = [{
    icon: "bi-flower1",
    title: "Sustainable Agriculture",
    text: "Learn about our regenerative farming practices that work with nature, not against it. Discover how we build healthy soil, manage water, and create diverse ecosystems.",
}, {
    icon: "bi-person-circle",
    title: "Farm-to-Table Experience",
    text: "See where your food comes from and how it's grown. Follow the journey from our fields to our restaurants and learn about the importance of locally grown, seasonal produce.",
}, {
    icon: "bi-backpack",
    title: "Educational Opportunities",
    text: "Engage with our educational programs designed for all ages. From workshops to farm tours, we offer many ways to learn about sustainable food systems and traditional farming.",
},];

/**
 * Renders a DiscoveryCard component, which displays a set of interactive cards
 * based on discovery data. Cards can be toggled open or closed to show or hide
 * additional details.
 *
 * @returns {JSX.Element} The rendered DiscoveryCard component containing
 * interactive cards with toggle functionality.
 * @remarks Each card includes a title, an icon, and additional content that
 * can be revealed by clicking on the card.
 * @see {@link discoveryData} - The data used to populate the cards.
 */
function DiscoveryCard() {
    const [openCards, setOpenCards] = useState<Set<number>>(new Set());

    const toggleCard = (index: number) => {
        setOpenCards((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    return (<div>
        <h2 className={`${style.display_2} mb-3`}>What You'll Discover</h2>
        <div className="row">
            {discoveryData.map((item, index) => {
                const isOpen = openCards.has(index);
                return (<div key={index} className="col-md-4 mb-4">
                    <div
                        className="card border-0 shadow"
                        onClick={() => toggleCard(index)}
                        style={{cursor: "pointer"}}
                    >
                        <div className="card-body text-center">
                            <div className={`${style.display_1} mb-3`}>
                                <i className={`bi ${item.icon} fs-1`}></i>
                            </div>
                            <h5 className="card-title">{item.title}</h5>
                            <div
                                // Use inline styles ONLY - remove CSS module classes
                                style={{
                                    maxHeight: isOpen ? "200px" : "0",
                                    opacity: isOpen ? 1 : 0,
                                    overflow: "hidden",
                                    transition: "max-height 0.3s ease-in-out, opacity 0.3s ease-in-out",
                                    paddingTop: isOpen ? "0.5rem" : "0",
                                    paddingBottom: isOpen ? "0.5rem" : "0",
                                }}
                            >
                                <p className="mb-0" style={{fontSize: "0.9rem"}}>
                                    {item.text}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>);
            })}
        </div>
    </div>);
}

export default DiscoveryCard;
