import reviews from "../data/reviews.json";
import { maps } from "../data/site";
import { Ribbon } from "./Interactive";
import { Heading } from "./Heading";
export function Reviews() {
  return (
    <section>
      <Heading
        line="Real experiences. Genuine feedback."
        title="Trusted by Our Customers."
      />
      <p>Hear what our customers have to say about their experience with us.</p>
      <a href={maps}>Selected Google reviews ↗</a>
      <Ribbon label="Customer reviews">
        {reviews.map(([name, quote]) => (
          <article className="review" key={name}>
            <div className="person">
              <b>
                {name
                  .split(" ")
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")
                  .toUpperCase()}
              </b>
              <strong>{name}</strong>
            </div>
            <div className="stars" aria-label="5 out of 5 stars">
              ★★★★★
            </div>
            <p>{quote}</p>
          </article>
        ))}
      </Ribbon>
    </section>
  );
}
