/**
 * About page component for The Farm Byron Bay website displaying comprehensive
 * information about the farm's mission, story, team, and community engagement.
 *
 * This page serves as the primary informational hub for visitors, featuring sections
 * on the farm's mission and vision, founding story, core values (Grow, Feed, Educate,
 * Give Back), team member profiles, sustainability initiatives, and interactive elements
 * including an embedded map and FAQ accordion. The component integrates multiple reusable
 * UI components and provides comprehensive information about the farm's 80-acre property
 * and commitment to sustainable agriculture.
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 4/6/25
 * @remarks Uses Bootstrap styling and React Router for navigation links
 * @see Navbar, Footer, Jumbotron, Carousel components for related UI elements
 */

import Jumbotron from "../components/ui/Jumbotron";
import Carousel from "../components/ui/Carousel";
import Navbar from "../components/navbar/Navbar";
import styles from "../components/CustomStyling.module.css";
import Footer from "../components/navbar/Footer";
import {Link} from "react-router-dom";
import {useEffect, useRef, useState } from "react";


/**
 * Represents a collection of slides for the farm gallery.
 *
 * Each slide contains:
 * - An image URL pointing to the slide image.
 * - Alt text describing the image content for accessibility.
 * - A heading that serves as the title for the slide.
 * - A description providing additional context about the slide content.
 *
 * @type {Array<Object>}
 * @property {string} imageUrl - The URL of the image associated with the slide.
 * @property {string} altText - Descriptive text for the image, used for accessibility.
 * @property {string} heading - The title or main heading of the slide.
 * @*/
const farmGallerySlides = [{
    imageUrl: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1541546108515-0U6GE4G62F3JFNXB6VMW/IMG_3944+copy.jpg",
    altText: "Farm landscape view",
    heading: "Our Beautiful Landscape",
    description: "80 acres of diverse agricultural land nestled in the Byron Bay hinterland.",
}, {
    imageUrl: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524541674896-5R0COGPS8JV0OGGZHN17/the+farm+byron+bay+33.jpg?format=2500w",
    altText: "Sustainable farming practices",
    heading: "Sustainable Farming",
    description: "We use regenerative agricultural practices that work with nature to build soil health.",
}, {
    imageUrl: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1647229260544-E9VCKG3M6CR8P5MKRSYY/The%2BFarm_Melissa%2BButters_DSC_4219.jpg?format=750w",
    altText: "Farm fresh produce",
    heading: "Farm to Table",
    description: "We grow and produce food that is served and sold right here on the property.",
}, {
    imageUrl: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/86e51539-f4fe-4df4-bcf9-a3b2401148a9/02_Poppy-and-Fern_Flower-school_Mia-Forrest.jpeg?format=2500w",
    altText: "Educational workshops",
    heading: "Education & Community",
    description: "We offer workshops and tours to share our knowledge and connect with our community.",
},];

/**
 * Represents the list of team members working at The Farm.
 *
 * @remarks
 * Each team member object contains details such as name, title, biography, and image URL.
 *
 * @see https://squarespace.com for image URL source.
 */
const teamMembers = [{
    name: "Tom Lane",
    title: "Founder",
    bio: "Tom had a vision to create a working farm that would grow, feed, and educate its community. His passion for sustainable agriculture and community building laid the foundation for The Farm.",
    image: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524538014129-ZSK8NZOWU9ELPT63CCUO/image-asset.jpeg",
}, {
    name: "Emma Lane",
    title: "Co-Founder",
    bio: "Emma brings her expertise in design and aesthetics to The Farm. She's passionate about creating beautiful spaces that connect people to the land and each other.",
    image: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524538014129-ZSK8NZOWU9ELPT63CCUO/image-asset.jpeg",
}, {
    name: "Sarah Wilson",
    title: "Farm Manager",
    bio: "With over 15 years of experience in sustainable agriculture, Sarah oversees all aspects of The Farm's day-to-day operations, ensuring our practices align with our core values.",
    image: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524538014129-ZSK8NZOWU9ELPT63CCUO/image-asset.jpeg",
},];

/**
 * Represents the core values of the organization, including their title, description, and associated icon.
 */
const coreValues = [{
    title: "Grow",
    description: "We grow food sustainably using regenerative farming practices that improve soil health, increase biodiversity, and minimize environmental impact.",
    icon: "bi-flower1",
}, {
    title: "Feed",
    description: "We feed our community with nutritious, local food produced on the farm or sourced from nearby ethical producers who share our values.",
    icon: "bi-egg-fried",
}, {
    title: "Educate",
    description: "We educate through hands-on experiences, workshops, and guided tours that connect people to the source of their food and sustainable farming practices.",
    icon: "bi-book",
}, {
    title: "Give Back",
    description: "We give back to the land and community by supporting local organizations, practicing environmental stewardship, and providing space for community gatherings.",
    icon: "bi-heart",
},];

/**
 * Renders the AboutPage component, which provides detailed information
 * about "The Farm," including its mission, story, core values, team,
 * gallery, and sustainability initiatives.
 *
 * @returns A React element representing the AboutPage layout.
 * @remarks The AboutPage component integrates various sections such as
 * the mission, story, team members, and sustainability efforts to showcase
 * the values and community aspects of "The Farm*/
function AboutPage() {

    const mapRef = useRef<HTMLDivElement | null>(null);
    const [showJumpBtn, setShowJumpBtn] = useState(true);

    useEffect(() => {
        const observer = new window.IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                setShowJumpBtn(false);
            } else {
                setShowJumpBtn(true);
            }
        }, {
            root: null, threshold: 0.2,
        });
        if (mapRef.current) {
            observer.observe(mapRef.current);
        }
        return () => {
            if (mapRef.current) observer.unobserve(mapRef.current);
        };
    }, []);

    return (<>
        <style>
            {`html { scroll-behavior: smooth; }`}
        </style>
        <Navbar/>
        <Jumbotron
            title="About The Farm"
            height="50vh"
            backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1541546108515-0U6GE4G62F3JFNXB6VMW/IMG_3944+copy.jpg"
        />
        <div className="container my-4">
            <div className="card border-0 shadow-sm bg-fields text-cream">
                <div className="card-body py-3">
                    <h5 className="mb-3 text-center" style={{ letterSpacing: "0.05em" }}>On this page</h5>
                    <ul className="aboutTocGrid list-unstyled mb-0">
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#mission">Mission & Vision</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#story">Our Story</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#core-values">Core Values</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#gallery">Gallery</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#team">Team</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#sustainability">Sustainability</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#journey">Our Journey</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#faq">FAQ</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#get-involved">Get Involved</a>
                        </li>
                        <li className="nav-item btn btn-dark aboutTocBtn">
                            <a className="nav-link text-cream" href="#about-map-section">Find Us</a>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

        <div className="container my-5">
            {/* Mission & Vision */}
            <div id="mission" className="row mb-5 align-items-center">
                <div className="col-lg-6">
                    <h2 className={`${styles.display_1} mb-4`}>Our Mission & Vision</h2>
                    <p className="lead mb-4">
                        The Farm is a place where people can experience a working farm
                        that grows, feeds, and educates its community, sharing our journey
                        towards a more sustainable future.
                    </p>
                    <p>
                        We believe in the importance of real food - food that is grown
                        with love and care, without harmful chemicals or pesticides. Our
                        vision is to create a sustainable and diverse farm where people
                        can connect with their food, learn about traditional farming
                        practices, and experience the joy of eating fresh, seasonal
                        produce.
                    </p>
                    <p>
                        We are committed to the four pillars that guide everything we do:
                        Grow, Feed, Educate, and Give Back. These principles shape our
                        farming practices, our relationship with the community, and our
                        vision for the future.
                    </p>
                </div>
                <div className="col-lg-6">
                    <img
                        src="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524538014129-ZSK8NZOWU9ELPT63CCUO/image-asset.jpeg"
                        alt="The Farm Byron Bay"
                        className="img-fluid rounded shadow-sm"
                    />
                </div>
            </div>

            {/* Our Story */}
            <div id="story" className="mb-5 py-5">
                <div className="row ">
                    <div className="col-lg-12 ">
                        <div className="card border-0 bg-fields text-cream shadow-sm">
                            <div className="card-body p-4 p-md-5">
                                <h2 className={`${styles.display_2} text-center mb-5`}>
                                    Our Story
                                </h2>

                                <p>
                                    The story of The Farm began in 2013 when Tom and Emma Lane
                                    purchased 80 acres of land just outside of Byron Bay. Having
                                    moved from Sydney with their young family, they were driven
                                    by a desire to reconnect with the land and provide their
                                    children with an understanding of where food comes from.
                                </p>
                                <p>
                                    What started as a family project quickly evolved into a
                                    vision for a community farm that would showcase sustainable
                                    agriculture and support local food production. The Lanes
                                    wanted to create a place where people could experience a
                                    working farm, enjoy farm-fresh food, and learn about
                                    sustainable practices.
                                </p>
                                <p>
                                    In March 2015, The Farm officially opened its gates to the
                                    public. Since then, it has grown into a thriving community
                                    of farmers, producers, and educators who share a commitment
                                    to growing and producing food using traditional farming
                                    practices that are both sustainable and regenerative.
                                </p>
                                <p>
                                    Today, The Farm is home to a diverse range of enterprises
                                    including Three Blue Ducks restaurant, The Bread Social
                                    bakery, and various small-scale producers. It also hosts
                                    educational workshops, guided tours, and community events
                                    that aim to inspire and educate visitors about the
                                    importance of sustainable food systems.
                                </p>
                                <p className="mb-0">
                                    As we look to the future, we remain committed to our
                                    founding principles and continue to explore new ways to
                                    grow, feed, educate, and give back to our community.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Core Values */}
            <div id="core-values" className="mb-5 py-5">
                <div className="container">
                    <h2 className={`${styles.display_2} text-center mb-5`}>
                        Our Core Values
                    </h2>
                    <div className="row g-4">
                        {coreValues.map((value, index) => (<div className="col-md-6 col-lg-3" key={index}>
                            <div className="card h-100 border-0  bg-fields text-cream text-center shadow-sm">
                                <div className="card-body p-4">
                                    <div className="display-1 mb-3">
                                        <i className={`bi ${value.icon}`}></i>
                                    </div>
                                    <h3 className={styles.display_2}>{value.title}</h3>
                                    <p className="card-text">{value.description}</p>
                                </div>
                            </div>
                        </div>))}
                    </div>
                </div>
            </div>

            {/* Farm Gallery */}
            <div id="gallery" className="mb-5">
                <h2 className={`${styles.display_2} text-center mb-4`}>
                    The Farm Gallery
                </h2>
                <p className="text-center mb-4">
                    Take a visual tour through our beautiful 80-acre property
                </p>
                <Carousel id="farmGallery" slides={farmGallerySlides}/>
            </div>

            {/* Meet the Team */}
            <div id="team" className="mb-5">
                <h2 className={`${styles.display_2} text-center mb-5`}>
                    Meet Our Team
                </h2>
                <div className="row g-4">
                    {teamMembers.map((member, index) => (<div className="col-md-4" key={index}>
                        <div className="card h-100 bg-fields text-cream border-0 shadow-sm">
                            <img
                                src={member.image}
                                className="card-img-top"
                                alt={member.name}
                                style={{height: "250px", objectFit: "cover"}}
                            />
                            <div className="card-body text-center">
                                <h5 className="card-title text-center fw-bold">
                                    {member.name}
                                </h5>
                                <p className="text-muted">{member.title}</p>
                                <p className="card-text">{member.bio}</p>
                            </div>
                        </div>
                    </div>))}
                </div>
            </div>

            {/* Sustainability Initiatives */}
            <div id="sustainability" className="bg-fields text-cream p-5 rounded shadow-sm mb-5">
                <h2 className={`${styles.display_2} mb-4`}>
                    Our Sustainability Initiatives
                </h2>
                <div className="row">
                    <div className={`${styles.border_sm_bottom} col-lg-6`}>
                        <ul className="list-group  list-group-flush">
                            <li className="list-group-item text-cream  bg-transparent">
                                <i className="bi bi-check-circle-fill text-black me-2"></i>
                                <strong>Regenerative Agriculture:</strong> We use practices
                                like cover cropping, minimal tillage, and rotational grazing
                                to build soil health and sequester carbon.
                            </li>
                            <li className="list-group-item text-cream bg-transparent">
                                <i className="bi bi-check-circle-fill text-black me-2"></i>
                                <strong>Water Conservation:</strong> Our irrigation systems
                                are designed to minimize water usage, and we collect rainwater
                                for use on the farm.
                            </li>
                            <li className="list-group-item text-cream bg-transparent">
                                <i className="bi bi-check-circle-fill text-black me-2"></i>
                                <strong>Biodiversity:</strong> We maintain habitat areas for
                                native wildlife, plant diverse crops, and avoid monocultures.
                            </li>
                            {}
                        </ul>
                    </div>
                    <div className="col-lg-6">
                        <ul className="list-group list-group-flush">
                            <li className="list-group-item text-cream bg-transparent">
                                <i className="bi bi-check-circle-fill text-black me-2"></i>
                                <strong>Waste Reduction:</strong> We compost food waste,
                                minimize single-use plastics, and focus on reusable and
                                recyclable materials.
                            </li>
                            <li className="list-group-item text-cream bg-transparent">
                                <i className="bi bi-check-circle-fill text-black me-2"></i>
                                <strong>Renewable Energy:</strong> Solar panels provide energy
                                for our facilities, reducing our carbon footprint.
                            </li>
                            <li className="list-group-item text-cream bg-transparent">
                                <i className="bi bi-check-circle-fill text-black me-2"></i>
                                <strong>Local Sourcing:</strong> We prioritize local suppliers
                                and materials to support our community and reduce
                                transportation emissions.
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Timeline Section */}
            <div id="journey" className="mb-5">
                <h2 className={`${styles.display_2} text-center mb-5`}>
                    Our Journey
                </h2>
                <div className="position-relative py-4">
                    {/* Timeline line */}
                    <div
                        className="position-absolute top-0 bottom-0 start-50 translate-middle-x"
                        style={{width: "2px", backgroundColor: "#dee2e6"}}
                    ></div>

                    {/* Timeline items */}
                    <div className="container">
                        <div className="row g-5">
                            <div className="col-md-6 offset-md-6">
                                <div className="card border shadow">
                                    <div className="card-body">
                                        <h5 className="card-title text-center fw-bold">2013</h5>
                                        <p className="card-text">
                                            The Lane family purchases 80 acres of land outside Byron
                                            Bay with a vision to create a sustainable working farm.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 position-relative">
                                <div className="card border shadow">
                                    <div className="card-body">
                                        <h5 className="card-title text-center fw-bold">2014</h5>
                                        <p className="card-text">
                                            Planning and development begins, with the first
                                            plantings in the market garden and animal paddocks
                                            established.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 offset-md-6 position-relative">
                                <div className="card border shadow">
                                    <div className="card-body">
                                        <h5 className="card-title text-center fw-bold">2015</h5>
                                        <p className="card-text">
                                            The Farm officially opens to the public, featuring Three
                                            Blue Ducks restaurant and The Bread Social bakery.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 position-relative">
                                <div className="card border shadow">
                                    <div className="card-body">
                                        <h5 className="card-title text-center fw-bold">2018</h5>
                                        <p className="card-text">
                                            Educational programs expand with the introduction of
                                            school tours and workshops for all ages.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 offset-md-6 position-relative">
                                <div className="card border shadow">
                                    <div className="card-body">
                                        <h5 className="card-title text-center fw-bold">2022</h5>
                                        <p className="card-text">
                                            The Farm celebrates its commitment to sustainability
                                            with the installation of solar panels and expanded water
                                            conservation initiatives.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 position-relative">
                                <div className="card border shadow">
                                    <div className="card-body">
                                        <h5 className="card-title text-center fw-bold">Today</h5>
                                        <p className="card-text">
                                            The Farm continues to evolve, with new initiatives and
                                            partnerships that strengthen our commitment to
                                            sustainable agriculture and community education.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div id="faq" className="mb-5">
                <h2 className={`${styles.display_2} text-center mb-5`}>
                    Frequently Asked Questions
                </h2>
                <div className="row">
                    <div className="col-lg-10 mx-auto">
                        <div className="accordion" id="farmFAQ">
                            <div className="accordion-item border-0 mb-3 shadow-sm">
                                <h2 className="accordion-header">
                                    <button
                                        className="accordion-button"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#faq1"
                                    >
                                        What are The Farm's opening hours?
                                    </button>
                                </h2>
                                <div
                                    id="faq1"
                                    className="accordion-collapse collapse show"
                                    data-bs-parent="#farmFAQ"
                                >
                                    <div className="accordion-body">
                                        The Farm grounds are open daily from 7am to 5pm.
                                        Individual businesses (Three Blue Ducks, The Bread Social,
                                        etc.) have their own operating hours which can be found on
                                        our Businesses page.
                                    </div>
                                </div>
                            </div>
                            <div className="accordion-item border-0 mb-3 shadow-sm">
                                <h2 className="accordion-header">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#faq2"
                                    >
                                        Is there an entrance fee to visit The Farm?
                                    </button>
                                </h2>
                                <div
                                    id="faq2"
                                    className="accordion-collapse collapse"
                                    data-bs-parent="#farmFAQ"
                                >
                                    <div className="accordion-body">
                                        No, there is no entrance fee to visit The Farm. You're
                                        welcome to explore the grounds, visit the animals, and
                                        shop at our businesses free of charge. Guided tours,
                                        workshops, and special events may have associated costs.
                                    </div>
                                </div>
                            </div>
                            <div className="accordion-item border-0 mb-3 shadow-sm">
                                <h2 className="accordion-header">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#faq3"
                                    >
                                        Do I need to book in advance to visit?
                                    </button>
                                </h2>
                                <div
                                    id="faq3"
                                    className="accordion-collapse collapse"
                                    data-bs-parent="#farmFAQ"
                                >
                                    <div className="accordion-body">
                                        No booking is required for general visits to The Farm.
                                        However, we recommend making reservations for dining at
                                        Three Blue Ducks, especially during weekends and holidays.
                                        Guided tours and workshops also require advance booking.
                                    </div>
                                </div>
                            </div>
                            <div className="accordion-item border-0 mb-3 shadow-sm">
                                <h2 className="accordion-header">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#faq4"
                                    >
                                        Are pets allowed at The Farm?
                                    </button>
                                </h2>
                                <div
                                    id="faq4"
                                    className="accordion-collapse collapse"
                                    data-bs-parent="#farmFAQ"
                                >
                                    <div className="accordion-body">
                                        For the safety of our farm animals and in compliance with
                                        food safety regulations, we do not allow pets on The Farm.
                                        Service animals are the only exception to this policy.
                                    </div>
                                </div>
                            </div>
                            <div className="accordion-item border-0 mb-3 shadow-sm">
                                <h2 className="accordion-header">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#faq5"
                                    >
                                        How can I get to The Farm?
                                    </button>
                                </h2>
                                <div
                                    id="faq5"
                                    className="accordion-collapse collapse"
                                    data-bs-parent="#farmFAQ"
                                >
                                    <div className="accordion-body">
                                        The Farm is located at 11 Ewingsdale Road, Ewingsdale NSW
                                        2481, just a 5-minute drive from Byron Bay. There is ample
                                        free parking on-site. Public transport options are
                                        limited, but taxis and ride-sharing services are readily
                                        available from Byron Bay.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Get Involved */}
            <div id="get-involved" className="text-center mb-5">
                <h2 className={`${styles.display_2} mb-4`}>Get Involved</h2>
                <p className="lead mb-4">
                    Whether you're a visitor, volunteer, or potential partner, there are
                    many ways to become part of The Farm community.
                </p>
                <div className="row g-4 justify-content-center">
                    <div className="col-md-4">
                        <div className="card h-100 border-0 shadow-sm">
                            <div className="card-body p-4">
                                <div className="display-4 mb-3">
                                    <i className="bi bi-calendar-event"></i>
                                </div>
                                <h4>Visit Us</h4>
                                <p>
                                    Come experience The Farm firsthand. Take a guided tour, dine
                                    at our restaurant, or shop at our produce store.
                                </p>
                                <Link
                                    to={"https://thefarm.com.au/planyourvisit"}
                                    style={{textDecoration: "none"}}
                                >
                                    <button className="btn btn-dark">Plan Your Visit</button>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card h-100 border-0 shadow-sm">
                            <div className="card-body p-4">
                                <div className="display-4 mb-3">
                                    <i className="bi bi-people"></i>
                                </div>
                                <h4>Volunteer/Careers</h4>
                                <p>
                                    Join us at the farm and contribute to the growth and
                                    development of The Farm while learning valuable skills.
                                </p>
                                <Link
                                    to={"https://thefarm.com.au/careers"}
                                    style={{textDecoration: "none"}}
                                >
                                    <button className="btn btn-dark">Apply Now</button>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card h-100 border-0 shadow-sm">
                            <div className="card-body p-4">
                                <div className="display-4 mb-3">
                                    <i className="bi bi-building"></i>
                                </div>
                                <h4>Partner With Us</h4>
                                <p>
                                    Explore business opportunities and partnerships that align
                                    with our mission of sustainability and community engagement.
                                </p>
                                <Link
                                    to={"mailto:info@thefarm.com.au"}
                                    style={{textDecoration: "none"}}
                                >
                                    <button className={`btn btn-dark`}>Contact Us</button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Map */}
            <div ref={mapRef} id="about-map-section" className="card border-0 shadow-sm mb-5">
                <div className="card-body p-0">
                    <div className="row g-0">
                        <div className="col-md-4 p-4">
                            <h3 className={`${styles.display_2} mb-3`}>Find Us</h3>
                            <p className="mb-4">
                                The Farm is located just a few minutes from Byron Bay. We're
                                easily accessible by car, with ample free parking available
                                on-site.
                            </p>
                            <p>
                                <strong>Address:</strong>
                                <br/>
                                11 Ewingsdale Road
                                <br/>
                                Ewingsdale NSW 2481
                                <br/>
                                Australia
                            </p>
                            <Link
                                style={{textDecoration: "none"}}
                                to={"https://goo.gl/maps/1TkT3d58xcKWgp7F6"}
                            >
                                <button className={`btn btn-dark`}>
                                    Get Directions
                                    <i className="bi bi-box-arrow-up-right ms-2"></i>
                                </button>
                            </Link>
                        </div>
                        <div className="col-md-8">
                            <div className="ratio ratio-16x9">
                                <iframe
                                    title={"The Farm Byron Bay - Google Maps"}
                                    src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3893917.7439862066!2d153.248291!3d-27.8682166!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b90899547c96aa9%3A0x3746ccd0481dd6aa!2sThe%20Farm%20Byron%20Bay!5e1!3m2!1sen!2sau!4v1743852062026!5m2!1sen!2sau"
                                    style={{border: "0"}}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>


        {/* Floating Jump-to-Map Button */}
        {showJumpBtn && (<button
            onClick={() => {
                document.getElementById("about-map-section")?.scrollIntoView({behavior: "smooth"});
            }}
            style={{
                position: "fixed",
                bottom: "2rem",
                right: "2rem",
                zIndex: 1050,
                borderRadius: "50%",
                width: "56px",
                height: "56px",
                background: "#212529",
                color: "#fff",
                border: "none",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "2rem",
                cursor: "pointer",
            }}
            aria-label="Jump to map"
        >
            <i className="bi bi-geo-alt-fill"></i>
        </button>)}
        <Footer/>
    </>);
}

export default AboutPage;
