/**
 * LoadingScreen component that provides a multi-stage loading experience with spinner, completion state, and optional logo animation.
 *
 * This component manages loading states through four distinct stages: loading (with spinner), completed (with success text),
 * logo display (optional branded animation), and hidden (fade out). The component provides smooth transitions between states
 * and automatically handles timing for each phase. It overlays the entire viewport and prevents user interaction during loading.
 *
 * @author Moss mossy-isme
 * @lastUpdate 7/6/25
 * @remarks The component uses CSS transitions and keyframe animations for smooth visual effects between loading stages.
 * @see LoadingScreenProps for configuration options and callback handling.
 */

import {ReactNode, useEffect, useState} from "react";

/**
 * Represents the properties required for configuring a loading screen component.
 *
 * @typedef {Object} LoadingScreenProps
 * @property {boolean} loading - Indicates whether the loading screen is currently active.
 * @property {string} [loadingText] - Optional text displayed while loading is in progress.
 * @property {string} [completedText] - Optional text displayed upon loading completion.
 * @property {string | ReactNode} [title] - Optional title or header for the loading screen.
 * @property {string} [imageSrc] - Optional source URL of the image to display on the loading screen.
 * @property {string} [imageAlt] - Optional alternative text for the image displayed.
 * @property {boolean} [showLogoPhase] - Specifies whether to display a logo during a specific phase of loading.
 * @property {() => void} [onComplete] - Optional callback triggered when the loading completes.
 */
type LoadingScreenProps = {
    loading: boolean;
    loadingText?: string;
    completedText?: string;
    title?: string | ReactNode;
    imageSrc?: string;
    imageAlt?: string;
    showLogoPhase?: boolean;
    onComplete?: () => void;
};

/**
 * Displays a dynamic loading screen with optional logo, spinner, and customizable text.
 *
 * @param {object} props - The properties for configuring the loading screen.
 * @param {boolean} props.loading - Indicates whether the loading process is ongoing.
 * @param {string} [props.loadingText=""] - The text to display during the loading stage.
 * @param {string} [props.completedText=""] - The text to display upon completion of the loading process.
 * @param {string} [props.imageSrc="/src/assets/logo.png"] - The source path for the logo image displayed in the logo phase.
 * @param {string} [props.imageAlt="The Farm Logo"] - The alt text for the logo image.
 * @param {boolean} [props.showLogoPhase=true] - Determines whether to show the logo phase after loading completes.
 * @param {() => void} [props.onComplete] - Callback to invoke when the loading screen has completely hidden itself.
 *
 * @returns {JSX.Element | null} The loading screen UI, or null if completely hidden.
 *
 * @remarks
 * The loading screen transitions through different stages: "loading", "completed", "logo", and "hidden".
 * - When `loading` is true, the screen displays a loading spinner and the provided `loadingText`.
 * - When `loading` transitions to false, the screen shows the `completedText`, then the optional logo phase, and finally hides itself.
 *
 * @throws {Error} None explicitly, but relies on proper usage of the provided props.
 *
 * @see LoadingScreenProps for the types used in this component.
 */
export default function LoadingScreen({
                                          loading,
                                          loadingText = "",
                                          completedText = "",
                                          imageSrc = "/src/assets/logo.png",
                                          imageAlt = "The Farm Logo",
                                          showLogoPhase = true,
                                          onComplete,
                                      }: LoadingScreenProps) {
    const [stage, setStage] = useState<"loading" | "completed" | "logo" | "hidden">("loading");
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        if (!loading && stage === "loading") {
            setStage("completed");
            setTimeout(() => setStage(showLogoPhase ? "logo" : "hidden"), 1000);
            if (showLogoPhase) setTimeout(() => setStage("hidden"), 6000);
        }
        if (loading && stage !== "loading") {
            setStage("loading");
            window.scrollTo({top: 0, left: 0, behavior: "smooth"});
            setFadeOut(false);
        }
    }, [loading, stage, showLogoPhase]);

    useEffect(() => {
        if (stage === "hidden") {
            setFadeOut(true);
            const timeout = setTimeout(() => {
                setFadeOut(false);
                if (onComplete) onComplete();
            }, 300);
            return () => clearTimeout(timeout);
        }
    }, [stage, onComplete]);

    if (stage === "hidden" && !fadeOut) return null;

    return (<div
        style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "100%",
            width: "100%",
            background: "rgba(255,255,255,0.8)",
            zIndex: 600,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "auto",
            transition: "opacity 0.7s cubic-bezier(0.4,0,0.2,1)",
            opacity: stage === "hidden" ? 0 : 1,
        }}
    >
        {}
        <div
            style={{
                display: stage === "logo" ? "none" : "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: stage === "completed" ? 0 : 1,
                transition: "opacity 1s cubic-bezier(0.4,0,0.2,1)",
            }}
        >
            <div
                className="spinner-border text-center text-primary"
                role="status"
            />
            <p
                className="mt-3"
                style={{
                    transition: "color 0.5s",
                    color: stage === "completed" ? "#4caf50" : undefined,
                    letterSpacing: "0.05em",
                }}
            >
                {stage === "completed" ? completedText : loadingText}
            </p>
        </div>
        {}
        {showLogoPhase && (<div
            style={{
                display: stage === "logo" ? "flex" : "none",
                flexDirection: "column",
                alignItems: "center",
                opacity: stage === "logo" ? 1 : 0,
                animation: stage === "logo" ? "fadeIn 1.2s cubic-bezier(0.4,0,0.2,1) forwards" : undefined,
                transition: "opacity 0.7s cubic-bezier(0.4,0,0.2,1)",
                width: window.innerWidth >= 768 ? "30%" : "60%",
                maxWidth: "300px",
                minWidth: "200px",
                aspectRatio: "1/1",
                borderRadius: "50%",
                background: "rgb(255, 255, 255)",
                padding: "1rem",
                boxShadow: "0 2px 12px rgba(0, 0, 0, 0.1)",
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
            }}
        >
            <style>
                {`
             @keyframes fadeIn {
        from { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
      }
            `}
            </style>
            {imageSrc && (<div className="h-100 w-100 d-flex flex-column justify-content-center align-items-center">
                <img
                    src={imageSrc}
                    alt={imageAlt}
                    style={{
                        width: "100%",
                        height: "auto",
                        padding: "1rem",
                        filter: "drop-shadow(0 2px 12px rgba(0, 0, 0, 0.12))",
                    }}
                />
                <p
                    style={{
                        height: "h-10", fontSize: "1rem", color: "#333", textAlign: "center", opacity: 0.8,
                    }}
                >
                    Full screen mode is recommended for best viewing.
                </p>
            </div>)}

        </div>)}
    </div>);
}
