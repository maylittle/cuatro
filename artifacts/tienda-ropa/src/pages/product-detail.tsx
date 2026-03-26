import { useState } from "react";
import { useParams } from "wouter";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { useLayout } from "@/components/layout";
import { Loader2, Check, Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, isError } = useGetProduct(Number(id));
  
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [activeImage, setActiveImage] = useState<string>("");

  const sessionId = useSession();
  const { setIsCartOpen } = useLayout();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId: sessionId! }) });
        toast({
          title: "Añadido al carrito",
          description: `${product?.name} fue añadido a tu carrito.`,
        });
        setIsCartOpen(true);
      }
    }
  });

  const handleAddToCart = () => {
    if (!product || !sessionId) return;
    
    if (!selectedSize && product.sizes?.length > 0) {
      toast({ title: "Falta información", description: "Por favor selecciona una talla.", variant: "destructive" });
      return;
    }
    if (!selectedColor && product.colors?.length > 0) {
      toast({ title: "Falta información", description: "Por favor selecciona un color.", variant: "destructive" });
      return;
    }

    addToCart.mutate({
      data: {
        sessionId,
        productId: product.id,
        quantity: 1,
        size: selectedSize || "Única",
        color: selectedColor || "Único"
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">Producto no encontrado</h2>
        <p className="text-muted-foreground">Lo sentimos, el producto que buscas no existe o fue retirado.</p>
      </div>
    );
  }

  const displayImage = activeImage || product.imageUrl;
  const allImages = [product.imageUrl, ...(product.images || [])].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
        
        {/* Images */}
        <div className="w-full lg:w-1/2 flex flex-col-reverse lg:flex-row gap-4 lg:gap-6">
          <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible scrollbar-hide">
            {allImages.map((img, i) => (
              <button 
                key={i} 
                onClick={() => setActiveImage(img)}
                className={`shrink-0 w-20 h-24 bg-muted overflow-hidden border-2 transition-all ${displayImage === img ? 'border-foreground' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={img} alt={`Vista ${i+1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex-1 aspect-[3/4] bg-muted relative">
            <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
            {product.isNew && (
              <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest px-3 py-1.5">
                Nuevo
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <div className="mb-2 text-sm text-muted-foreground uppercase tracking-widest">
            {product.categoryName}
          </div>
          <h1 className="text-3xl lg:text-4xl font-display mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="text-2xl font-medium">${product.price.toFixed(2)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-lg text-muted-foreground line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-8">
            <div className="flex text-yellow-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating || 5) ? 'fill-current' : 'opacity-30'}`} />
              ))}
            </div>
            <span className="ml-2">({product.reviewCount || 0} reseñas)</span>
          </div>

          <p className="text-muted-foreground mb-10 leading-relaxed">
            {product.description}
          </p>

          <div className="space-y-8 mb-10">
            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium uppercase tracking-wider">Color</span>
                  <span className="text-sm text-muted-foreground">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 border text-sm transition-all ${selectedColor === color ? 'border-foreground bg-foreground text-background' : 'border-border hover:border-foreground/50'}`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium uppercase tracking-wider">Talla</span>
                  <button className="text-sm text-muted-foreground underline">Guía de tallas</button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-12 h-12 flex items-center justify-center border text-sm transition-all ${selectedSize === size ? 'border-foreground bg-foreground text-background' : 'border-border hover:border-foreground/50'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={addToCart.isPending || !product.inStock}
            className={`w-full py-4 uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-all
              ${product.inStock 
                ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0' 
                : 'bg-muted text-muted-foreground cursor-not-allowed'}
            `}
          >
            {addToCart.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : !product.inStock ? (
              "Agotado"
            ) : (
              <>Añadir al carrito</>
            )}
          </button>

          {/* Accordions / Additional info */}
          <div className="mt-12 border-t pt-8 space-y-6">
            <div>
              <h4 className="font-bold text-sm uppercase tracking-wider mb-2">Composición y Cuidados</h4>
              <p className="text-sm text-muted-foreground">Lavar a máquina en frío. No usar blanqueador. Planchar a baja temperatura si es necesario.</p>
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-wider mb-2">Envío y Devoluciones</h4>
              <p className="text-sm text-muted-foreground">Envío gratuito en pedidos superiores a $200. Devoluciones gratuitas en un plazo de 30 días.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
