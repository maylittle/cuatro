import { Link } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";

export default function Home() {
  const { data: products, isLoading } = useListProducts({ maxPrice: 9999 });

  const featuredProducts = products?.filter(p => p.isFeatured).slice(0, 4) || products?.slice(0, 4) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-fashion.png`} 
            alt="Élite Moda Collection" 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/20" /> {/* Subtle overlay for text readability */}
        </div>
        
        <div className="relative z-10 text-center text-white px-4 mt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-light tracking-tight mb-6 font-display"
          >
            Nueva Colección
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl font-light mb-10 max-w-xl mx-auto opacity-90"
          >
            Descubre piezas atemporales diseñadas con precisión y confeccionadas para la elegancia moderna.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link 
              href="/productos" 
              className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 uppercase tracking-widest text-sm font-medium hover:bg-white/90 hover:scale-105 transition-all duration-300"
            >
              Explorar <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-display tracking-tight mb-2">Piezas Destacadas</h2>
            <p className="text-muted-foreground">Selección curada para esta temporada</p>
          </div>
          <Link href="/productos" className="hidden md:flex items-center gap-2 text-sm font-medium uppercase tracking-wider hover:text-muted-foreground transition-colors">
            Ver todo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Categories Banners */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/productos?category=vestidos" className="group relative aspect-[3/4] overflow-hidden bg-secondary">
            <img 
              src={`${import.meta.env.BASE_URL}images/category-dresses.png`}
              alt="Vestidos" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8">
              <div>
                <h3 className="text-white text-2xl font-light tracking-wider mb-2">Vestidos</h3>
                <span className="text-white/80 text-sm uppercase tracking-widest flex items-center gap-2 group-hover:text-white transition-colors">
                  Comprar <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                </span>
              </div>
            </div>
          </Link>
          
          <Link href="/productos?category=abrigos" className="group relative aspect-[3/4] overflow-hidden bg-secondary">
            <img 
              src={`${import.meta.env.BASE_URL}images/category-outerwear.png`}
              alt="Abrigos" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8">
              <div>
                <h3 className="text-white text-2xl font-light tracking-wider mb-2">Prendas de Exterior</h3>
                <span className="text-white/80 text-sm uppercase tracking-widest flex items-center gap-2 group-hover:text-white transition-colors">
                  Comprar <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                </span>
              </div>
            </div>
          </Link>
          
          <Link href="/productos?category=accesorios" className="group relative aspect-[3/4] overflow-hidden bg-secondary">
            <img 
              src={`${import.meta.env.BASE_URL}images/category-accessories.png`}
              alt="Accesorios" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8">
              <div>
                <h3 className="text-white text-2xl font-light tracking-wider mb-2">Accesorios</h3>
                <span className="text-white/80 text-sm uppercase tracking-widest flex items-center gap-2 group-hover:text-white transition-colors">
                  Comprar <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Brand Value */}
      <section className="py-32 bg-secondary mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display mb-6">El Arte de Vestir</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Creemos en crear moda que trasciende las temporadas. Cada pieza en nuestra colección es meticulosamente diseñada con un enfoque en la calidad impecable, siluetas modernas y lujo discreto.
          </p>
        </div>
      </section>
    </div>
  );
}
