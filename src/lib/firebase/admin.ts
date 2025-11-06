import admin from 'firebase-admin';

// Initialize Firebase Admin SDK.
// This is done in a try-catch to prevent crashing the server if the environment variables are not set.
if (!admin.apps.length) {
  try {
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };
    
    // The cert method throws if creds are missing, so this check is good for clarity.
    if (serviceAccount.projectId && serviceAccount.clientEmail && serviceAccount.privateKey) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    }
  } catch (error: any) {
    console.warn(
        'Firebase Admin SDK initialization failed. ' +
        'This can be ignored if you are not using server-side Firebase features. ' +
        'To enable, set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in your .env file.'
    );
  }
}

// Export null if the app is not initialized, otherwise export the firestore and auth instances.
const db = admin.apps.length > 0 ? admin.firestore() : null;
const authAdmin = admin.apps.length > 0 ? admin.auth() : null;

export { db, authAdmin };
