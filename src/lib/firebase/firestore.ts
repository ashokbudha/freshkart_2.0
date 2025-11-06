
'use server';

import { db } from './admin';
import type { User, Order } from '@/lib/types';

// Helper to ensure db is initialized before use
const ensureDb = () => {
    if (!db) {
        throw new Error("Firebase Admin SDK is not initialized. Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in your server environment.");
    }
    return db;
}

export const createUserProfile = async (userData: { uid: string; email: string | null; name: string; contactNumber: string }) => {
  try {
    const firestore = ensureDb();
    const userRef = firestore.collection('users').doc(userData.uid);
    const data: User = {
      uid: userData.uid,
      email: userData.email,
      name: userData.name,
      contactNumber: userData.contactNumber,
      addresses: [],
    };
    await userRef.set(data);
    return data;
  } catch (error) {
    console.error('[firestore.ts] Error creating user profile:', error);
    // Re-throwing is important here so the signup flow can catch it and show an error to the user.
    throw new Error('Failed to create user profile in the database.');
  }
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
  try {
    const firestore = ensureDb();
    const userRef = firestore.collection('users').doc(uid);
    const userSnap = await userRef.get();
    if (userSnap.exists) {
      return userSnap.data() as User;
    }
    return null;
  } catch (error) {
    console.error(`[firestore.ts] Error fetching user profile for UID ${uid}:`, error);
    // Returning null allows the AuthProvider to handle the error gracefully by logging the user out.
    return null;
  }
};

export const updateUserProfile = async (uid: string, data: Partial<Pick<User, 'name' | 'addresses' | 'contactNumber'>>) => {
  try {
    const firestore = ensureDb();
    const userRef = firestore.collection('users').doc(uid);
    await userRef.update(data);
  } catch (error) {
    console.error(`[firestore.ts] Error updating user profile for UID ${uid}:`, error);
    throw new Error('Failed to update user profile.');
  }
};

// Order Management
export const addOrder = async (orderData: Omit<Order, 'id'>): Promise<Order> => {
    try {
        const firestore = ensureDb();
        const docRef = await firestore.collection('orders').add(orderData);
        return {
            id: docRef.id,
            ...orderData
        };
    } catch (error) {
        console.error('[firestore.ts] Error adding order:', error);
        throw new Error('Failed to save order to the database.');
    }
}

export const getOrdersByUserId = async (userId: string): Promise<Order[]> => {
    try {
        const firestore = ensureDb();
        const q = firestore.collection('orders').where('userId', '==', userId);
        const querySnapshot = await q.get();
        const orders: Order[] = [];
        querySnapshot.forEach((doc) => {
            orders.push({ id: doc.id, ...doc.data() } as Order);
        });
        return orders;
    } catch (error) {
        console.error(`[firestore.ts] Error fetching orders for UID ${userId}:`, error);
        // Return an empty array on failure so the UI can display "No orders" instead of crashing.
        return [];
    }
}
