import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, X, Search } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { useGetCart } from "@workspace/api-client-react";
import { CartDrawer } from "./cart-drawer";
import { AnimatePresence, motion } from "framer-motion";

interface LayoutContextType {
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const LayoutContext = createContext<LayoutContextType | null>(null);

export const useLayout = () => {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error("useLayout must be used within Layout");
  return ctx;
};

export function Layout({ children }: { children: ReactNode }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const sessionId = useSession();

  const { data: cart } = useGetCart(
    { sessionId: sessionId! },
    { query: { enabled: !!sessionId } }
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
  }, [location]);

  const isHome = location === "/";
  const navBg = isHome && !scrolled ? "bg-transparent text-white" : "bg-background/80 backdrop-blur-md border-b text-foreground";
  const logoColor = isHome && !scrolled ? "text-white" : "text-foreground";

  return (
    <LayoutContext.Provider value={{ isCartOpen, setIsCartOpen }}>
      <div className="min-h-screen flex flex-col font-sans">
        {/* Navbar */}
        <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${navBg}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            {/* Mobile menu button */}
            <button 
              className="lg:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Logo */}
            <Link href="/" className={`text-2xl font-bold tracking-widest ${logoColor}`}>
              ÉLITE MODA
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/" className="text-sm uppercase tracking-wider font-medium hover:opacity-70 transition-opacity">Inicio</Link>
              <Link href="/productos" className="text-sm uppercase tracking-wider font-medium hover:opacity-70 transition-opacity">Colección</Link>
              <Link href="/productos?category=nuevos" className="text-sm uppercase tracking-wider font-medium hover:opacity-70 transition-opacity">Novedades</Link>
            </nav>

            {/* Icons */}
            <div className="flex items-center gap-4">
              <Link href="/productos" className="p-2 hover:opacity-70 transition-opacity">
                <Search className="w-5 h-5" />
              </Link>
              <button 
                className="p-2 hover:opacity-70 transition-opacity relative"
                onClick={() => setIsCartOpen(true)}
              >
                <ShoppingBag className="w-5 h-5" />
                {cart?.totalItems ? (
                  <span className="absolute top-1 right-1 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {cart.totalItems}
                  </span>
                ) : null}
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, x: "-100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "-100%" }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
              className="fixed inset-0 z-50 bg-background flex flex-col"
            >
              <div className="p-4 flex justify-between items-center border-b">
                <span className="text-xl font-bold tracking-widest">ÉLITE</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex flex-col p-6 gap-6 text-xl">
                <Link href="/">Inicio</Link>
                <Link href="/productos">Toda la Colección</Link>
                <Link href="/productos?category=nuevos">Novedades</Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-grow flex flex-col">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-foreground text-background py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <h3 className="text-xl font-bold tracking-widest mb-6">ÉLITE MODA</h3>
              <p className="text-muted-foreground max-w-xs">
                Redefiniendo el lujo minimalista. Moda contemporánea para la persona elegante.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider mb-6">Atención al Cliente</h4>
              <ul className="space-y-4 text-muted-foreground">
                <li><a href="#" className="hover:text-white transition-colors">Envíos y Devoluciones</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Guía de Tallas</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contacto</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider mb-6">Newsletter</h4>
              <p className="text-muted-foreground mb-4">Suscríbete para recibir noticias y ofertas exclusives.</p>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="Tu correo electrónico" 
                  className="bg-transparent border-b border-muted-foreground/30 py-2 w-full focus:outline-none focus:border-white transition-colors text-white"
                />
                <button className="border-b border-muted-foreground/30 py-2 px-4 hover:text-white hover:border-white transition-colors">
                  SUSCRIBIR
                </button>
              </div>
            </div>
          </div>
        </footer>

        {/* Cart Drawer Overlay */}
        <CartDrawer />
      </div>
    </LayoutContext.Provider>
  );
}
