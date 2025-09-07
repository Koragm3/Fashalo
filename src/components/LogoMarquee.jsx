import "./LogoMarquee.css";

export default function LogoMarquee({
  logos = [],
  speed = 26,          // seconds for one loop (lower = faster)
  pauseOnHover = true,
  grayscale = true,
  height = 34,         // logo height in px
}) {
  if (!logos.length) return null;

  // We render the list twice so the animation can loop seamlessly.
  const row = (
    <div className="marquee-row" aria-hidden="true">
      {logos.map((l, i) => (
        <div className="marquee-item" key={i} style={{ height }}>
          <img
            src={l.src}
            alt={l.alt ?? ""}
            height={height}
            loading="lazy"
            draggable="false"
          />
        </div>
      ))}
    </div>
  );

  return (
    <section
      className={`marquee ${pauseOnHover ? "marquee--hover-pause" : ""} ${grayscale ? "marquee--gray" : ""}`}
      style={{ ["--marquee-duration"]: `${speed}s` }}
    >
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </section>
  );
}
