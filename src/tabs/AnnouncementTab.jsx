import { AnnouncementList } from '../components/announcement/AnnouncementList.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';

export function AnnouncementTab({ app }) {
  const {
    isAdmin,
    setModal,
    listTab,
    setListTab,
    categoryTab,
    setCategoryTab,
    expiredAnnouncements,
    activeAnnouncements,
  } = app;

  return (
    <div>
      <div className="bg-white px-5 pt-6 pb-3 flex justify-between items-center border-b">
        <h1 className="font-bold text-xl">Pengumuman</h1>
        <div className="flex gap-2 items-center">
          <Badge label={isAdmin ? 'Pengurus' : 'Warga'} />
        </div>
      </div>
      <div className="px-5 pt-3 pb-5">
        {isAdmin && (
          <Button
            className="w-full mb-2"
            onClick={() =>
              setModal({
                type: 'ann',
                x: null,
              })
            }
          >
            <Icon name="plus" size={18} />
            Buat Pengumuman
          </Button>
        )}
        {isAdmin ? (
          <Tabs
            value={listTab === 'Berakhir' ? 'Berakhir' : 'Aktif'}
            onChange={setListTab}
            items={['Aktif', 'Berakhir']}
          />
        ) : (
          <Tabs
            value={categoryTab}
            onChange={setCategoryTab}
            items={['Semua', 'Penting', 'Umum']}
          />
        )}
        <AnnouncementList
          app={app}
          l={
            isAdmin
              ? listTab === 'Berakhir'
                ? expiredAnnouncements
                : activeAnnouncements
              : activeAnnouncements
          }
        />
      </div>
    </div>
  );
}
