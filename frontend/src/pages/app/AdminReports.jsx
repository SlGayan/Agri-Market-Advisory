import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../services';
import { errMsg } from '../../services/api';
import PageHeader from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { Bar1, Pie1 } from './Dashboard';

export default function AdminReports() {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['reports'], queryFn: dashboardApi.reports });
  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage message={errMsg(error)} onRetry={refetch} />;
  const r = data.data;
  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Live counts from the database" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Pie1 title="Users by role" data={r.usersByRole} />
        <Pie1 title="Listings by status" data={r.listingsByStatus} />
        <Bar1 title="Listings by crop category" data={r.listingsByCategory} />
        <Bar1 title="Price records by market" data={r.priceRecordsByMarket} />
        <Pie1 title="Inquiries by status" data={r.inquiriesByStatus} />
        <Pie1 title="Advisories by status" data={r.advisoriesByStatus} />
      </div>
    </div>
  );
}
