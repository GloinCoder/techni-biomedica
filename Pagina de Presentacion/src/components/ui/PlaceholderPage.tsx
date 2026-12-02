import Link from "next/link";

type PlaceholderPageProps = {
  kicker: string;
  title: string;
  description: string;
  variant?: "default" | "admin";
};

export function PlaceholderPage({
  kicker,
  title,
  description,
  variant = "default",
}: PlaceholderPageProps) {
  const isAdmin = variant === "admin";

  return (
    <section
      className={
        isAdmin ? "placeholder-page placeholder-admin" : "placeholder-page"
      }
      aria-labelledby="placeholder-title"
    >
      <span className="section-kicker">{kicker}</span>
      <h1 id="placeholder-title">{title}</h1>
      <p>{description}</p>
      <div className="placeholder-actions">
        <Link className="button button-primary" href="/">
          Volver al inicio
        </Link>
        <Link className="button button-outline" href="/#contacto">
          Contactanos <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
