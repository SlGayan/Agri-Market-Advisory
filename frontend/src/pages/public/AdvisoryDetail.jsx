import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { advisoriesApi } from '../../services';
import { errMsg } from '../../services/api';
import { assetUrl, formatDate, lines } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

export default function AdvisoryDetail() {
  const { id } = useParams();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['advisory', id], queryFn: () => advisoriesApi.get(id) });
  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage message={errMsg(error)} onRetry={refetch} />;
  const a = data.data;
  const prac = lines(a.practices);
  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/advisories" className="text-sm text-primary hover:underline">&larr; All advisories</Link>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="badge bg-green-100 text-green-800">{a.advisoryCategory.name}</span>
        {a.cropCategory && <span className="badge bg-amber-100 text-amber-800">{a.cropCategory.name}</span>}
        {a.status === 'DRAFT' && <span className="badge bg-gray-200 text-gray-700">Draft (only you can see this)</span>}
      </div>
      <h1 className="mt-3 text-3xl font-bold">{a.title}</h1>
      <p className="mt-2 text-sm text-gray-500">By {a.author?.name || 'Agricultural Officer'}{a.author?.officerProfile?.designation ? `, ${a.author.officerProfile.designation}` : ''} &middot; {formatDate(a.publishedAt || a.createdAt)}</p>
      {a.imageUrl && <img src={assetUrl(a.imageUrl)} alt="" className="mt-4 w-full rounded-xl" />}
      <p className="mt-4 text-lg text-gray-700">{a.summary}</p>
      <div className="mt-4 whitespace-pre-line text-gray-800">{a.content}</div>
      {prac.length > 0 && (
        <div className="card mt-6">
          <h2 className="mb-2 text-lg font-semibold">Recommended practices</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">{prac.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      )}
    </article>
  );
}
