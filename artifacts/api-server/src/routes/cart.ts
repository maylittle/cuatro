import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  GetCartQueryParams,
  AddToCartBody,
  UpdateCartItemParams,
  UpdateCartItemBody,
  RemoveFromCartParams,
  RemoveFromCartQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildCart(sessionId: string) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      productName: productsTable.name,
      productImageUrl: productsTable.imageUrl,
      price: productsTable.price,
      quantity: cartItemsTable.quantity,
      size: cartItemsTable.size,
      color: cartItemsTable.color,
      sessionId: cartItemsTable.sessionId,
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  const formatted = items.map((item) => ({
    ...item,
    price: parseFloat(item.price),
  }));

  const totalItems = formatted.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = formatted.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    items: formatted,
    totalItems,
    totalPrice: Math.round(totalPrice * 100) / 100,
  };
}

router.get("/cart", async (req, res) => {
  try {
    const { sessionId } = GetCartQueryParams.parse(req.query);
    const cart = await buildCart(sessionId);
    res.json(cart);
  } catch (err) {
    req.log.error({ err }, "Error getting cart");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cart", async (req, res) => {
  try {
    const body = AddToCartBody.parse(req.body);

    const existing = await db
      .select()
      .from(cartItemsTable)
      .where(
        and(
          eq(cartItemsTable.sessionId, body.sessionId),
          eq(cartItemsTable.productId, body.productId),
          eq(cartItemsTable.size, body.size),
          eq(cartItemsTable.color, body.color)
        )
      );

    if (existing.length > 0) {
      await db
        .update(cartItemsTable)
        .set({ quantity: existing[0].quantity + body.quantity })
        .where(eq(cartItemsTable.id, existing[0].id));
    } else {
      await db.insert(cartItemsTable).values({
        sessionId: body.sessionId,
        productId: body.productId,
        quantity: body.quantity,
        size: body.size,
        color: body.color,
      });
    }

    const cart = await buildCart(body.sessionId);
    res.json(cart);
  } catch (err) {
    req.log.error({ err }, "Error adding to cart");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/cart/:itemId", async (req, res) => {
  try {
    const { itemId } = UpdateCartItemParams.parse({ itemId: parseInt(req.params.itemId) });
    const body = UpdateCartItemBody.parse(req.body);

    await db
      .update(cartItemsTable)
      .set({ quantity: body.quantity })
      .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.sessionId, body.sessionId)));

    const cart = await buildCart(body.sessionId);
    res.json(cart);
  } catch (err) {
    req.log.error({ err }, "Error updating cart item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cart/:itemId", async (req, res) => {
  try {
    const { itemId } = RemoveFromCartParams.parse({ itemId: parseInt(req.params.itemId) });
    const { sessionId } = RemoveFromCartQueryParams.parse(req.query);

    await db
      .delete(cartItemsTable)
      .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.sessionId, sessionId)));

    const cart = await buildCart(sessionId);
    res.json(cart);
  } catch (err) {
    req.log.error({ err }, "Error removing from cart");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
