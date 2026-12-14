import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { CatalogProvider } from './contexts/CatalogContext.tsx';
import { ProjectTrayProvider } from './contexts/ProjectTrayContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProjectTrayDrawer } from './components/ProjectTrayDrawer.tsx';
import { HomePage } from './pages/HomePage.tsx';

const CatalogPage = lazy(() =>
  import('./pages/CatalogPage.tsx').then((m) => ({ default: m.CatalogPage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage.tsx').then((m) => ({ default: m.CategoriesPage }))
);
const ImageDetailPage = lazy(() =>
  import('./pages/ImageDetailPage.tsx').then((m) => ({ default: m.ImageDetailPage }))
);
const ImageToolsPage = lazy(() =>
  import('./pages/ImageToolsPage.tsx').then((m) => ({ default: m.ImageToolsPage }))
);
const TextStudioPage = lazy(() =>
  import('./pages/TextStudioPage.tsx').then((m) => ({ default: m.TextStudioPage }))
);
const VectorsPage = lazy(() =>
  import('./pages/VectorsPage.tsx').then((m) => ({ default: m.VectorsPage }))
);
const VectorDetailPage = lazy(() =>
  import('./pages/VectorDetailPage.tsx').then((m) => ({ default: m.VectorDetailPage }))
);
const RequestsPage = lazy(() =>
  import('./pages/RequestsPage.tsx').then((m) => ({ default: m.RequestsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/StaticPages.tsx').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/StaticPages.tsx').then((m) => ({ default: m.ContactPage }))
);
const LegalPage = lazy(() =>
  import('./pages/StaticPages.tsx').then((m) => ({ default: m.LegalPage }))
);

const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage.tsx').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage.tsx').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminUploadPage = lazy(() =>
  import('./pages/admin/AdminUploadPage.tsx').then((m) => ({ default: m.AdminUploadPage }))
);
const AdminImagesPage = lazy(() =>
  import('./pages/admin/AdminImagesPage.tsx').then((m) => ({ default: m.AdminImagesPage }))
);
const AdminUploadVectorPage = lazy(() =>
  import('./pages/admin/AdminUploadVectorPage.tsx').then((m) => ({ default: m.AdminUploadVectorPage }))
);
const AdminVectorsPage = lazy(() =>
  import('./pages/admin/AdminVectorsPage.tsx').then((m) => ({ default: m.AdminVectorsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage.tsx').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminRequestsPage = lazy(() =>
  import('./pages/admin/AdminRequestsPage.tsx').then((m) => ({ default: m.AdminRequestsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage.tsx').then((m) => ({ default: m.AdminSettingsPage }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[55vh] flex items-center justify-center px-4">
    <div className="w-7 h-7 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
};

const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-white text-slate-900">
    <Navbar />
    <main className="flex-1">
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    </main>
    <Footer />
    <ProjectTrayDrawer />
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CatalogProvider>
          <ProjectTrayProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Private Owner Login Route (not linked anywhere in public UI) */}
                  <Route path="/owner-portal-pngbin" element={<AdminLoginPage />} />
                  <Route path="/admin/login" element={<Navigate to="/" replace />} />

                  {/* Admin Routes */}
                  <Route path="/admin" element={<AdminOverviewPage />} />
                  <Route path="/admin/upload" element={<AdminUploadPage />} />
                  <Route path="/admin/images" element={<AdminImagesPage />} />
                  <Route path="/admin/upload-vector" element={<AdminUploadVectorPage />} />
                  <Route path="/admin/vectors" element={<AdminVectorsPage />} />
                  <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                  <Route path="/admin/requests" element={<AdminRequestsPage />} />
                  <Route path="/admin/settings" element={<AdminSettingsPage />} />

                  {/* Public Storefront Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/all" element={<CatalogPage mode="all" />} />
                    <Route path="/vectors" element={<VectorsPage />} />
                    <Route path="/vectors/:vectorSlug" element={<VectorDetailPage />} />
                    <Route path="/vectors/:vectorSlug/*" element={<VectorDetailPage />} />
                    <Route path="/request" element={<RequestsPage />} />
                    <Route path="/categories" element={<CategoriesPage />} />
                    <Route path="/category/:slug" element={<CatalogPage mode="category" />} />
                    <Route path="/latest" element={<CatalogPage mode="latest" />} />
                    <Route path="/popular" element={<CatalogPage mode="popular" />} />
                    <Route path="/featured" element={<Navigate to="/popular" replace />} />
                    <Route path="/search" element={<CatalogPage mode="search" />} />
                    <Route path="/text-studio" element={<TextStudioPage />} />
                    <Route path="/text-maker" element={<Navigate to="/text-studio" replace />} />
                    <Route path="/tools/text-foil-maker" element={<TextStudioPage />} />
                    <Route path="/tools" element={<ImageToolsPage />} />
                    <Route path="/tools/:toolSlug" element={<ImageToolsPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
                    <Route path="/terms" element={<LegalPage type="terms" />} />
                    <Route path="/dmca" element={<LegalPage type="dmca" />} />
                    <Route path="/disclaimer" element={<LegalPage type="disclaimer" />} />
                    <Route path="/:categorySlug/:imageSlug" element={<ImageDetailPage />} />
                    <Route path="/:categorySlug/:imageSlug/*" element={<ImageDetailPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ProjectTrayProvider>
        </CatalogProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
