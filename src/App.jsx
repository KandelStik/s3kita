import { BottomNav } from './components/layout/BottomNav.jsx';
import { getAppContext } from './hooks/getAppContext.js';
import { useAppState } from './hooks/useAppState.js';
import { ModalRenderer } from './modals/ModalRenderer.jsx';
import { renderDetailPage } from './pages/renderDetailPage.jsx';
import { LoginScreen } from './screens/LoginScreen.jsx';
import { WelcomeScreen } from './screens/WelcomeScreen.jsx';
import { ActivityTab } from './tabs/ActivityTab.jsx';
import { AnnouncementTab } from './tabs/AnnouncementTab.jsx';
import { HomeTab } from './tabs/HomeTab.jsx';
import { MoreTab } from './tabs/MoreTab.jsx';
import { ReportTab } from './tabs/ReportTab.jsx';

const TAB_COMPONENTS = {
  Beranda: HomeTab,
  Pengumuman: AnnouncementTab,
  Laporan: ReportTab,
  Kegiatan: ActivityTab,
  Lainnya: MoreTab,
};

export function App() {
  const state = useAppState();

  // Belum login: tampilkan layar pembuka atau layar masuk.
  if (!state.user) {
    if (state.screen === 'welcome') {
      return <WelcomeScreen app={state} />;
    }

    return <LoginScreen app={state} />;
  }

  const app = getAppContext(state);
  const ActiveTab = TAB_COMPONENTS[app.tab];

  // Halaman detail (jika ada) menggantikan isi tab.
  const detailPage = app.page ? renderDetailPage({ app }) : null;

  return (
    <div className="pb-24">
      {detailPage || <ActiveTab app={app} />}

      <ModalRenderer app={app} />

      <BottomNav activeTab={app.tab} onChange={app.changeTab} />
    </div>
  );
}
