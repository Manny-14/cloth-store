import { collection, doc, setDoc } from "firebase/firestore"; 
import { auth, db } from "../firebase";
import { ensureStripePriceForProduct } from "../../src/helper/stripe";

export async function uploadProduct(productData) {
    try {
        // New document reference with auto ID in 'products' collection
        const newProductRef = doc(collection(db, "products"));

        // Add timestamp field
        const productWithTimestamp = {
            ...productData,
            timestamp: new Date().toISOString(),
        };

        const stripeSync = await ensureStripePriceForProduct({
            productData: productWithTimestamp,
            authToken: await auth.currentUser?.getIdToken(),
        });

        const productWithStripe = {
            ...productWithTimestamp,
            stripeProductId: stripeSync?.stripeProductId || "",
            stripePriceId: stripeSync?.stripePriceId || "",
            stripeCurrency: stripeSync?.currency || "usd",
            stripeUnitAmount: stripeSync?.unitAmount || 0,
        };

        await setDoc(newProductRef, productWithStripe);

        // The product is already saved with its Stripe IDs.
        try {
            await ensureStripePriceForProduct({
                productId: newProductRef.id,
                productData: productWithStripe,
                authToken: await auth.currentUser?.getIdToken(),
            });
        } catch (error) {
            console.warn("Product saved, but follow-up Stripe sync failed:", error);
            return { id: newProductRef.id, stripeSyncFailed: true };
        }

        return { id: newProductRef.id, stripeSyncFailed: false };
    } catch (error) {
        console.error("Error uploading product:", error);
        throw error;
    }
}
