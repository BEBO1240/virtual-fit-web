import SupportModal from '../ui/SupportModal';
import ToastRegion from '../ui/ToastRegion';
import AuthPage from '../../pages/AuthPage';
import HomePage from '../../pages/HomePage';
import InventoryPage from '../../pages/InventoryPage';
import MobileUploadPage from '../../pages/MobileUploadPage';
import SavedLooksPage from '../../pages/SavedLooksPage';
import StudioPage from '../../pages/StudioPage';
import Footer from './Footer';
import Header from './Header';
import OfflineBanner from './OfflineBanner';

/**
 * Every page is rendered up front and the studio code shows one at a time
 * (see features/navigation.ts), so this layout never changes after the first render.
 */
export default function MainLayout() {
  return (
    <>
      <OfflineBanner />
      <Header />

      <main className="main-shell">
        <HomePage />
        <StudioPage />
        <InventoryPage />
        <SavedLooksPage />
        <AuthPage />
      </main>

      {/* Only visible on a phone that opened the QR link */}
      <MobileUploadPage />

      <Footer />
      <SupportModal />
      <ToastRegion />
    </>
  );
}
