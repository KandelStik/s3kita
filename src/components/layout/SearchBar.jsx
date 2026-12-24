export const SearchBar = ({ query, setQuery }) => (
  <input
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Cari informasi lingkungan..."
    className="w-full mt-3 rounded-xl px-4 py-2.5 text-gray-800 text-sm"
  />
);
