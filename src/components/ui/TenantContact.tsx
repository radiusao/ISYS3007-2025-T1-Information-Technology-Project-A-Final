/**
 * React component for displaying tenant contact information in a formatted layout.
 *
 * This component renders contact details including phone number, email, and an optional
 * website link in a structured format. The website link is validated and displayed
 * with appropriate URL formatting and security measures (opens in new tab).
 *
 * @author Radius raditya-miarda
 * @author Moss mossy-isme
 * @author Musa KingMoses252
 * @lastUpdate 8/6/25
 * @remarks Component uses CSS modules for styling and includes URL validation for website links.
 * @see TenantManagement.tsx for tenant data management
 * @see CustomStyling.module.css for component styling
 */
import styles from "../CustomStyling.module.css";

/**
 * Represents the contact properties of a tenant.
 *
 * @property phoneNum - The tenant's phone number.
 * @property email - The tenant's email address.
 * @property websiteLink - The tenant's website link (optional).
 */
interface TenantContactProp {
    phoneNum: string;
    email: string;
    websiteLink?: string;
}

/**
 * Renders a tenant's contact information including phone number, email, and website link.
 *
 * @param {Object} props - The properties for the TenantContact component.
 * @param {string} props.phoneNum - The tenant's phone number.
 * @param {string} props.email - The tenant's email address.
 * @param {string} [props.websiteLink] - An optional link to the tenant's website. If provided, it is displayed as a hyperlink.
 * @returns {JSX.Element} A JSX element containing the tenant's contact information.
 * @remarks The `websiteLink` must start with `http://` or `https://www.` to be rendered as a valid hyperlink.
 */
function TenantContact({phoneNum, email, websiteLink}: TenantContactProp) {
    return (<div>
        <h1 className={styles.display_1}>Contact</h1>
        <p>Phone: {phoneNum}</p>
        <p>Email: {email}</p>
        {websiteLink ? (<p>
            Website:{" "}
            <a
                target="_blank"
                href={/^https?:\/\/www\./.test(websiteLink) ? websiteLink : ""}
            >
                {websiteLink.replace(/^https?:\/\//, "")}
            </a>
        </p>) : ("")}
    </div>);
}

export default TenantContact;
