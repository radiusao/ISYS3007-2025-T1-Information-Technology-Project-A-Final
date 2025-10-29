/**
 * Footer component that displays acknowledgment text and social media links.
 * 
 * Renders a footer section with:
 * - Acknowledgment of the Arakwal people of the Bundjalung Nation as Traditional Custodians
 * - Copyright information for "The Farm"
 * - Social media links to Facebook and Instagram
 * 
 * @returns {JSX.Element} A footer component with acknowledgment text and social links
 * 
 * @author Radius @radiusao
 * @since 22/4/2025
 */
import { Link } from "react-router-dom";
function Footer() {
  return (
    <div className="container-fluid bg-black">
      <div className="container bg-black text-white py-4">
        <p className="fw-lighter fst-italic">
          We would like to Acknowledge the Arakwal people of the Bundjalung
          Nation who are the Traditional Custodians of this land which we live,
          work, and stand on.
        </p>
        <p className="fw-lighter fst-italic">
          Arakwal People retain a strong connection to Country; actively caring
          for flora and fauna and land and waters. We ask that you respect and
          help look after Country and Culture. We also acknowledge and pay our
          respect to Elders both past and present, and the extended Aboriginal
          community.
        </p>
      </div>

      <div className="row border-top border-1 border-white py-2 pe-2">
        <div className="col-12 text-center text-white position-relative">
          © The Farm
        </div>
        <div className="col-12 text-end position-absolute">
          <Link target="#" to="https://www.facebook.com/thefarmbyronbay/">
            <i className="bi bi-facebook me-3 text-white"></i>
          </Link>
          <Link target="#" to="https://www.instagram.com/thefarmatbyronbay">
            <i className="bi bi-instagram text-white"></i>
          </Link>
        </div>
      </div>
    </div>
  );
}
export default Footer;
