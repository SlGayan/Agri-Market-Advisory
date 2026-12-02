import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Sprout } from 'lucide-react';
import { formatLKR, assetUrl } from '../utils/format';
import StatusBadge from './StatusBadge';

const cropImages = {
  carrot: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Carrots_and_potatoes_from_Talipapa.jpg/960px-Carrots_and_potatoes_from_Talipapa.jpg',
  cabbage: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Cabbage%2C_Wirral_flower_and_vegetable_show_-_DSC08221.JPG/960px-Cabbage%2C_Wirral_flower_and_vegetable_show_-_DSC08221.JPG',
  beans: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Green_beans_with_olive_vegetable.jpg/960px-Green_beans_with_olive_vegetable.jpg',
  banana: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Bunch_of_bananas_on_sale.jpg/960px-Bunch_of_bananas_on_sale.jpg',
  pumpkin: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Pumpkin_jam_and_pumpkins.jpg/960px-Pumpkin_jam_and_pumpkins.jpg',
  brinjal: 'https://images.unsplash.com/photo-1790944314824-47fde6a70521?auto=format&fit=crop&w=960&q=80',
  eggplant: 'https://images.unsplash.com/photo-1790944314824-47fde6a70521?auto=format&fit=crop&w=960&q=80',
  potato: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Food-healthy-vegetables-potatoes_%2823958160949%29.jpg/960px-Food-healthy-vegetables-potatoes_%2823958160949%29.jpg',
  'green chilli': 'https://images.unsplash.com/photo-1617692913859-e492ea72afb7?auto=format&fit=crop&w=960&q=80',
  'green chili': 'https://images.unsplash.com/photo-1617692913859-e492ea72afb7?auto=format&fit=crop&w=960&q=80',
};

export default function ListingCard({ listing }) {
  const [imageFailed, setImageFailed] = useState(false);
  const img = assetUrl(listing.imageUrl) || cropImages[listing.crop?.name?.toLowerCase()];
  return (
    <Link to={`/marketplace/${listing.id}`} className="card group overflow-hidden !p-0 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-40 items-center justify-center bg-green-50">
        {img && !imageFailed ? <img src={img} alt={listing.title} className="h-full w-full object-cover" loading="lazy" onError={() => setImageFailed(true)} /> : <Sprout className="h-12 w-12 text-green-300" />}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold group-hover:text-primary">{listing.title}</h3>
          <StatusBadge status={listing.status} />
        </div>
        <p className="mt-1 text-lg font-bold text-primary">{formatLKR(listing.pricePerKg)} <span className="text-xs font-normal text-gray-500">/ kg</span></p>
        <p className="mt-1 text-sm text-gray-600">{listing.quantityKg} kg available</p>
        <p className="mt-2 flex items-center gap-1 text-xs text-gray-500"><MapPin className="h-3 w-3" /> {listing.location ? `${listing.location}, ` : ''}{listing.district}</p>
        <p className="mt-1 text-xs text-gray-500">by {listing.farmer?.name}</p>
      </div>
    </Link>
  );
}
