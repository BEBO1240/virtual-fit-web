interface FeatureCardProps {
  number: string;
  title: string;
  text: string;
}

export default function FeatureCard({number, title, text}: FeatureCardProps) {
  return (
    <article className="card feature-card">
      <span className="feature-index">{number}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}
