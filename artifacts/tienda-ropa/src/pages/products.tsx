import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Loader2, SlidersHorizontal, Search } from "lucide-react";

export default function Products() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [priceRange, setPriceRange] = useState<number | undefined>();

  const { data: categories } = useListCategories();
  const { data: products, isLoading } = useListProducts({
    search: search || undefined,
    categoryId: selectedCategory,
    maxPrice: priceRange
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full min-h-screen">
      
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-display mb-4">La Colección</h1>
        <p className="text-muted-foreground max-w-2xl">
          Explora nuestra selección completa de ropa y accesorios. Encuentra tu estilo con nuestras piezas de diseño minimalista y elegante.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-10">
          {/* Search */}
          <div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Buscar..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border-b border-border py-2 pl-8 focus:outline-none focus:border-foreground transition-colors bg-transparent"
              />
              <Search className="w-4 h-4 absolute left-0 top-3 text-muted-foreground" />
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Categorías
            </h3>
            <div className="space-y-3">
              <button 
                onClick={() => setSelectedCategory(undefined)}
                className={`block text-sm transition-colors ${!selectedCategory ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Todas las categorías
              </button>
              {categories?.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`block text-sm transition-colors ${selectedCategory === cat.id ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Precio Máximo</h3>
            <div className="space-y-4">
              <input 
                type="range" 
                min="0" 
                max="1000" 
                step="50"
                value={priceRange || 1000}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>$0</span>
                <span>${priceRange || 1000}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="py-32 flex justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
            </div>
          ) : !products?.length ? (
            <div className="py-32 text-center">
              <p className="text-lg text-muted-foreground">No se encontraron productos con estos filtros.</p>
              <button 
                onClick={() => { setSearch(""); setSelectedCategory(undefined); setPriceRange(undefined); }}
                className="mt-4 text-sm underline hover:no-underline transition-all"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
