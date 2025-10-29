import { useState, useEffect } from "react";
import { fetchFromAPI } from "../utils/apiUtils";
import Jumbotron from "../components/ui/Jumbotron";
import TenantBox from "../components/ui/TenantBox";
import Navbar from "../components/navbar/Navbar";
import styles from "../components/CustomStyling.module.css";
import Footer from "../components/navbar/Footer.tsx";
import { useGeoJSON } from "../utils/useGeoJSON.ts";

// Define Tenant type based on our Prisma schema
interface Tenant {
  id: string;
  tenantName: string;
  tenantLogo: string;
  category: string;
  location: string;
  isVenue: boolean;
  businessHours: string;
  phone: string;
  website: string;
  description: string;
  backgroundImage: string;
  featured: boolean;
  url: string;
}

// Define Zone Maker type from GeoJSON
interface ZoneMaker {
  id: string;
  name: string;
  properties: {
    name: string;
    type: string;
    description: string;
    hasMakerPage: boolean;
    makerPageData?: {
      tenantLogo: string;
      category: string;
      location: string;
      businessHours: string;
      phone: string;
      website: string;
      backgroundImage: string;
      featured: boolean;
      url: string;
    };
  };
}

// Tenant categories for filtering
const categories = [
  { value: "None", label: "None" },
  { value: "Food", label: "Food" },
  { value: "Retail", label: "Retail" },
  { value: "Services", label: "Services" },
  { value: "Activities", label: "Activities" },
  { value: "Venue", label: "Venue" },
  { value: "Info Point", label: "Info Point" },
  { value: "Paddock", label: "Paddock" },
];

function TenantPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [zoneMakers, setZoneMakers] = useState<ZoneMaker[]>([]);
  const [featuredTenants, setFeaturedTenants] = useState<Tenant[]>([]);
  const [venues, setVenues] = useState<Tenant[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { geoJsonData, isLoading: isLoadingGeoJSON } = useGeoJSON();

  // Fetch tenants and zone makers from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch regular tenants
        const tenantsData = await fetchFromAPI<Tenant[]>("tenants");
        setTenants(tenantsData);

        // Fetch zone makers from GeoJSON
              if (!isLoadingGeoJSON && geoJsonData) {

         try {
          console.log("GeoJSON data available:", !!geoJsonData);
          if (geoJsonData.features) {
            console.log("Total GeoJSON features:", geoJsonData.features.length);
            
            // Log features with hasMakerPage property
            const featuresWithMakerPageProp = geoJsonData.features.filter(
              (feature: any) => 'hasMakerPage' in (feature.properties || {})
            );
            console.log("Features with hasMakerPage property:", featuresWithMakerPageProp.length);
            
            // Log features with hasMakerPage=true
            const featuresWithMakerPage = geoJsonData.features.filter(
              (feature: any) => feature.properties?.hasMakerPage === true
            );
            console.log("Features with hasMakerPage=true:", featuresWithMakerPage.length);
            
            const makersFeatures = featuresWithMakerPage;
            
            console.log("Features selected as makers:", makersFeatures.length);

            const makers = makersFeatures.map((feature: any) => ({
              id:
                feature.id ||
                feature.properties?.name ||
                Math.random().toString(36).substr(2, 9),
              name: feature.properties?.name || "Unnamed Maker",
              properties: feature.properties
            }));

            console.log("Zone makers processed:", makers.length);
            if (makers.length > 0) {
              console.log(
                "Sample zone maker:",
                JSON.stringify(makers[0], null, 2)
              );
            }

            setZoneMakers(makers);
          }
        } catch (geoError) {
          console.error("Error processing GeoJSON:", geoError);
        }
      } else {
        console.log("GeoJSON data still loading or unavailable");
      }

      // Filter featured tenants and venues
      const featured = tenantsData.filter(
        (tenant: Tenant) => tenant.featured && !tenant.isVenue
      );
      const venueList = tenantsData.filter(
        (tenant: Tenant) => tenant.isVenue
      );
      setFeaturedTenants(featured);
      setVenues(venueList);

      setIsLoading(false);
    } catch (err) {
      console.error("Error fetching makers:", err);
      setError("Failed to load makers. Please try again later.");
      setIsLoading(false);
    }
  };

  fetchData();
}, [geoJsonData, isLoadingGeoJSON]);

  // Combine tenants and zone makers for filtering (excluding venues from main listing)
  const regularMakers = tenants.filter((tenant) => !tenant.isVenue);
  const mappedZoneMakers = zoneMakers.map((maker) => ({
    id: maker.id,
    tenantName: maker.properties.name,
    tenantLogo:
      maker.properties.makerPageData?.tenantLogo || "/src/assets/logo.png",
    category: maker.properties.makerPageData?.category || "Zone Maker",
    location: maker.properties.makerPageData?.location || "",
    isVenue: false,
    businessHours: maker.properties.makerPageData?.businessHours || "",
    phone: maker.properties.makerPageData?.phone || "",
    website: maker.properties.makerPageData?.website || "",
    description: maker.properties.description || "",
    backgroundImage:
      maker.properties.makerPageData?.backgroundImage ||
      "/src/assets/default_backgroundimage.JPG",
    featured: maker.properties.makerPageData?.featured || false,
    url: maker.properties.makerPageData?.url || maker.id,
  }));

  console.log("Regular makers (non-venues):", regularMakers.length);
  console.log("Mapped zone makers:", mappedZoneMakers.length);

  const allMakers = [...regularMakers, ...mappedZoneMakers];
  console.log("Total combined makers:", allMakers.length);

  // Filter makers based on selected category and search term
  const filteredTenants = allMakers.filter((maker) => {
    const matchesCategory =
      selectedCategory === "all" || maker.category === selectedCategory;
    const matchesSearch =
      maker.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      maker.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  console.log("Filtered tenants:", filteredTenants.length);
  console.log("Selected category:", selectedCategory);

  // Loading state
  if (isLoading || isLoadingGeoJSON) {
    return (
      <>
        <Navbar />
        <div className="container mt-5 pt-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading makers...</p>
        </div>
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <Navbar />
        <div className="container mt-5 pt-5 text-center">
          <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
          </div>
          <button
            className="btn btn-primary mt-3"
            type="button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Jumbotron
        title="Our Makers"
        height="40vh"
        backgroundImage="https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524541674896-5R0COGPS8JV0OGGZHN17/the+farm+byron+bay+33.jpg?format=2500w"
      />

      <div className="container mt-5 mb-5">
        <div className="row mb-5">
          <div className="col-lg-8">
            <h2 className={styles.display_2}>Discover Our Farm Community</h2>
            <p className="lead mb-4">
              The Farm is home to a diverse community of independent makers that
              share our values of sustainability and quality. From farm-to-table
              dining to artisanal products, discover what makes each of our
              tenants special.
            </p>
          </div>
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-3">Find a Maker</h5>
                <div className="input-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search makers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <button className={`btn ${styles.bg_primary}`} type="button">
                    <i className="bi bi-search"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Featured tenants section */}
        {featuredTenants.length > 0 && (
          <div className="mb-5">
            <h3 className={`${styles.display_2} mb-4`}>Featured Makers</h3>
            <div className="row row-cols-1 row-cols-lg-2 g-4">
              {featuredTenants.map((tenant) => (
                <div className="col d-flex" key={tenant.id}>
                  <TenantBox
                    tenantName={tenant.tenantName}
                    tenantLogo={tenant.tenantLogo}
                    category={tenant.category}
                    location={tenant.location}
                    url={tenant.url}
                    businessHours={tenant.businessHours}
                    backgroundImage={tenant.backgroundImage}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category filter */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap mb-3">
            <h3 className={styles.display_2}>All Makers</h3>
            <div className="d-flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  className={`btn btn-outline-secondary ${
                    selectedCategory === category.value
                      ? styles.bg_primary
                      : "btn-outline-secondary"
                  }`}
                  onClick={() => setSelectedCategory(category.value)}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tenants listing */}
        <div className="row row-cols-1 row-cols-md-2 g-4 mb-5">
          {filteredTenants.length > 0 ? (
            filteredTenants.map((tenant) => (
              <div className="col d-flex" key={tenant.id}>
                <TenantBox
                  tenantName={tenant.tenantName}
                  tenantLogo={tenant.tenantLogo}
                  category={tenant.category}
                  location={tenant.location}
                  url={tenant.url}
                  businessHours={tenant.businessHours}
                  backgroundImage={tenant.backgroundImage}
                />
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-5 w-100">
              <h4>No makers found matching your criteria</h4>
              <p>Try adjusting your search or category filter</p>
              <button
                className="btn btn-outline-secondary mt-3"
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchTerm("");
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Venues section */}
        {venues.length > 0 && (
          <div className="mb-5">
            <h3 className={`${styles.display_2} mb-4`}>Venues for Hire</h3>
            <p className="lead mb-4">
              Looking for the perfect venue for your next event? Our beautiful
              spaces are available for hire, offering stunning settings for
              weddings, corporate events, and special celebrations.
            </p>
            <div className="row row-cols-1 row-cols-lg-2 g-4">
              {venues.map((venue) =>
                venue.category != "Info Point" ? (
                  <div className="col d-flex" key={venue.id}>
                    <TenantBox
                      tenantName={venue.tenantName}
                      tenantLogo={venue.tenantLogo}
                      category="Venue for Hire"
                      location={venue.location}
                      url={venue.url}
                      businessHours={venue.businessHours}
                      backgroundImage={venue.backgroundImage}
                    />
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {/* Leasing information */}
        <div className="card border-0 shadow-sm bg-light">
          <div className="card-body p-4">
            <div className="row align-items-center">
              <div className="col-lg-8">
                <h3 className={`${styles.display_2} mb-3`}>
                  Interested in Joining Our Community?
                </h3>
                <p className="mb-0">
                  The Farm is always looking for passionate businesses that
                  align with our values of sustainability, quality, and
                  community. If you're interested in leasing opportunities,
                  please contact our team for more information.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
                <a
                  href="mailto:leasing@thefarm.com.au"
                  className={`btn btn-lg ${styles.bg_primary}`}
                >
                  Leasing Enquiries
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
export default TenantPage;
