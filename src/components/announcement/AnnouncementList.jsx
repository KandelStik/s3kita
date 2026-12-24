import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { PRIMARY_COLOR } from '../../constants/theme.js';
import { formatDate } from '../../utils/format.js';

export function AnnouncementList({ app, l }) {
  const { categoryTab, matchesQuery, setPage, isAdmin, setModal } = app;

  return (
    <>
      {l
        .filter(
          (x) =>
            (categoryTab === 'Semua' || x.cat === categoryTab) &&
            matchesQuery(x.title + x.desc),
        )
        .map((x) => (
          <div key={x.id} className="bg-white border rounded-2xl p-4 mb-3">
            <div className="flex items-center justify-between gap-2">
              <Badge label={x.cat} />
              <span className="meta text-gray-500">{formatDate(x.pub)}</span>
            </div>
            <h3 className="font-semibold mt-2">{x.title}</h3>
            <p className="text-sm text-gray-600">{x.desc}</p>
            <p className="meta text-gray-500 mt-1">
              {'Berlaku s/d '}
              {formatDate(x.until)}
            </p>
            <div className="flex justify-between mt-2">
              <button
                className="text-sm font-semibold"
                style={{
                  color: PRIMARY_COLOR,
                }}
                onClick={() =>
                  setPage({
                    type: 'ann',
                    id: x.id,
                  })
                }
              >
                Lihat detail
              </button>
              {isAdmin && (
                <Button
                  outline
                  className="!py-1"
                  onClick={() =>
                    setModal({
                      type: 'ann',
                      x,
                    })
                  }
                >
                  Edit
                </Button>
              )}
            </div>
          </div>
        ))}
    </>
  );
}
