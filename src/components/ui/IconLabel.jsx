import { Icon } from './Icon.jsx';

export const IconLabel = (i, c, t) => (
  <span className="inline-flex items-center gap-2">
    <Icon name={i} size={18} className={c} />
    {t}
  </span>
);
