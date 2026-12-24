export const SearchInput = ({ value, onChange, placeholder }) => (
  <input
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className="w-full border rounded-xl px-4 py-2.5 text-sm bg-white mb-3"
  />
);
