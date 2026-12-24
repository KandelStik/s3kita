export /*ANX_END*/
const AnalyticsCard = ({ title, children }) => (
  <div className="bg-white border rounded-xl p-4 mb-3">
    <div className="font-semibold mb-2">{title}</div>
    {children}
  </div>
);
