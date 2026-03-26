import { useLayout } from "./layout";
import { useSession } from "@/hooks/use-session";
import { useGetCart, useUpdateCartItem, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { X, Minus, Plus, ShoppingBag, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function CartDrawer() {
  const { isCartOpen, setIsCartOpen } = useLayout();
  const sessionId = useSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: cart, isLoading } = useGetCart(
    { sessionId: sessionId! },
    { query: { enabled: !!sessionId && isCartOpen } }
  );

  const updateItem = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId: sessionId! }) });
      }
    }
  });

  const removeItem = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId: sessionId! }) });
      }
    }
  });

  const handleUpdateQuantity = (itemId: number, currentQty: number, change: number) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    updateItem.mutate({ itemId, data: { sessionId: sessionId!, quantity: newQty } });
  };

  const handleRemove = (itemId: number) => {
    removeItem.mutate({ itemId, params: { sessionId: sessionId! } });
  };

  const handleCheckout = () => {
    toast({
      title: "Pedido confirmado",
      description: "Esta es una simulación. Gracias por su compra en Élite Moda.",
    });
    setIsCartOpen(false);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-background shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold tracking-widest uppercase">Tu Carrito</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-muted rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : !cart || cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">Tu carrito está vacío</h3>
                    <p className="text-muted-foreground mt-2 max-w-[250px]">
                      Parece que aún no has añadido nada a tu carrito.
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="mt-4 px-8 py-3 bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors uppercase tracking-wider text-sm"
                  >
                    Empezar a comprar
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-24 h-32 bg-muted rounded-md overflow-hidden shrink-0">
                        {item.productImageUrl ? (
                          <img src={item.productImageUrl} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-secondary">Img</div>
                        )}
                      </div>
                      
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{item.productName}</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              {item.color} / {item.size}
                            </p>
                          </div>
                          <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center border rounded-md">
                            <button 
                              onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                              disabled={updateItem.isPending}
                              className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <button 
                              onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                              disabled={updateItem.isPending}
                              className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          
                          <button 
                            onClick={() => handleRemove(item.id)}
                            disabled={removeItem.isPending}
                            className="text-xs text-muted-foreground underline hover:text-destructive transition-colors"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart && cart.items.length > 0 && (
              <div className="p-6 border-t bg-background">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-lg font-medium">Subtotal</span>
                  <span className="text-xl font-bold">${cart.totalPrice.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-6 text-center">
                  Impuestos y gastos de envío calculados en el pago
                </p>
                <button 
                  onClick={handleCheckout}
                  className="w-full py-4 bg-primary text-primary-foreground font-bold tracking-widest uppercase hover:bg-primary/90 hover:shadow-xl hover:-translate-y-0.5 transition-all active:translate-y-0"
                >
                  Proceder al Pago
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
