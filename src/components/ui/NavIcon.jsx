import { NAV_ICON_PATHS } from '../../data/navIcons.js';

export const NavIcon = ({ name, active }) => (
  <svg
    width="27"
    height="27"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    dangerouslySetInnerHTML={{
      __html: NAV_ICON_PATHS[name](active),
    }}
  />
);
