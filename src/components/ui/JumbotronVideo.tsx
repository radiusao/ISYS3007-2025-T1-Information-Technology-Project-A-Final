/**
 * A React component that renders a responsive iframe video player with custom scaling and positioning.
 *
 * The VideoBox component creates a container for embedded video content with configurable height
 * and automatic scaling for optimal display. It includes an overlay layer and applies specific
 * CSS transformations to ensure proper video presentation within the container bounds.
 *
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 27/5/25
 * @remarks This component was generated with AI assistance for styling and positioning.
 */

/**
 * Defines the properties required for rendering a video box component.
 *
 * @interface VideoBoxProps
 *
 * @property {string} src - The source URL of the video to be displayed.
 * @property {string} height - The height of the video box, specified as a CSS-compatible string.
 */
interface VideoBoxProps {
    src: string;
    height: string;
}

/**
 * Renders a responsive video display box with an embedded iframe, supporting full-screen and autoplay capabilities.
 *
 * @param {VideoBoxProps} props Object containing properties for configuring the video box.
 * @param {string} props.src The source URL for the video to be displayed in the iframe.
 * @param {string | number} props.height The height of the VideoBox container, defined as a CSS-compatible value.
 *
 * @returns {JSX.Element} The rendered JSX element for the video container.
 *
 * @remarks
 * The iframe is styled to ensure it centers and scales appropriately within its container.
 * Ensure that the `src` URL points to a valid video resource with full-screen and autoplay permissions enabled.
 */
function VideoBox({src, height}: VideoBoxProps) {
    return (<div
            style={{
                marginTop: "10px", position: "relative", width: "100%", height: height, overflow: "hidden",
            }}
        >
            <iframe
                title={"The Farm Introduction Video"}
                src={src}
                allow="autoplay; fullscreen"
                allowFullScreen
                style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%) scale(2.5)",
                    minWidth: "100%",
                    minHeight: "100%",
                    border: "none",
                }}
            ></iframe>
            <div className="w-100 h-100 position-absolute opacity-0 right-0 top-0"></div>
        </div>
        //the full div above is created by genAI
    );
}

export default VideoBox;
