export type Product = {
  id: string;
  name: string;
  price: number; // per kg
  stock: number; // in kg
  image: string;
  category: 'Vegetable' | 'Fruit';
  subCategory: string; // e.g. 'Leafy Greens', 'Root Vegetables', 'Citrus Fruits'
  freshness: 'fresh' | 'peak' | 'expiring';
  isUpcoming?: boolean;
  availabilityDate?: string; // for pre-order
  description: string;
  dataAiHint?: string;
};

export type CartItem = {
  product: Product;
  quantity: number; // in kg
};

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  dataAiHint?: string;
}

export type Order = {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string | null;
  customerContact: string | null;
  date: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'Confirmed' | 'Packed' | 'Out for Delivery' | 'Delivered';
  deliveryAddress: string;
  deliverySchedule: string;
  estimatedDelivery: string;
};

export type User = {
  uid: string;
  name: string;
  email: string | null;
  contactNumber?: string;
  addresses: string[];
};

export type NutritionInfo = {
  id: string;
  name: string;
  image: string;
  dataAiHint: string;
  category: 'Vegetable' | 'Fruit';
  type: 'Leafy' | 'Root' | 'Other'; // for filtering
  calories: number; // per 100g
  macronutrients: {
    carbohydrates: number; // in g
    protein: number; // in g
    fat: number; // in g
  };
  fiber: number; // in g
  vitamins: string[];
  minerals: string[];
  benefit: string;
};
