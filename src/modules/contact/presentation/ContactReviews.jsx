import { reviews } from '../../../data/reviews.js';
import { CONTACT_TEXT } from '../../../core/constants/contact/contactText.js';

const STAR = '★';

// Real client reviews, right above the form. Renders nothing until src/data/reviews.js has an entry.
export default function ContactReviews({ headingTag: Heading = 'h3' }) {
  if (reviews.length === 0) return null;
  const text = CONTACT_TEXT.reviews;

  return (
    <div className="contact-reviews">
      <Heading className="contact-reviews__title" id="contact-reviews-title">{text.title}</Heading>
      <ul className="contact-reviews__list" aria-labelledby="contact-reviews-title">
        {reviews.map((review, index) => {
          const rating = Math.min(5, Math.max(0, Math.round(review.rating ?? 0)));
          const about = [review.role, review.company].filter(Boolean).join(', ');
          return (
            <li key={review.id} className={`contact-review contact-review--${(index % 3) + 1}`}>
              <figure className="contact-review__figure">
                {rating > 0 ? (
                  <p className="contact-review__rating" role="img" aria-label={text.ratingAria(rating)}>
                    {STAR.repeat(rating)}
                    <span className="contact-review__rating-rest">{STAR.repeat(5 - rating)}</span>
                  </p>
                ) : null}
                <blockquote className="contact-review__quote">{review.quote}</blockquote>
                <figcaption className="contact-review__by">
                  <strong className="contact-review__name">{review.name}</strong>
                  {about ? <span className="contact-review__about">{about}</span> : null}
                  {review.sourceUrl ? (
                    <a
                      className="contact-review__source"
                      href={review.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${text.sourcePrefix} ${review.source} (${CONTACT_TEXT.aria.opensNewTab})`}
                    >
                      {text.sourcePrefix} {review.source} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="contact-review__source">{text.sourcePrefix} {review.source}</span>
                  )}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
