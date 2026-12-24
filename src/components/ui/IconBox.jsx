import { Icon } from './Icon.jsx';

export const IconBox = ({ name, size = 16 }) => (
  <span className="w-5 shrink-0 flex items-center justify-center">
    <Icon name={name} size={size} />
  </span>
);
