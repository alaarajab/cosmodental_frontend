import "./Header.css";
import logo from "../../assets/cosmo_dental_logo_220x80.png";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { FaPhoneAlt, FaBars, FaTimes, FaChevronDown, FaGift, FaArrowRight } from "react-icons/fa";
import { CLINIC } from "../../config/clinic";
import { offerActive, initialOfferShown } from "../../config/offer";
import { useLang } from "../../i18n";
import { pageFromPath, SERVICE_IDS } from "../../i18n/pages";
import { DENTISTS } from "../../config/team";

const MENU_KEYS = ["home", "services", "staff", "offer", "contact"];

function Header() {
  const location = useLocation();
  const { t, to } = useLang();
  const currentKey = pageFromPath(location.pathname)?.key || "";
  const isHome = currentKey === "home";
  // Menu items that open a dropdown list: the links inside, and when the
  // item stays highlighted (on its own page and on each sub-page).
  const DROPDOWNS = {
    services: {
      active: currentKey === "services" || currentKey.startsWith("service:"),
      links: [
        { path: to("services"), label: t.ui.allServices, current: currentKey === "services" },
        ...SERVICE_IDS.map((id) => ({
          path: to(`service:${id}`),
          label: t.services[id].name,
          current: currentKey === `service:${id}`,
        })),
      ],
    },
    staff: {
      active: currentKey === "staff" || currentKey.startsWith("dentist:"),
      links: [
        { path: to("staff"), label: t.ui.meetTeam, current: currentKey === "staff" },
        ...DENTISTS.map((d) => ({
          path: to(`dentist:${d.slug}`),
          label: d.name,
          current: currentKey === `dentist:${d.slug}`,
        })),
      ],
    },
  };
  // Holiday offer: the "Offer" menu link shows only while the offer runs.
  // Decided at build time, then re-checked in the browser so the link
  // disappears after the end date even before the next rebuild.
  const [showOffer, setShowOffer] = useState(() => initialOfferShown("[data-offer-link]"));
  useEffect(() => {
    if (!offerActive()) setShowOffer(false);
  }, []);
  const menuLinks = MENU_KEYS.filter((key) => key !== "offer" || showOffer).map((key) => ({
    key,
    path: to(key),
    label: t.ui.nav[key],
    // "Services" stays highlighted on each service page
    end: key === "home",
  }));

  const menuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const menuButtonRef = useRef(null);

  const [navigatorStyle, setNavigatorStyle] = useState({});
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Which desktop dropdown is open ("services", "staff" or null)
  const [openDropdown, setOpenDropdown] = useState(null);
  // Holiday offer: decided at build time, then re-checked in the browser
  // so it disappears after the end date even before the next rebuild.
  // Which sub-list is open in the phone menu ("services", "staff" or null)
  const [openMobileGroup, setOpenMobileGroup] = useState(null);
  const dropdownRefs = useRef({});
  const dropdownButtonRefs = useRef({});

  // Desktop dropdown: close on outside click or Escape
  useEffect(() => {
    if (!openDropdown) return undefined;
    const onClick = (e) => {
      if (!dropdownRefs.current[openDropdown]?.contains(e.target)) setOpenDropdown(null);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        dropdownButtonRefs.current[openDropdown]?.focus();
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [openDropdown]);

  // Close a dropdown when focus leaves it (keyboard users tabbing past)
  const onDropdownBlur = (key) => (e) => {
    if (!dropdownRefs.current[key]?.contains(e.relatedTarget)) {
      setOpenDropdown((open) => (open === key ? null : open));
    }
  };

  const closeMobileMenu = (returnFocus = false) => {
    setIsMobileMenuOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  };

  // Desktop menu underline animation
  useEffect(() => {
    const activeLink = menuRef.current?.querySelector(
      ".header__menu-item.active",
    );
    const container = menuRef.current?.querySelector(".header__menu-desktop");
    if (activeLink && container) {
      // measured against the menu, so it also works for the Services dropdown button
      const left = activeLink.getBoundingClientRect().left - container.getBoundingClientRect().left;
      setNavigatorStyle({
        width: `${activeLink.offsetWidth}px`,
        transform: `translateX(${left}px)`,
      });
    } else {
      setNavigatorStyle({ width: 0 });
    }
  }, [location.pathname]);

  // Phone menu: open the sub-list of the section you are in
  // (e.g. the dentists list when on a dentist's page)
  useEffect(() => {
    if (isMobileMenuOpen) {
      setOpenMobileGroup(Object.keys(DROPDOWNS).find((k) => DROPDOWNS[k].active) || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobileMenuOpen]);

  // Close the menu on page change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Mobile menu: focus first link, close with Escape, keep Tab inside
  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const menu = mobileMenuRef.current;
    menu?.querySelector("a, button")?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        closeMobileMenu(true);
      } else if (e.key === "Tab") {
        // Re-read every time: the Services sub-list can open and close
        const focusables = mobileMenuRef.current?.querySelectorAll("a, button");
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className={`header ${isHome ? "header--home" : "header--page"}`}>
      <div className="header__spacer">
        <Link
          to={to("home")}
          className="header__logo-link"
          aria-label={t.ui.homeLink}
        >
          <img
            className="header__logo"
            src={logo}
            alt={`${CLINIC.name} logo`}
            width="220"
            height="60"
          />
        </Link>

        <nav className="header__menu" ref={menuRef} aria-label={t.ui.mainNav}>
          {/* Desktop Menu */}
          <div className="header__menu-desktop">
            {menuLinks.map(({ key, path, label, end }) =>
              DROPDOWNS[key] ? (
                <div
                  key={key}
                  className="header__dropdown"
                  ref={(el) => {
                    dropdownRefs.current[key] = el;
                  }}
                  onBlur={onDropdownBlur(key)}
                >
                  <button
                    ref={(el) => {
                      dropdownButtonRefs.current[key] = el;
                    }}
                    type="button"
                    className={`header__menu-item header__dropdown-btn ${DROPDOWNS[key].active ? "active" : ""}`}
                    aria-expanded={openDropdown === key}
                    aria-controls={`${key}-menu`}
                    onClick={() => setOpenDropdown((open) => (open === key ? null : key))}
                  >
                    {label}
                    <FaChevronDown aria-hidden="true" className="header__chevron" />
                  </button>
                  <ul
                    id={`${key}-menu`}
                    className="header__dropdown-list"
                    hidden={openDropdown !== key}
                  >
                    {DROPDOWNS[key].links.map((s) => (
                      <li key={s.path}>
                        <Link to={s.path} aria-current={s.current ? "page" : undefined}>
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <NavLink
                  key={key}
                  to={path}
                  end={end}
                  data-offer-link={key === "offer" ? "" : undefined}
                  className={({ isActive }) =>
                    `header__menu-item ${isActive ? "active" : ""}`
                  }
                >
                  {label}
                </NavLink>
              ),
            )}

            <a
              href={CLINIC.phoneHref}
              className="btn btn--primary header__call-us"
            >
              <FaPhoneAlt aria-hidden="true" />
              <span>
                <span className="visually-hidden">{t.ui.callUsAt}</span>
                {CLINIC.phone}
              </span>
            </a>


            <span
              className="header__navigator"
              style={navigatorStyle}
              aria-hidden="true"
            />
          </div>

          {/* Mobile Menu Button */}
          <button
            ref={menuButtonRef}
            type="button"
            className="header__menu-mobile-btn"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? t.ui.closeMenu : t.ui.openMenu}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            <FaBars aria-hidden="true" />
          </button>
        </nav>
      </div>

      {/* Mobile menu & overlay */}
      {isMobileMenuOpen && (
        <>
          <div
            className="header__mobile-overlay"
            aria-hidden="true"
            onClick={() => closeMobileMenu(true)}
          />
          <nav
            id="mobile-menu"
            className="header__mobile-menu"
            ref={mobileMenuRef}
            aria-label={t.ui.mobileNav}
          >
            <button
              type="button"
              className="header__mobile-close"
              aria-label={t.ui.closeMenu}
              onClick={() => closeMobileMenu(true)}
            >
              <FaTimes aria-hidden="true" />
            </button>
            {menuLinks.map(({ key, path, label, end }) =>
              DROPDOWNS[key] ? (
                <div key={key} className="header__mobile-group">
                  <button
                    type="button"
                    className={`header__mobile-toggle ${DROPDOWNS[key].active ? "active" : ""}`}
                    aria-expanded={openMobileGroup === key}
                    aria-controls={`mobile-${key}`}
                    onClick={() => setOpenMobileGroup((open) => (open === key ? null : key))}
                  >
                    {label}
                    <FaChevronDown aria-hidden="true" className="header__chevron" />
                  </button>
                  <ul
                    id={`mobile-${key}`}
                    className="header__mobile-sublist"
                    hidden={openMobileGroup !== key}
                  >
                    {DROPDOWNS[key].links.map((s) => (
                      <li key={s.path}>
                        <Link to={s.path} aria-current={s.current ? "page" : undefined}>
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <NavLink key={key} to={path} end={end}>
                  {label}
                </NavLink>
              ),
            )}
            <a
              href={CLINIC.phoneHref}
              className="btn btn--primary header__call-us--mobile"
            >
              <FaPhoneAlt aria-hidden="true" />
              <span>
                {t.ui.call} <span className="nowrap">{CLINIC.phone}</span>
              </span>
            </a>
          </nav>
        </>
      )}

      {isHome ? (
        <div className="header__hero">
          <h1 className="header__headline">
            {CLINIC.name}
            <span className="header__headline-sub">
              <span className="visually-hidden">, </span>{t.header.sub}
            </span>
          </h1>
          <p className="header__subtitle">{t.header.subtitle}</p>
          {showOffer && (
            <Link to={to("offer")} className="hero-offer">
              <FaGift aria-hidden="true" className="hero-offer__icon" />
              <span>
                <strong>{t.header.offer.heroBtn[0]}</strong> {t.header.offer.heroBtn[1]}
              </span>
              <FaArrowRight aria-hidden="true" className="hero-offer__arrow" />
            </Link>
          )}
          <div className="header__actions">
            <Link to={to("contact")} className="btn btn--primary">
              {t.ui.book}
            </Link>
            <a href={CLINIC.phoneHref} className="btn btn--light">
              <FaPhoneAlt aria-hidden="true" />
              {t.ui.call} {CLINIC.phone}
            </a>
          </div>
        </div>
      ) : (
        <div className="header__hero header__hero--compact">
          <p className="header__tagline">{CLINIC.name}</p>
          <Link to={to("contact")} className="btn btn--primary">
            {t.ui.book}
          </Link>
        </div>
      )}
    </header>
  );
}

export default Header;
