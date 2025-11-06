'use client';

import { useState, useMemo } from 'react';
import { getNutritionData } from '@/lib/nutrition-data';
import type { NutritionInfo } from '@/lib/types';
import { NutritionCard } from '@/components/nutrition-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter } from 'lucide-react';

export default function NutritionInfoPage() {
  const allItems = useMemo(() => getNutritionData(), []);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [nutrientFilter, setNutrientFilter] = useState('all');

  const filteredItems = useMemo(() => {
    let items = [...allItems];

    // Search filter
    if (searchQuery.trim()) {
      const lowercasedQuery = searchQuery.toLowerCase();
      items = items.filter(item => item.name.toLowerCase().includes(lowercasedQuery));
    }

    // Category filter
    if (categoryFilter !== 'all') {
      items = items.filter(item => item.category.toLowerCase() === categoryFilter);
    }
    
    // Nutrient filter (simple example: high fiber)
    if (nutrientFilter === 'high-fiber') {
        items = items.filter(item => item.fiber > 3);
    }
    if (nutrientFilter === 'high-protein') {
        items = items.filter(item => item.macronutrients.protein > 2);
    }

    return items;
  }, [searchQuery, categoryFilter, nutrientFilter, allItems]);

  return (
    <div className="container py-8 md:py-12">
      <div className="mx-auto max-w-4xl text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight font-headline text-primary sm:text-5xl">Know Your Nutrition</h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          Discover the nutritional value of your favorite fruits and vegetables. Making healthy choices has never been easier!
        </p>
      </div>

      <div className="sticky top-16 z-30 bg-background/95 backdrop-blur-sm -mx-4 px-4 py-4 mb-8 border-b">
        <div className="flex flex-col sm:flex-row items-center gap-4 max-w-5xl mx-auto">
          <div className="relative w-full flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for fruits or vegetables..."
              className="w-full bg-muted pl-9 h-10 rounded-md"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="fruit">Fruits</SelectItem>
                <SelectItem value="vegetable">Vegetables</SelectItem>
              </SelectContent>
            </Select>

            <Select value={nutrientFilter} onValueChange={setNutrientFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by nutrient" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Nutrients</SelectItem>
                <SelectItem value="high-fiber">High in Fiber</SelectItem>
                <SelectItem value="high-protein">High in Protein</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map(item => (
            <NutritionCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">No items found.</p>
          <p className="text-muted-foreground">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
