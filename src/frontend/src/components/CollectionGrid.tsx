import { useState } from 'react';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Card } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import MarkCollectionModal from './MarkCollectionModal';
import type { Auto } from '../backend';

interface CollectionGridProps {
  autos: Auto[];
}

export default function CollectionGrid({ autos }: CollectionGridProps) {
  const { data: userProfile } = useGetCallerUserProfile();
  const [selectedAuto, setSelectedAuto] = useState<Auto | null>(null);

  const isFieldStaff = userProfile?.role === 'FieldStaff';

  const sortedAutos = [...autos].sort((a, b) => {
    const aNum = parseInt(a.code.split('-')[1] || '0');
    const bNum = parseInt(b.code.split('-')[1] || '0');
    return aNum - bNum;
  });

  const handleBoxClick = (auto: Auto) => {
    if (!auto.isCollected && isFieldStaff) {
      setSelectedAuto(auto);
    }
  };

  if (autos.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground">No autos available for collection tracking.</p>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {sortedAutos.map((auto) => (
          <button
            key={auto.code}
            onClick={() => handleBoxClick(auto)}
            disabled={auto.isCollected || !isFieldStaff}
            className={`
              relative min-h-[100px] rounded-lg border-2 transition-all duration-200
              flex flex-col items-center justify-center p-3 text-center
              ${auto.isCollected
                ? 'bg-emerald-500 border-emerald-600 text-white cursor-default'
                : 'bg-card border-slate-300 dark:border-slate-600 hover:border-emerald-500 hover:shadow-md cursor-pointer'
              }
              ${!isFieldStaff && !auto.isCollected ? 'cursor-default opacity-75' : ''}
            `}
          >
            <span className="text-lg font-bold mb-1">{auto.code}</span>
            <span className="text-xs opacity-90">{auto.driverName}</span>
            {auto.isCollected && (
              <CheckCircle2 className="absolute top-2 right-2 h-5 w-5" />
            )}
          </button>
        ))}
      </div>

      {selectedAuto && (
        <MarkCollectionModal
          auto={selectedAuto}
          open={!!selectedAuto}
          onClose={() => setSelectedAuto(null)}
        />
      )}
    </>
  );
}
