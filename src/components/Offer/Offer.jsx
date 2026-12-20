import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaPhoneAlt, FaShieldAlt } from "react-icons/fa";
import "./Offer.css";
import Breadcrumbs from "../Breadcrumbs/Breadcrumbs";
import { CLINIC } from "../../config/clinic";
import { offerActive, initialOfferShown } from "../../config/offer";
import { useLang } from "../../i18n";

// Holiday offer page (/offer/ and /es/oferta/).
// Texts live in src/i18n/en.js / es.js (header.offer and offerPage).
// After the end date in src/config/offer.js the card is replaced by a
// short "offers have ended" note.
function Offer() {
  const { t, to } = useLang();
  const o = t.header.offer;

  // Decided at build time, then re-checked in the browser so the card
  // disappears after the end date even before the next rebuild.
  const [showOffer, setShowOffer] = useState(() => initialOfferShown(".offer"));
  useEffect(() => {
    if (!offerActive()) setShowOffer(false);
  }, []);

  return (
    <div className="offer-page">
      <Breadcrumbs
        items={[
          { label: t.ui.nav.home, to: to("home") },
          { label: t.ui.nav.offer },
        ]}
      />
      <h1 className="offer-page__title">{t.offerPage.h1}</h1>

      {showOffer ? (
        <section className="offer" aria-label={o.label}>
          <span className="offer__snow" aria-hidden="true">
            <span>❄</span>
            <span>✦</span>
            <span>❄</span>
            <span>✦</span>
            <span>❄</span>
          </span>
          <p className="offer__headline">{o.headline}</p>
          <ul className="offer__deals">
            {o.deals.map(([big, small]) => (
              <li key={big} className="offer__deal">
                <strong className="offer__amount">{big}</strong>
                <span className="offer__text">{small}</span>
              </li>
            ))}
          </ul>
          <p className="offer__ends">{o.ends}</p>
          <p className="offer__insurance">
            <FaShieldAlt aria-hidden="true" />
            <span>{o.insurance}</span>
          </p>
          <p className="offer__fine">{o.fine}</p>
        </section>
      ) : (
        <p className="offer-page__ended">{t.offerPage.ended}</p>
      )}

      <div className="offer-page__actions">
        <Link to={to("contact")} className={`btn btn--primary${showOffer ? " offer__cta" : ""}`}>
          {showOffer ? o.cta : t.ui.book}
        </Link>
        <a href={CLINIC.phoneHref} className="btn btn--outline">
          <FaPhoneAlt aria-hidden="true" />
          {t.ui.call} {CLINIC.phone}
        </a>
      </div>
    </div>
  );
}

export default Offer;
