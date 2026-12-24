import { EventCard } from '../components/activity/EventCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';

export function ActivityTab({ app }) {
  const { isAdmin, setModal, categoryTab, setCategoryTab, pastEvents, upcomingEvents } =
    app;

  return (
    <div>
      <div className="bg-white px-5 pt-6 pb-3 border-b">
        <h1 className="font-bold text-xl">{'Kegiatan & Rapat'}</h1>
      </div>
      <div className="px-5 pt-3 pb-5">
        {isAdmin && (
          <Button
            className="w-full mb-2"
            onClick={() =>
              setModal({
                type: 'ev',
                x: null,
              })
            }
          >
            <Icon name="plus" size={18} />
            Buat Kegiatan
          </Button>
        )}
        <Tabs
          value={categoryTab === 'Sudah Lewat' ? 'Sudah Lewat' : 'Akan Datang'}
          onChange={setCategoryTab}
          items={['Akan Datang', 'Sudah Lewat']}
        />
        {(categoryTab === 'Sudah Lewat' ? pastEvents : upcomingEvents).map((e) => (
          <EventCard key={e.id} app={app} event={e} />
        ))}
      </div>
    </div>
  );
}
