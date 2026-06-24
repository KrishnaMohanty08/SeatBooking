import '../styles/globals.css';
import { useNavigate } from 'react-router-dom';

const COLUMNS = [
  {
    title: "Shop",
    links:"/explore",
  },
  {
    title: "Sell",
    links: "/sell",
  },
  {
    title: "Support",
    links: "/about",
  },
];

const SOCIALS = ["li", "tw", "ig", "yt"];
const LEGAL   = ["Privacy", "Terms", "Cookies", "Accessibility"];

export default function Footer() {
  const Navigate = useNavigate();
  return (
    <footer className="footer-root">
        <div className="footer-top">
          {/* Brand column */}
          <div>
            <span className="footer-logo">BAZAAR</span>
            <p className="footer-brand-desc">
              The premium marketplace for rare, vintage, and curated goods.
              Trade with confidence.
            </p>
            <div className="social-row">
              {SOCIALS.map((s) => (
                <a key={s} href="#" className="social-btn" aria-label={s}>
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h5 className="cursor-pointer" onClick={()=>{Navigate(links)}}>{title}</h5>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} BAZAAR Ltd. All rights reserved.
          </p>
          <ul className="footer-legal">
            {LEGAL.map((item) => (
              <li key={item}>
                <button className="footer-legal-link">{item}</button>
              </li>
            ))}
          </ul>
        </div>
      </footer>
  );
}
