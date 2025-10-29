/**
 * Bootstrap-based image carousel component with interactive controls and optional content overlay.
 * Provides a responsive slideshow interface with navigation indicators, directional controls,
 * and conditional display of slide titles and descriptions in a styled footer section.
 * Integrates Bootstrap carousel functionality with React state management for tracking active slides.
 *
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 3/6/25
 * @remarks Uses Bootstrap 5.3.3 carousel components with custom styling and automatic slide transitions.
 * @see TourSpecList.tsx for related tour presentation components
 */

import {useEffect, useState} from "react";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

/**
 * Represents a slide object containing details for an individual slide in a presentation or carousel.
 *
 * @interface Slide
 * @property {string} imageUrl - The URL of the image displayed in the slide.
 * @property {string} [altText] - Optional alternate text for the image, used for accessibility and fallback purposes.
 * @property {string} [heading] - Optional heading text to be displayed on the slide.
 * @property {string} [description] - Optional description providing additional details about the slide.
 */
interface Slide {
    imageUrl: string;
    altText?: string;
    heading?: string;
    description?: string;
}

/**
 * Interface representing the properties required for a Carousel component.
 *
 * @property {string} id - A unique identifier for the carousel.
 * @property {Slide[]} slides - An array of slides to be displayed in the carousel.
 * @see Slide - Represents a single slide in the carousel.
 */
interface CarouselProps {
    id: string;
    slides: Slide[];
}

/**
 * A functional component that renders a Bootstrap-based carousel with indicators and controls.
 *
 * @param {Object} props - The component props.
 * @param {string} props.id - A unique HTML element ID for the carousel element.
 * @param {Array} props.slides - An array of slides, where each slide contains `imageUrl`, `altText`,
 *    and optionally `heading` and `description`.
 * @returns {JSX.Element} The JSX structure of the carousel component.
 * @remarks This component uses the Bootstrap carousel JavaScript plugin. Ensure that the necessary
 *    Bootstrap CSS and JavaScript files are included in your project.
 * @see {@link https://getbootstrap.com/docs/5.x/components/carousel/ | Bootstrap Carousel Documentation}
 */
function Carousel({id, slides}: CarouselProps) {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const carouselElement = document.getElementById(id);
        if (!carouselElement) return;

        const handleSlide = (e: any) => {
            setActiveIndex(e.to);
        };

        carouselElement.addEventListener("slide.bs.carousel", handleSlide);
        return () => {
            carouselElement.removeEventListener("slide.bs.carousel", handleSlide);
        };
    }, [id]);

    return (<>
        <div id={id} className="carousel slide" data-bs-ride="carousel">
            <div className="carousel-indicators" style={{zIndex: 1}}>
                {slides.map((_, index) => (<button
                    key={index}
                    type="button"
                    data-bs-target={`#${id}`}
                    data-bs-slide-to={index}
                    className={index === 0 ? "active" : ""}
                    aria-current={index === 0}
                    aria-label={`Slide ${index + 1}`}
                ></button>))}
            </div>

            <div className="carousel-inner rounded-top">
                {slides.map((slide, index) => (<div
                    key={index}
                    className={`carousel-item ${index === 0 ? "active" : ""}`}
                    data-bs-interval="5000"
                >
                    <img
                        src={slide.imageUrl}
                        className="d-block w-100"
                        alt={slide.altText}
                    />
                </div>))}
            </div>

            <button
                className="carousel-control-prev"
                type="button"
                data-bs-target={`#${id}`}
                data-bs-slide="prev"
            >
          <span
              className="carousel-control-prev-icon"
              aria-hidden="true"
          ></span>
                <span className="visually-hidden">Previous</span>
            </button>
            <button
                className="carousel-control-next"
                type="button"
                data-bs-target={`#${id}`}
                data-bs-slide="next"
            >
          <span
              className="carousel-control-next-icon"
              aria-hidden="true"
          ></span>
                <span className="visually-hidden">Next</span>
            </button>
        </div>
        {slides[activeIndex].heading && slides[activeIndex].description ? (
            <div className="px-3 py-2 bg-black rounded-bottom text-white">
                <h3 className="text-center fw-bold">{slides[activeIndex].heading}</h3>
                <p className="text-center">{slides[activeIndex].description}</p>
            </div>) : ("")}
    </>);
}

export default Carousel;
