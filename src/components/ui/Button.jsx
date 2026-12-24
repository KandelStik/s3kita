import { PRIMARY_COLOR } from '../../constants/theme.js';

export const Button = ({ children, outline, className = '', ...p }) => (
  <button
    {...p}
    className={
      'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold ' +
      (outline ? 'border border-[#0E5A4C] text-[#0E5A4C] bg-white ' : 'text-white ') +
      className
    }
    style={
      outline
        ? {}
        : {
            background: PRIMARY_COLOR,
          }
    }
  >
    {children}
  </button>
);
