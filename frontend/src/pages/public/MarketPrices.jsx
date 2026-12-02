import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Minus, Info } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar } from 'recharts';
import { catalogApi, pricesApi } from '../../services';
import { errMsg } from '../../services/api';
import { formatDate, formatLKR } from '../../utils/format';
import { PIE_COLORS } from '../../utils/constants';
import useDebounce from '../../hooks/useDebounce';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

export function Change({ row }) {
  if (row.change === null || row.change === undefined) return <span className="text-gray-400">n/a</span>;
  if (row.change === 0) return <span className="inline-flex items-center gap-1 text-gray-500"><Minus className="h-3 w-3" /> 0</span>;
  const up = row.change > 0;
  return (
    <span className={`inline-flex items-center gap-1 ${up ? 'text-red-600' : 'text-green-700'}`}>
      {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
      {Math.abs(row.change).toFixed(2)} ({row.changePercent}%)
    </span>
  );
}

export default function MarketPrices() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [marketId, setMarketId] = useState('');
  const [page, setPage] = useState(1);
  const [chartCrop, setChartCrop] = useState('');
  const [days, setDays] = useState(30);
  const q = useDebounce(search);

  const cats = useQuery({ queryKey: ['categories'], queryFn: catalogApi.categories });
  const markets = useQuery({ queryKey: ['markets'], queryFn: catalogApi.markets });
  const crops = useQuery({ queryKey: ['crop-types'], queryFn: catalogApi.cropTypes });
  const latest = useQuery({
    queryKey: ['prices-latest', q, categoryId, marketId, page],
    queryFn: () => pricesApi.latest({ search: q, categoryId, marketId, page, limit: 12 }),
    placeholderData: (prev) => prev,
  });

  const cropId = chartCrop || crops.data?.data?.[0]?.id || '';
  const trend = useQuery({ queryKey: ['trend', cropId, days], queryFn: () => pricesApi.trend({ cropId, days }), enabled: !!cropId });
  const compare = useQuery({ queryKey: ['compare', cropId], queryFn: () => pricesApi.compare({ cropId }), enabled: !!cropId });

  const columns = [
    { key: 'crop', header: 'Crop', render: (r) => <span className="font-medium">{r.crop.name}</span> },
    { key: 'market', header: 'Market', render: (r) => r.market.name },
    { key: 'price', header: 'Price (LKR / kg)', render: (r) => formatLKR(r.pricePerKg) },
    { key: 'change', header: 'Change', render: (r) => <Change row={r} /> },
    { key: 'date', header: 'Recorded', render: (r) => formatDate(r.recordedDate) },
    { key: 'source', header: 'Source', render: (r) => <span className="text-xs text-gray-500">{r.source}</span> },
  ];

  const opt = (list, label) => [{ value: '', label }, ...(list || []).map((x) => ({ value: x.id, label: x.name }))];

  return (
    <div>
      <PageHeader title="Market Prices" subtitle="Latest recorded price per crop and market, in LKR per kilogram" />
      <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>These are <b>not live market feeds</b>. Prices are entered by administrators and officers (internal service). Always check the Source and Recorded columns. Demo data is labelled as sample data.</span>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search crop name" />
        <FormInput as="select" name="categoryId" aria-label="Category" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} options={opt(cats.data?.data, 'All categories')} />
        <FormInput as="select" name="marketId" aria-label="Market" value={marketId} onChange={(e) => { setMarketId(e.target.value); setPage(1); }} options={opt(markets.data?.data, 'All markets')} />
      </div>

      <DataTable columns={columns} rows={latest.data?.data} loading={latest.isLoading} error={latest.isError ? errMsg(latest.error) : null}
        onRetry={latest.refetch} emptyTitle="No prices found" emptyMessage="Try a different search or filter." />
      <Pagination meta={latest.data?.meta} onPage={setPage} />

      <div className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold">Price trends and comparison</h2>
          <div className="flex gap-3">
            <FormInput as="select" name="chartCrop" aria-label="Crop" value={cropId} onChange={(e) => setChartCrop(e.target.value)} options={opt(crops.data?.data, 'Select crop').slice(1)} />
            <FormInput as="select" name="days" aria-label="Days" value={days} onChange={(e) => setDays(Number(e.target.value))}
              options={[{ value: 7, label: '7 days' }, { value: 14, label: '14 days' }, { value: 30, label: '30 days' }, { value: 90, label: '90 days' }]} />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-3 text-sm font-semibold">Price history by market (LKR/kg)</h3>
            {trend.isLoading ? <LoadingSpinner /> : trend.isError ? <ErrorMessage message={errMsg(trend.error)} /> : !trend.data?.data.series.length ? <p className="py-10 text-center text-sm text-gray-500">No history for this crop.</p> : (
              <div className="h-72">
                <ResponsiveContainer>
                  <LineChart data={trend.data.data.series}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                    <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip /><Legend />
                    {trend.data.data.markets.map((m, i) => <Line key={m} type="monotone" dataKey={m} stroke={PIE_COLORS[i % PIE_COLORS.length]} dot={false} strokeWidth={2} />)}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="mb-3 text-sm font-semibold">Latest price in each market (LKR/kg)</h3>
            {compare.isLoading ? <LoadingSpinner /> : compare.isError ? <ErrorMessage message={errMsg(compare.error)} /> : !compare.data?.data.length ? <p className="py-10 text-center text-sm text-gray-500">No data.</p> : (
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={compare.data.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="market" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="pricePerKg" name="Price / kg" fill="#2E7D32" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
