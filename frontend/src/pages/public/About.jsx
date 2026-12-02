import PageHeader from '../../components/PageHeader';

const roles = [
  ['Farmers', 'List crops with prices and quantities, read advice, check prices and weather, and answer buyer inquiries.'],
  ['Buyers', 'Browse and filter crops, view farmer details and send inquiries.'],
  ['Agricultural Officers', 'Publish cultivation guides, pest and disease advice, announcements and market prices.'],
  ['Administrators', 'Manage users, categories, markets, content and see system reports.'],
];

export default function About() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="About the portal" subtitle="IS 7108 Web Service Technology, Sabaragamuwa University of Sri Lanka" />
      <p className="mb-6 text-gray-700">
        The Agricultural Market &amp; Crop Advisory Portal is a university group project. It is a full-stack web application with a React
        frontend, an Express REST API, a PostgreSQL database and an external weather web service (OpenWeatherMap).
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {roles.map(([t, d]) => <div key={t} className="card"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-gray-600">{d}</p></div>)}
      </div>
      <div className="card mt-6">
        <h3 className="font-semibold">Data honesty</h3>
        <p className="mt-1 text-sm text-gray-600">There is no official public API for Sri Lankan market prices, so prices are an internal service managed by administrators and officers. Each record shows its source and date. Weather comes live from OpenWeatherMap.</p>
      </div>
    </div>
  );
}
