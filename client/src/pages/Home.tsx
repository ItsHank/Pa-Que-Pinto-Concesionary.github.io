import { useState, useMemo, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CategorySection from "@/components/CategorySection";
import FilterBar from "@/components/FilterBar";
import VehicleCard from "@/components/VehicleCard";
import VIPSelector from "@/components/VIPSelector";
import VehicleSidePanel from "@/components/VehicleSidePanel";
import { Button } from "@/components/ui/button";
import { Search, ChevronDown } from "lucide-react";
import { vehicles, type VehicleCategory, type PriceRange } from "@shared/schema";
import { dealershipConfig } from "@shared/config";
import type { VIPLevel } from "@/lib/vipDiscounts";
import { useDebounce } from "@/hooks/use-debounce";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory | "ALL">("ALL");
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRange | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<"price-asc" | "price-desc" | "name">("price-desc");
  const [vipLevel, setVipLevel] = useState<VIPLevel>("NONE");
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  
  const catalogRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const vehicleRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const isSearching = searchQuery !== debouncedSearchQuery;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleExploreClick = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCategorySelect = (category: VehicleCategory) => {
    setSelectedCategory(category);
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const hasActiveFilters = debouncedSearchQuery || selectedCategory !== "ALL" || selectedPriceRange !== "ALL" || selectedVehicleId !== null;

  const filteredVehicles = useMemo(() => {
    let filtered = vehicles;

    if (debouncedSearchQuery) {
      filtered = filtered.filter(v => 
        v.model.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== "ALL") {
      filtered = filtered.filter(v => v.category === selectedCategory);
    }

    if (selectedPriceRange !== "ALL") {
      filtered = filtered.filter(v => v.priceRange === selectedPriceRange);
    }

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return a.model.localeCompare(b.model);
    });

    return sorted;
  }, [debouncedSearchQuery, selectedCategory, selectedPriceRange, sortBy]);

  const displayedVehicles = useMemo(() => {
    if (selectedVehicleId) {
      return filteredVehicles.filter(v => v.id === selectedVehicleId);
    }
    if (hasActiveFilters || showAll) {
      return filteredVehicles;
    }
    return filteredVehicles.slice(0, 9);
  }, [filteredVehicles, hasActiveFilters, showAll, selectedVehicleId]);

  const vipCardStyles = {
    NONE: {
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/5 border-emerald-500/20",
    },
    PLATINO: {
      text: "text-slate-400",
      bg: "bg-slate-500/5 border-slate-500/20",
    },
    ORO: {
      text: "text-amber-400",
      bg: "bg-amber-500/5 border-amber-500/20",
    },
    DIAMANTE: {
      text: "text-cyan-400",
      bg: "bg-cyan-500/5 border-cyan-500/20",
    },
  };

  const scrollToFilters = () => {
    filterBarRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedPriceRange("ALL");
    setSelectedVehicleId(null);
  };

  const handleVehicleSelect = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedPriceRange("ALL");
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection onExploreClick={handleExploreClick} />
      <CategorySection onCategorySelect={handleCategorySelect} />
      
      <VehicleSidePanel
        isOpen={isSidePanelOpen}
        onClose={() => setIsSidePanelOpen(false)}
        onVehicleSelect={handleVehicleSelect}
      />
      
      <div className={`py-16 px-6 bg-muted/30`} ref={catalogRef}>
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Catálogo Completo
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              {isSearching ? (
                <span className="animate-pulse">Buscando...</span>
              ) : (
                `${filteredVehicles.length} vehículo${filteredVehicles.length !== 1 ? 's' : ''} disponible${filteredVehicles.length !== 1 ? 's' : ''}`
              )}
            </p>

            <div className="mb-8">
              <VIPSelector selectedLevel={vipLevel} onLevelChange={setVipLevel} />
            </div>

            <div ref={filterBarRef}>
              <FilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                selectedPriceRange={selectedPriceRange}
                onPriceRangeChange={setSelectedPriceRange}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onClearFilters={handleClearFilters}
                onOpenVehicleList={() => setIsSidePanelOpen(true)}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-32">
              <p className="text-gray-500 text-lg animate-pulse">Cargando vehículos...</p>
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-2xl text-muted-foreground">
                No se encontraron vehículos con los filtros seleccionados
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedVehicles.map((vehicle) => (
                  <div key={vehicle.id} ref={(el) => { vehicleRefs.current[vehicle.id] = el; }}>
                    <VehicleCard 
                      vehicle={vehicle} 
                      vipLevel={vipLevel}
                      vipCardBg={vipCardStyles[vipLevel].bg}
                      vipTextColor={vipCardStyles[vipLevel].text}
                    />
                  </div>
                ))}
              </div>

              {!hasActiveFilters && !showAll && filteredVehicles.length > 9 && (
                <div className="mt-16 text-center space-y-6">
                  <div className="bg-card border-2 border-dashed border-primary/30 rounded-lg p-8 max-w-2xl mx-auto">
                    <Search className="w-12 h-12 mx-auto mb-4 text-primary/60" />
                    <h3 className="text-2xl font-bold mb-2">¿No encuentras lo que buscas?</h3>
                    <p className="text-muted-foreground mb-6">
                      Usa nuestros filtros de búsqueda para encontrar el vehículo perfecto entre {filteredVehicles.length} opciones disponibles
                    </p>
                    <div className="flex gap-3 justify-center flex-wrap">
                      <Button 
                        onClick={scrollToFilters}
                        size="lg"
                        className="gap-2"
                      >
                        <Search className="w-4 h-4" />
                        Ir a Búsqueda Avanzada
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <footer className="bg-card border-t py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-2">{dealershipConfig.name}</h3>
          <p className="text-muted-foreground">
            {dealershipConfig.tagline}
          </p>
        </div>
      </footer>
    </div>
  );
}
