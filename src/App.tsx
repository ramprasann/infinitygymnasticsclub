import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MobileShell } from '@/components/layout/MobileShell';
import { AppProvider, useApp } from '@/context/AppContext';
import { AuthPage } from '@/pages/AuthPage';
import { ClassesPage } from '@/pages/ClassesPage';
import { CoachesPage, GalleryPage, ResourcesPage } from '@/pages/CoachesGalleryResourcesPage';
import { DocumentsPage } from '@/pages/DocumentsPage';
import { EventsPage } from '@/pages/EventsPage';
import { GymnastsPage } from '@/pages/GymnastsPage';
import { HomePage } from '@/pages/HomePage';
import { NotificationsPage, ProfilePage } from '@/pages/NotificationsAndProfilePage';
import { PaymentsPage } from '@/pages/PaymentsPage';
import { CompetitionsPage, PrivateTrainingPage } from '@/pages/PrivateAndCompPage';

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <MobileShell hideNav hideHeader>
        <AuthPage />
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/classes" element={<ClassesPage />} />
        <Route path="/gymnasts" element={<GymnastsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/private-training" element={<PrivateTrainingPage />} />
        <Route path="/competitions" element={<CompetitionsPage />} />
        <Route path="/coaches" element={<CoachesPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MobileShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
}

export default App;
