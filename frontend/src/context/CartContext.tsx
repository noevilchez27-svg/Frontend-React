import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { CartItem, Producto, Talla } from '../types';

interface CartContextType {
    items: CartItem[];
    addToCart: (producto: Producto, talla: Talla) => void;
    removeFromCart: (productoId: number, tallaId: number) => void;
    updateQuantity: (productoId: number, tallaId: number, cantidad: number) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
    children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
    const [items, setItems] = useState<CartItem[]>(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(items));
    }, [items]);

    const addToCart = (producto: Producto, talla: Talla): void => {
        setItems((prevItems) => {
            const existingItem = prevItems.find(
                (item) => item.producto.id === producto.id && item.talla.id === talla.id
            );

            if (existingItem) {
                return prevItems.map((item) =>
                    item.producto.id === producto.id && item.talla.id === talla.id
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }

            return [...prevItems, { producto, talla, cantidad: 1 }];
        });
    };

    const removeFromCart = (productoId: number, tallaId: number): void => {
        setItems((prevItems) =>
            prevItems.filter(
                (item) => !(item.producto.id === productoId && item.talla.id === tallaId)
            )
        );
    };

    const updateQuantity = (productoId: number, tallaId: number, cantidad: number): void => {
        if (cantidad <= 0) {
            removeFromCart(productoId, tallaId);
            return;
        }

        setItems((prevItems) =>
            prevItems.map((item) =>
                item.producto.id === productoId && item.talla.id === tallaId
                    ? { ...item, cantidad }
                    : item
            )
        );
    };

    const clearCart = (): void => {
        setItems([]);
    };

    const getTotalItems = (): number => {
        return items.reduce((total, item) => total + item.cantidad, 0);
    };

    const getTotalPrice = (): number => {
        return items.reduce((total, item) => total + item.producto.precio * item.cantidad, 0);
    };

    return (
        <CartContext.Provider
            value={{
                items,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                getTotalItems,
                getTotalPrice,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = (): CartContextType => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart debe ser usado dentro de un CartProvider');
    }
    return context;
};
