import { production } from "../data/environment";
import { Reviews } from "./Reviews";
export function ApprovedReviews() {
  return ((!production && !process.env.VERCEL_ENV) || process.env.REVIEWS_APPROVED === "true") ? <Reviews/> : null;
}
