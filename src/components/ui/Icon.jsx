import { ICON_PATHS } from '../../data/icons.js';

export const Icon = ({ name, size = 20, className = '', fill = 'none' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={'shrink-0 ' + className}
    dangerouslySetInnerHTML={{
      __html: ICON_PATHS[name],
    }}
  />
);
