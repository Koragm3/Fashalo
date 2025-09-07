import { Link } from "react-router-dom";
import products from "../data/products";
import { formatCurrency } from "../utils/money";
import LogoMarquee from "../components/LogoMarquee";
import "./HomePage.css";


export default function HomePage() {
  const featured = products.slice(0, 4);

  // Add your logo files under /public/logos/*
  const logos = [
    { src: "/logos/monos.svg", alt: "Monos" },
    { src: "/logos/logo-2.jpg", alt: "Rebecca Minkoff" },
    { src: "/logos/allbirds.svg", alt: "Allbirds" },
    { src: "/logos/gymshark.svg", alt: "Gymshark" },
    { src: "/logos/brooklinen.svg", alt: "Brooklinen" },
    { src: "/logos/leesa.svg", alt: "Leesa" },
    { src: "/logos/kylie.svg", alt: "Kylie Cosmetics" },
    { src: "/logos/cratebarrel.svg", alt: "Crate & Barrel" },
    { src: "/logos/untuckit.svg", alt: "UNTUCKit" },
    { src: "/logos/deathwish.svg", alt: "Death Wish Coffee" },
  ];

  return (
    <div className="home-page">
      {/* HERO */}
      <section className="hero">
        <div className="container hero-content">
          <h1 className="hero-title">Bring your ideas to life</h1>
          <p className="hero-subtitle">
            The future of shopping is yours to shape. Discover quality products with a premium touch.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn-premium">Explore products</Link>
          </div>
        </div>
      </section>

      {/* LOGO MARQUEE */}
      <div className="container" style={{ marginTop: "1rem", marginBottom: "1.5rem" }}>
        <LogoMarquee logos={logos} speed={45} pauseOnHover grayscale height={34} />
      </div>

      {/* FEATURED */}
      <section className="section featured-section">
        <div className="section-header">
          <h2>Featured Products</h2>
          <Link to="/products" className="link-more">View all →</Link>
        </div>

        <div className="featured-grid">
          {featured.map((p) => (
            <Link to={`/products/${p.id}`} key={p.id} className="featured-card">
              <div className="featured-thumb-wrap">
                <img src={p.image} alt={p.name} className="featured-thumb" />
              </div>
              <div className="featured-info">
                <h3 className="featured-name">{p.name}</h3>
                <p className="featured-price">{formatCurrency(p.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section categories-section">
        <h2>Browse by Category</h2>
        <div className="category-grid">
          <Link to="/products?cat=men" className="category-card men"><h3>Men</h3></Link>
          <Link to="/products?cat=women" className="category-card women"><h3>Women</h3></Link>
          <Link to="/products?cat=accessories" className="category-card accessories"><h3>Accessories</h3></Link>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-inner">
          <h2>Join our newsletter</h2>
          <p>Be the first to know about new arrivals and exclusive offers.</p>
          <div className="cta-actions">
            <input className="hero-input" type="email" placeholder="Enter your email address" />
            <button className="btn-premium btn-premium--light">Subscribe</button>
          </div>
        </div>
      </section>
    </div>
  );
}
