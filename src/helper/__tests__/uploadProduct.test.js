import { beforeEach, describe, expect, it, vi } from "vitest";
import { setDoc } from "firebase/firestore";
import { uploadProduct } from "../../../firebase/products/uploadProduct";
import { ensureStripePriceForProduct } from "../stripe";

vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  doc: vi.fn(() => ({ id: "product-1" })),
  setDoc: vi.fn(),
}));

vi.mock("../../../firebase/firebase", () => ({
  auth: { currentUser: { getIdToken: async () => "test-token" } },
  db: {},
}));

vi.mock("../stripe", () => ({ ensureStripePriceForProduct: vi.fn() }));

describe("product upload", () => {
  const product = { productName: "Towel", price: 20 };
  const stripePrice = { stripeProductId: "prod_1", stripePriceId: "price_1", unitAmount: 2000 };

  beforeEach(() => {
    setDoc.mockReset().mockResolvedValue(undefined);
    ensureStripePriceForProduct.mockReset().mockResolvedValue(stripePrice);
  });

  it("returns the saved product when the follow-up Stripe sync succeeds", async () => {
    await expect(uploadProduct(product)).resolves.toEqual({ id: "product-1", stripeSyncFailed: false });
    expect(setDoc).toHaveBeenCalledOnce();
  });

  it("reports the product as saved when only the follow-up Stripe sync fails", async () => {
    ensureStripePriceForProduct.mockResolvedValueOnce(stripePrice).mockRejectedValueOnce(new Error("Network error"));

    await expect(uploadProduct(product)).resolves.toEqual({ id: "product-1", stripeSyncFailed: true });
    expect(setDoc).toHaveBeenCalledOnce();
    expect(setDoc).toHaveBeenCalledWith(
      { id: "product-1" },
      expect.objectContaining({ stripeProductId: "prod_1", stripePriceId: "price_1" })
    );
    expect(ensureStripePriceForProduct).toHaveBeenLastCalledWith(expect.objectContaining({ productId: "product-1" }));
  });

  it("rejects a failed Firestore write without attempting the follow-up sync", async () => {
    setDoc.mockRejectedValueOnce(new Error("Write failed"));

    await expect(uploadProduct(product)).rejects.toThrow("Write failed");
    expect(ensureStripePriceForProduct).toHaveBeenCalledOnce();
  });

});
