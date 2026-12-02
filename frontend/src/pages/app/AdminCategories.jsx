import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../../services';
import { DISTRICTS } from '../../utils/constants';
import PageHeader from '../../components/PageHeader';
import SimpleCrud from '../../components/SimpleCrud';

const tabs = ['Crop categories', 'Crops', 'Markets'];

export default function AdminCategories() {
  const [tab, setTab] = useState(0);
  const cats = useQuery({ queryKey: ['categories'], queryFn: catalogApi.categories });
  const catOptions = (cats.data?.data || []).map((c) => ({ value: c.id, label: c.name }));

  return (
    <div>
      <PageHeader title="Categories & Markets" subtitle="Master data used by listings, prices and advisories" />
      <div className="mb-4 flex gap-2 border-b">
        {tabs.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === i ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-ink'}`}>{t}</button>
        ))}
      </div>

      {tab === 0 && (
        <SimpleCrud embedded noun="Category" queryKey={['categories']} fetcher={catalogApi.categories}
          createFn={catalogApi.createCategory} updateFn={catalogApi.updateCategory} deleteFn={catalogApi.removeCategory}
          fields={[{ name: 'name', label: 'Name' }, { name: 'description', label: 'Description', type: 'textarea' }]}
          columns={[{ key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> }, { key: 'description', header: 'Description' }, { key: 'count', header: 'Crops', render: (r) => r._count?.crops ?? 0 }]} />
      )}
      {tab === 1 && catOptions.length > 0 && (
        <SimpleCrud embedded noun="Crop" queryKey={['crop-types']} fetcher={catalogApi.cropTypes}
          createFn={catalogApi.createCropType} updateFn={catalogApi.updateCropType} deleteFn={catalogApi.removeCropType}
          fields={[{ name: 'name', label: 'Crop name' }, { name: 'categoryId', label: 'Category', type: 'select', options: catOptions, numeric: true }]}
          columns={[{ key: 'name', header: 'Crop', render: (r) => <span className="font-medium">{r.name}</span> }, { key: 'cat', header: 'Category', render: (r) => r.category?.name }]} />
      )}
      {tab === 2 && (
        <SimpleCrud embedded noun="Market" queryKey={['markets']} fetcher={catalogApi.markets}
          createFn={catalogApi.createMarket} updateFn={catalogApi.updateMarket} deleteFn={catalogApi.removeMarket}
          fields={[{ name: 'name', label: 'Market name' }, { name: 'district', label: 'District', type: 'select', options: DISTRICTS.map((d) => ({ value: d, label: d })) }]}
          columns={[{ key: 'name', header: 'Market', render: (r) => <span className="font-medium">{r.name}</span> }, { key: 'district', header: 'District' }]} />
      )}
    </div>
  );
}
