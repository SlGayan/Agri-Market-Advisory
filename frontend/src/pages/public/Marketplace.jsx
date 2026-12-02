import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi, cropsApi } from '../../services';
import { errMsg } from '../../services/api';
import { DISTRICTS } from '../../utils/constants';
import useDebounce from '../../hooks/useDebounce';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FilterPanel from '../../components/FilterPanel';
import FormInput from '../../components/FormInput';
import ListingCard from '../../components/ListingCard';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';

const initial = { categoryId: '', district: '', minPrice: '', maxPrice: '', sort: 'newest' };

export default function Marketplace() {
  const [search, setSearch] = useState('');
  const [f, setF] = useState(initial);
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const cats = useQuery({ queryKey: ['categories'], queryFn: catalogApi.categories });
  const list = useQuery({
    queryKey: ['listings', q, f, page],
    queryFn: () => cropsApi.list({ search: q, ...f, page, limit: 9 }),
    placeholderData: (prev) => prev,
  });
  const set = (e) => { setF({ ...f, [e.target.name]: e.target.value }); setPage(1); };

  return (
    <div>
      <PageHeader title="Crop Marketplace" subtitle="Fresh produce listed directly by farmers" />
      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="space-y-3 lg:col-span-1">
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search crops" />
          <FilterPanel onReset={() => { setF(initial); setSearch(''); setPage(1); }}>
            <FormInput as="select" label="Category" name="categoryId" value={f.categoryId} onChange={set}
              options={[{ value: '', label: 'All categories' }, ...(cats.data?.data || []).map((c) => ({ value: c.id, label: c.name }))]} />
            <FormInput as="select" label="District" name="district" value={f.district} onChange={set}
              options={[{ value: '', label: 'All districts' }, ...DISTRICTS.map((d) => ({ value: d, label: d }))]} />
            <FormInput label="Min price (LKR/kg)" name="minPrice" type="number" min="0" value={f.minPrice} onChange={set} />
            <FormInput label="Max price (LKR/kg)" name="maxPrice" type="number" min="0" value={f.maxPrice} onChange={set} />
            <FormInput as="select" label="Sort by" name="sort" value={f.sort} onChange={set}
              options={[{ value: 'newest', label: 'Newest' }, { value: 'price_asc', label: 'Price: low to high' }, { value: 'price_desc', label: 'Price: high to low' }]} />
          </FilterPanel>
        </aside>
        <section className="lg:col-span-3">
          {list.isLoading ? <LoadingSpinner /> : list.isError ? <ErrorMessage message={errMsg(list.error)} onRetry={list.refetch} /> :
            !list.data.data.length ? <EmptyState title="No crops found" message="Try changing your search or filters." /> : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.data.data.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
                <Pagination meta={list.data.meta} onPage={setPage} />
              </>
            )}
        </section>
      </div>
    </div>
  );
}
