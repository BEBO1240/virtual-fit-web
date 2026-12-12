import PageHeader from '../components/ui/PageHeader';
import LayerPanel from '../components/studio/LayerPanel';
import PhotoPanel from '../components/studio/PhotoPanel';
import StagePanel from '../components/studio/StagePanel';

export default function StudioPage() {
  return (
    <section id="view-studio" className="view-section" aria-labelledby="studio-heading">
      <PageHeader
        id="studio-heading"
        title="Tailoring studio"
        intro="Add your photo on the left, compare before and after in the middle, and adjust each garment on the right."
      />

      <div className="studio-grid">
        <PhotoPanel />
        <StagePanel />
        <LayerPanel />
      </div>
    </section>
  );
}
