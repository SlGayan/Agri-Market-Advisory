import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { advisoriesApi, catalogApi } from '../../services';
import { errMsg } from '../../services/api';
import { formatDate, assetUrl } from '../../utils/format';
import useDebounce from '../../hooks/useDebounce';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FormInput from '../../components/FormInput';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';

export default function Advisories() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const cats = useQuery({ queryKey: ['advisory-categories'], queryFn: catalogApi.advisoryCategories });
  const list = useQuery({
    queryKey: ['advisories', q, category, page],
    queryFn: () => advisoriesApi.list({ search: q, advisoryCategoryId: category, page, limit: 9 }),
    placeholderData: (prev) => prev,
  });

  return (
    <div>
      <PageHeader title="Crop Advisory" subtitle="Guidance published by agricultural officers" />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2"><SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search advisories" /></div>
        <FormInput as="select" name="category" aria-label="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All categories' }, ...(cats.data?.data || []).map((c) => ({ value: c.id, label: c.name }))]} />
      </div>
      {list.isLoading ? <LoadingSpinner /> : list.isError ? <ErrorMessage message={errMsg(list.error)} onRetry={list.refetch} /> :
        !list.data.data.length ? <EmptyState title="No advisories found" /> : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.data.data.map((a) => (
                <Link key={a.id} to={`/advisories/${a.id}`} className="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
                  {a.imageUrl && <img src={assetUrl(a.imageUrl)} alt="" className="-mx-5 -mt-5 mb-3 h-36 w-[calc(100%+2.5rem)] max-w-none object-cover" />}
                  <span className="badge bg-green-100 text-green-800">{a.advisoryCategory.name}</span>
                  <h3 className="mt-2 font-semibold">{a.title}</h3>
                  <p className="mt-1 line-clamp-3 text-sm text-gray-600">{a.summary}</p>
                  <p className="mt-3 flex items-center gap-1 text-xs text-gray-500"><BookOpen className="h-3 w-3" /> {a.author?.name || 'Officer'} &middot; {formatDate(a.publishedAt)}</p>
                </Link>
              ))}
            </div>
            <Pagination meta={list.data.meta} onPage={setPage} />
          </>
        )}
    </div>
  );
}
