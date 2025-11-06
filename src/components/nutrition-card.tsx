'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { NutritionInfo } from '@/lib/types';
import { Flame, Droplet, Beef, Wheat, Leaf, Gem } from 'lucide-react';

interface NutritionCardProps {
  item: NutritionInfo;
}

export function NutritionCard({ item }: NutritionCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={item.image}
            alt={item.name}
            layout="fill"
            objectFit="cover"
            data-ai-hint={item.dataAiHint}
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col p-4">
        <CardTitle className="mb-2 font-headline text-xl">{item.name}</CardTitle>
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge variant="secondary">{item.category}</Badge>
          <Badge variant="outline">{item.type}</Badge>
        </div>
        <div className="mb-4 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-primary" />
            <span><strong>Calories:</strong> {item.calories} kcal per 100g</span>
          </div>
          <div className="flex items-center gap-2">
            <Wheat className="h-4 w-4 text-amber-600" />
            <span><strong>Carbs:</strong> {item.macronutrients.carbohydrates}g</span>
          </div>
          <div className="flex items-center gap-2">
            <Beef className="h-4 w-4 text-red-600" />
            <span><strong>Protein:</strong> {item.macronutrients.protein}g</span>
          </div>
          <div className="flex items-center gap-2">
            <Droplet className="h-4 w-4 text-yellow-500" />
            <span><strong>Fat:</strong> {item.macronutrients.fat}g</span>
          </div>
           <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-green-600" />
            <span><strong>Fiber:</strong> {item.fiber}g</span>
          </div>
        </div>
        <div className="mb-4">
            <h4 className="font-semibold text-base mb-2 flex items-center gap-2"><Gem className="h-4 w-4 text-purple-500" />Key Nutrients</h4>
            <div className="flex flex-wrap gap-1 text-xs">
                {item.vitamins.map(v => <Badge key={v} variant="outline" className="border-blue-400 text-blue-600">{v}</Badge>)}
                {item.minerals.map(m => <Badge key={m} variant="outline" className="border-teal-400 text-teal-600">{m}</Badge>)}
            </div>
        </div>

        <p className="mt-auto text-sm text-muted-foreground italic">"{item.benefit}"</p>
      </CardContent>
    </Card>
  );
}
