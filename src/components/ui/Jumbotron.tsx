/**
 * Jumbotron hero component that renders customizable banner sections with background images and overlay content.
 * Displays prominently styled title sections with optional image headers, captions, and configurable styling
 * including background images, text colors, overlay colors, and height settings. Provides a flexible
 * foundation for creating visually impactful page headers and promotional sections throughout the application.
 *
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 23/5/25
 * @remarks Uses Bootstrap classes for responsive layout and CSS modules for custom styling integration.
 * @see CustomStyling.module.css for associated styling definitions
 */

import React from "react";
import styles from "../CustomStyling.module.css";

/**
 * Represents the properties for a Jumbotron component.
 *
 * @property title - The main title text for the Jumbotron. Optional.
 * @property titleImg - A URL or path to an image used in place of the title. Optional.
 * @property caption - The subtitle or additional descriptive content. Accepts any React node. Optional.
 * @property backgroundImage - A URL or path to an image used as the Jumbotron background. Optional.
 * @property textColour - Specifies the color of the text within the Jumbotron. Optional.
 * @property overlayColour - Specifies the color overlay applied to the background image. Optional.
 * @property height - The height of the Jumbotron, usually defined in CSS-compatible units. Optional.
 */
interface JumbotronProps {
    title?: string;
    titleImg?: string;
    caption?: React.ReactNode;
    backgroundImage?: string;
    textColour?: string;
    overlayColour?: string;
    height?: string;
}

/**
 * Renders a Jumbotron component with a title, optional image, caption, and custom styles.
 *
 * @param {object} props - The properties object.
 * @param {string} props.title - The main title text displayed on the Jumbotron.
 * @param {string} [props.titleImg] - An optional image URL to display above the title.
 * @param {string} [props.caption] - The caption or subtitle text displayed below the title.
 * @param {string} [props.backgroundImage] - An optional URL for the Jumbotron's background image.
 * @param {string} [props.textColour="white"] - The color of the text. Defaults to "white".
 * @param {string} [props.overlayColour="rgba(0, 0, 0, 0.4)"] - The color of the background overlay with transparency. Defaults to "rgba(0, 0, 0, 0.4)".
 * @param {string} [props.height="100%"] - The height of the Jumbotron. Defaults to "100%".
 * @returns {JSX.Element} The rendered Jumbotron component.
 * @remarks This component uses inline styles and expects external styles for `.mx-auto`, `.d-block`, `.text-center`, and associated classes.
 * @see JumbotronProps
 */
function Jumbotron({
                       title,
                       titleImg,
                       caption,
                       backgroundImage,
                       textColour = "white",
                       overlayColour = "rgba(0, 0, 0, 0.4)",
                       height = "100%",
                       children
                   }: JumbotronProps & { children?: React.ReactNode })  {
    return (<div
            style={{
                position: "relative",
                display: "flex",
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                color: textColour,
                height: height,
                padding: "20px 0",
                width: "100%",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: height,
                    backgroundColor: overlayColour,
                }}
            ></div>
            <div
                style={{
                    position: "relative", zIndex: 1,
                }}
                className="text-center"
            >
                {titleImg ? (<img alt={title} src={titleImg} className="mx-auto d-block" height="100px"/>) : ("")}

                <h1 className={styles.display_1}>{title}</h1>
                <p className={styles.subheading}>{caption}</p>
                {children ? <div>{children}</div> : null}
            </div>
        </div>);
}

export default Jumbotron;
