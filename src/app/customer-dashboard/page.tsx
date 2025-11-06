
'use client';

import { useState, useEffect, useRef } from 'react';
import { getProducts, getOrdersByUserId } from '@/lib/data';
import type { Product, Order } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { SlidersHorizontal, ListFilter, Search, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useUI } from '@/context/ui-provider';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';

const vegetableSubCategories = [
  "All Vegetables", "Beans, Brinjals & Okra", "Cabbage & Cauliflower", "Cucumber & Capsicum", "Gourd, Pumpkin, Drumstick", "Leafy Greens", "Roots", "Exotic Vegetables"
];
const fruitSubCategories = [
  "All Fruits", "Exotic Fruits"
];

export default function CustomerDashboardPage() {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  
  const { 
    isHeroVisible, 
    setIsHeroVisible, 
    searchQuery, 
    setSearchQuery,
    isFilterSheetOpen,
    setIsFilterSheetOpen,
    sortBy,
    setSortBy,
    focusSearch,
    setFocusSearch,
  } = useUI();
  
  const [activeFilter, setActiveFilter] = useState("All Vegetables");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const isInitialMount = useRef(true);
  const [purchaseFrequency, setPurchaseFrequency] = useState<Record<string, number>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const [isDesktopFilterVisible, setIsDesktopFilterVisible] = useState(true);

  useEffect(() => {
    // When the search icon is clicked from the bottom nav, focus the input
    if (focusSearch) {
      if (isMobile && mobileSearchInputRef.current) {
        mobileSearchInputRef.current.focus();
      } else if (!isMobile && searchInputRef.current) {
        searchInputRef.current.focus();
      }
      setFocusSearch(false); // Reset the trigger
    }
  }, [focusSearch, isMobile, setFocusSearch]);


  useEffect(() => {
    getProducts().then(products => {
      setAllProducts(products.filter(p => !p.isUpcoming));
    });

    if (user) {
      getOrdersByUserId(user.uid).then(orders => {
        const frequency: Record<string, number> = {};
        orders.forEach(order => {
          order.items.forEach(item => {
            frequency[item.productId] = (frequency[item.productId] || 0) + item.quantity;
          });
        });
        setPurchaseFrequency(frequency);
      });
    }
  }, [user]);

  useEffect(() => {
    let products = [...allProducts];

    if (debouncedSearchQuery.trim()) {
      const lowercasedQuery = debouncedSearchQuery.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(lowercasedQuery) ||
        p.description.toLowerCase().includes(lowercasedQuery) ||
        p.category.toLowerCase().includes(lowercasedQuery) ||
        p.subCategory.toLowerCase().includes(lowercasedQuery)
      );
    } else {
        if (vegetableSubCategories.includes(activeFilter)) {
          products = products.filter(p => p.category === 'Vegetable');
          if (activeFilter !== "All Vegetables") {
            products = products.filter(p => p.subCategory === activeFilter);
          }
        } else if (fruitSubCategories.includes(activeFilter)) {
          products = products.filter(p => p.category === 'Fruit');
          if (activeFilter !== "All Fruits") {
            products = products.filter(p => p.subCategory === activeFilter);
          }
        }
    }
    
    switch (sortBy) {
      case 'price-asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        products.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        products.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default: // relevance (most purchased first)
        products.sort((a, b) => {
            const freqA = purchaseFrequency[a.id] || 0;
            const freqB = purchaseFrequency[b.id] || 0;
            if (freqA !== freqB) {
                return freqB - freqA;
            }
            return a.name.localeCompare(b.name);
        });
        break;
    }

    setFilteredProducts(products);
  }, [activeFilter, sortBy, allProducts, debouncedSearchQuery, purchaseFrequency]);
  
  useEffect(() => {
    const scrollTarget = document.getElementById('product-list-title');

    if (isInitialMount.current) {
      isInitialMount.current = false;
      if (debouncedSearchQuery.trim() && scrollTarget) {
        const timer = setTimeout(() => scrollTarget.scrollIntoView({ behavior: 'smooth' }), 150);
        return () => clearTimeout(timer);
      }
      return; 
    }

    if (scrollTarget && !isHeroVisible) {
      const timer = setTimeout(() => {
          scrollTarget.scrollIntoView({ behavior: 'smooth' });
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [activeFilter, sortBy, debouncedSearchQuery, isHeroVisible]);

  const FilterSidebar = () => (
    <aside className={cn("w-full md:w-64 flex-shrink-0 md:border-r md:sticky md:top-16 md:h-[calc(100vh-4rem)]")}>
      <div className="p-4 h-full overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4 px-2">Shop by Category</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-primary mb-2 px-2">Fresh Vegetables</h4>
            <ul className="space-y-1 text-sm">
              {vegetableSubCategories.map(sub => (
                <li key={sub}>
                  <button
                    onClick={() => {
                      setActiveFilter(sub);
                      setSearchQuery('');
                      setIsHeroVisible(false);
                      if (isMobile) setIsFilterSheetOpen(false);
                    }}
                    className={cn(
                      "w-full text-left p-2 rounded-md hover:bg-muted text-muted-foreground",
                      { "bg-primary/10 text-primary font-semibold border-l-4 border-primary pl-3": activeFilter === sub && !searchQuery }
                    )}
                  >
                    {sub === 'All Vegetables' ? "All" : sub}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-4">
            <h4 className="font-semibold text-primary mb-2 px-2">Fresh Fruits</h4>
            <ul className="space-y-1 text-sm">
              {fruitSubCategories.map(sub => (
                <li key={sub}>
                  <button
                    onClick={() => {
                       setActiveFilter(sub);
                       setSearchQuery('');
                       setIsHeroVisible(false);
                       if (isMobile) setIsFilterSheetOpen(false);
                    }}
                    className={cn(
                      "w-full text-left p-2 rounded-md hover:bg-muted text-muted-foreground",
                      { "bg-primary/10 text-primary font-semibold border-l-4 border-primary pl-3": activeFilter === sub && !searchQuery }
                    )}
                  >
                    {sub === 'All Fruits' ? "All" : sub}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="container mx-auto px-0 sm:px-4">
      <div className={cn(
          "relative w-full rounded-lg overflow-hidden shadow-lg transition-all duration-500 ease-in-out",
          isHeroVisible && !searchQuery ? "h-64 md:h-80 my-4 md:my-8" : "h-0 my-0 opacity-0"
      )}>
          <Image
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop"
              alt="Fresh vegetables hero image"
              fill
              className="object-cover"
              data-ai-hint="fresh vegetables farm"
          />
          <div className="absolute inset-0 bg-black/50 z-10 flex flex-col items-center justify-center text-center p-4">
              <h1 className="text-4xl md:text-5xl font-bold font-headline text-white drop-shadow-lg">
                  Freshness Delivered, Straight from the Farm.
              </h1>
              <p className="mt-4 text-lg text-neutral-200 drop-shadow-md max-w-2xl">
                  The best quality produce, right at your doorstep.
              </p>
              <Button size="lg" className="mt-6" onClick={() => setIsHeroVisible(false)}>
                  Shop Now
              </Button>
          </div>
      </div>

      <div className="flex flex-col md:flex-row">
          <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetContent side="left" className="p-0 w-[80vw] md:hidden">
               <SheetTitle className="sr-only">Product Filters</SheetTitle>
               <FilterSidebar />
            </SheetContent>
          </Sheet>
        
        {isDesktopFilterVisible && (
          <div className="hidden md:block">
            <FilterSidebar />
          </div>
        )}
        
        <main id="product-section" className="flex-1">
           {/* Desktop Controls */}
           <div className="hidden md:flex sticky top-16 z-30 bg-background/95 backdrop-blur-sm -mx-4 px-4 py-4 border-b mb-4">
                <div className="flex flex-row w-full gap-4 items-center">
                    <Button variant="outline" className="w-full sm:w-[180px]" onClick={() => setIsDesktopFilterVisible(!isDesktopFilterVisible)}>
                       <LayoutGrid className="mr-2 h-4 w-4" />
                       {isDesktopFilterVisible ? 'Hide Filters' : 'Show Filters'}
                    </Button>

                    <div className="relative w-full flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            ref={searchInputRef}
                            type="search"
                            placeholder="Search for vegetables, fruits..."
                            className="w-full bg-muted pl-9 h-10 rounded-md"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => {
                                if (isDesktopFilterVisible) {
                                    setIsDesktopFilterVisible(false);
                                }
                            }}
                        />
                    </div>
                    
                    <Select value={sortBy} onValueChange={(value) => {
                        setSortBy(value);
                        setIsHeroVisible(false);
                    }}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <ListFilter className="mr-2 h-4 w-4" />
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="relevance">Relevance</SelectItem>
                            <SelectItem value="price-asc">Price: Low to High</SelectItem>
                            <SelectItem value="price-desc">Price: High to Low</SelectItem>
                            <SelectItem value="name-asc">Name: A-Z</SelectItem>
                            <SelectItem value="name-desc">Name: Z-A</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
           </div>
           
           {/* Mobile Search - Not Sticky */}
           <div className="md:hidden px-4 pt-4">
              <div className="relative w-full max-w-sm mx-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    ref={mobileSearchInputRef}
                    type="search"
                    placeholder="Search for vegetables, fruits..."
                    className="w-full bg-muted pl-9 h-10 rounded-md"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
           </div>

           {/* Mobile Title - Sticky */}
           <div id="product-list-title" className="md:hidden sticky top-16 z-30 bg-background/95 backdrop-blur-sm -mx-4 px-6 py-4 border-b scroll-mt-16">
            <h2 className="text-xl font-bold font-headline">
                {searchQuery ? `Searching for "${searchQuery}"` : activeFilter}
            </h2>
            <p className="text-sm text-muted-foreground">{`${filteredProducts.length} products found`}</p>
           </div>
          
          <div className="p-4">
            <div className="hidden md:block mb-6 scroll-mt-20">
              <h2 className="text-2xl font-bold font-headline">
                {searchQuery ? `Searching for "${searchQuery}"` : activeFilter}
              </h2>
              <p className="text-muted-foreground">{`${filteredProducts.length} products found`}</p>
            </div>
            
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                  <p className="text-muted-foreground text-lg">No products found.</p>
                  <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
