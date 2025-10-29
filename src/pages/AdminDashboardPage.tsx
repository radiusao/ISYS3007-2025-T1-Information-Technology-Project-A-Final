/**
 * Admin dashboard page component providing a tabbed interface for managing all aspects of The Farm application.
 * Serves as the main hub for administrative tasks including tours, events, makers/venues, users, and geographical areas.
 * Implements authentication protection, tab-based navigation with a responsive sidebar, and coordinated form management
 * through component refs. Features dynamic content rendering based on active tab selection and centralized logout functionality.
 *
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 7/6/25
 * @remarks Requires authentication and redirects unauthorized users to login page
 * @see ../components/admin/TourManagement, ../components/admin/EventManagement, ../components/admin/TenantManagement
 */

import {useEffect, useRef, useState} from "react";
import {useNavigate} from "react-router-dom";
import {getCurrentUser, isAuthenticated, logout} from "../utils/auth";
import UserManagement from "../components/admin/UserManagement";
import TenantManagement, {TenantManagementRef,} from "../components/admin/TenantManagement";
import EventManagement, {EventManagementRef,} from "../components/admin/EventManagement";
import TourManagement, {TourManagementRef,} from "../components/admin/TourManagement";
import GeoJSONManagement, {GeoJSONManagementRef} from "../components/admin/GeoJSONManagement";

/**
 * Represents the Admin Dashboard Page component.
 *
 * @remarks
 * This component is the main administrative dashboard for managing various entities such as
 * tours, events, makers, users, and areas. It supports navigation between different management tabs
 * and integrates with specific subcomponents for each entity.
 *
 * It handles authentication, navigation, and provides functionality to add new entities
 * based on the active tab.
 *
 * @component
 * @returns {JSX.Element} The rendered Admin Dashboard Page.
 */
const AdminDashboardPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState("tours");
    const navigate = useNavigate();

    // Create refs for each management component
    const tenantManagementRef = useRef<TenantManagementRef>(null);
    const tourManagementRef = useRef<TourManagementRef>(null);
    const eventManagementRef = useRef<EventManagementRef>(null);
    const geoJsonManagementRef = useRef<GeoJSONManagementRef>(null);

    // Check authentication on component mount
    useEffect(() => {
        if (!isAuthenticated()) {
            navigate("/admin/login");
        }
    }, [navigate]);

    const handleLogout = () => {
        logout();
        navigate("/admin/login");
    };

    // Handle add new button click
    const handleAddNewClick = () => {
        switch (activeTab) {
            case "makers":
                tenantManagementRef.current?.showAddForm();
                break;
            case "tours":
                tourManagementRef.current?.showAddForm();
                break;
            case "events":
                eventManagementRef.current?.showAddForm();
                break;
            default:
                console.log("Add new not implemented for this tab");
        }
    };


    const user = getCurrentUser();

    return (<div className="container-fluid">
            <div className="row">
                {/* Sidebar */}
                <div className="col-md-3 col-lg-2 d-md-block bg-light sidebar px-0">
                    <div className="position-sticky pt-3">
                        <div className="p-3 text-center border-bottom">
                            <h5>The Farm Admin</h5>
                            <p className="text-muted small mb-0">
                                {user?.name} ({user?.role})
                            </p>
                        </div>
                        <ul className="nav flex-column">
                            <li className="nav-item">
                                <button
                                    type="button"
                                    className={`nav-link btn btn-link text-start w-100 ${activeTab === "tours" ? "active" : ""}`}
                                    onClick={() => setActiveTab("tours")}
                                >
                                    <i className="bi bi-map me-2"/>
                                    Tours
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    type="button"
                                    className={`nav-link btn btn-link text-start w-100 ${activeTab === "events" ? "active" : ""}`}
                                    onClick={() => setActiveTab("events")}
                                >
                                    <i className="bi bi-calendar-event me-2"/>
                                    Events
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    type="button"
                                    className={`nav-link btn btn-link text-start w-100 ${activeTab === "makers" ? "active" : ""}`}
                                    onClick={() => setActiveTab("makers")}
                                >
                                    <i className="bi bi-shop me-2"/>
                                    Makers & Venues
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    type="button"
                                    className={`nav-link btn btn-link text-start w-100 ${activeTab === "users" ? "active" : ""}`}
                                    onClick={() => setActiveTab("users")}
                                >
                                    <i className="bi bi-people me-2"/>
                                    Users
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    type="button"
                                    className={`nav-link btn btn-link text-start w-100 ${activeTab === "areas" ? "active" : ""}`}
                                    onClick={() => setActiveTab("areas")}
                                >
                                    <i className="bi bi-geo me-2"/>
                                    Areas & Boundaries
                                </button>
                            </li>
                            <li className="nav-item mt-4">
                                <button
                                    type="button"
                                    className="nav-link btn btn-link text-start w-100 text-danger"
                                    onClick={handleLogout}
                                >
                                    <i className="bi bi-box-arrow-right me-2"/>
                                    Logout
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Main content */}
                <div className="col-md-9 col-lg-10 ms-sm-auto px-md-4 py-4">
                    {/* Content header */}
                    <div
                        className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                        <h1 className="h2">
                            {activeTab === "tours" && "Tours Management"}
                            {activeTab === "events" && "Events Management"}
                            {activeTab === "makers" && "Makers & Venues Management"}
                            {activeTab === "users" && "Users Management"}
                            {activeTab === "areas" && "Areas & Boundaries Management"}
                        </h1>

                        {/* Add New button - only show for tabs that support it */}
                        {(activeTab !== "users" && activeTab !== "areas") && (<div className="btn-toolbar mb-2 mb-md-0">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-primary"
                                    onClick={handleAddNewClick}
                                >
                                    <i className="bi bi-plus-circle me-1"/>
                                    {activeTab === "areas" ? "Add New Area" : `Add New ${activeTab.slice(0, -1)}`}
                                </button>
                            </div>)}
                    </div>

                    {/* Tab content with refs */}
                    <div className="tab-content">
                        {activeTab === "tours" && (<TourManagement ref={tourManagementRef}/>)}

                        {activeTab === "events" && (<EventManagement ref={eventManagementRef}/>)}

                        {activeTab === "makers" && (<TenantManagement ref={tenantManagementRef}/>)}

                        {activeTab === "users" && <UserManagement/>}

                        {activeTab === "areas" && (<GeoJSONManagement ref={geoJsonManagementRef}/>)}
                    </div>
                </div>
            </div>
        </div>);
};

export default AdminDashboardPage;
