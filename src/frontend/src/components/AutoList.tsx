import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Edit, Car } from 'lucide-react';
import AutoForm from './AutoForm';
import type { Auto } from '../backend';

interface AutoListProps {
  autos: Auto[];
}

export default function AutoList({ autos }: AutoListProps) {
  const [editingAuto, setEditingAuto] = useState<Auto | null>(null);

  if (autos.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No autos added yet. Click "Add Auto" to get started.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {autos.map((auto) => (
          <Card key={auto.code} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{auto.code}</CardTitle>
                <Badge variant={auto.isCollected ? 'default' : 'secondary'} className={auto.isCollected ? 'bg-emerald-500' : ''}>
                  {auto.isCollected ? 'Collected' : 'Pending'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Driver:</span>
                  <p className="font-medium">{auto.driverName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Auto Number:</span>
                  <p className="font-medium">{auto.autoNumber}</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-4"
                onClick={() => setEditingAuto(auto)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!editingAuto} onOpenChange={(open) => !open && setEditingAuto(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Auto</DialogTitle>
          </DialogHeader>
          {editingAuto && (
            <AutoForm auto={editingAuto} onSuccess={() => setEditingAuto(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
