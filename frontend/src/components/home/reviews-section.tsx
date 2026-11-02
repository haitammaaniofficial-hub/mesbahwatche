import { ShowcaseHeading } from "./showcase-heading";
import { StoryReviews } from "./story-reviews";

/** Home reviews: the customers' own messages from the "LES AVIS" Instagram highlight, as stories, under the "La sélection" heading style. */
export function ReviewsSection() {
  return (
    <section className="relative isolate overflow-hidden py-14 md:py-20" aria-labelledby="reviews-title">
      <StoryReviews
        heading={
          <ShowcaseHeading
            id="reviews-title"
            watermark="Avis"
            eyebrow="Avis clients"
            title={
              <>
                Ce qu’en disent nos <em className="font-medium text-accent italic">clients</em>
              </>
            }
            description="Leurs messages, leurs photos, leurs mots — sans filtre. Touchez une story pour la regarder."
          />
        }
      />
    </section>
  );
}
