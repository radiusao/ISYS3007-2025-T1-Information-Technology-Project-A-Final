import MakersRecommendationBox from "./MakersRecommendationBox.tsx";
import truncate from "truncate-html";
import DOMPurify from "dompurify";
import styles from "../CustomStyling.module.css";

export const renderRelatedTenants = (relatedTenants: any[]) => {
    if (relatedTenants.length === 0) return null;
    return (
        <div className="mb-5">
            <h2 className={`${styles.display_2} mb-1`}>You Might Also Like</h2>
            <div className="row">
                {relatedTenants.map((relatedTenant) => {
                    return (
                        !relatedTenant.isVenue && (
                            <MakersRecommendationBox
                                key={relatedTenant.id || relatedTenant.url}
                                makerLogo={relatedTenant.tenantLogo}
                                makerName={relatedTenant.tenantName}
                                backgroundImage={relatedTenant.backgroundImage}
                                url={`/makers/${relatedTenant.url}`}
                                description={truncate(
                                    DOMPurify.sanitize(relatedTenant.description || ""),
                                    180,
                                    { ellipsis: "...", stripTags: true }
                                )}
                                category={relatedTenant.category}
                            />
                        )
                    );
                })}
            </div>
        </div>
    );
};