
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Stripe = require("stripe");

const app = express();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors({
  origin: process.env.FRONTEND_URL
}));

app.use(express.json({limit: "10kb"}));

const catalog = {
  concert01: {
    name: "Live Music Experience",
    price: 3500
  },
  festival01: {
    name: "Summer Festival",
    price: 4900
  },
  sport01: {
    name: "Football Championship",
    price: 2500
  },
  show01: {
    name: "Theatre Night",
    price: 3000
  },
  party01: {
    name: "Electro Night",
    price: 2000
  }
};

app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const items = req.body.items;

    if (!Array.isArray(items) || items.length === 0 || items.length > 10) {
      return res.status(400).json({error: "Panier invalide."});
    }

    const ids = new Set();

    const line_items = items.map(item => {
      const event = catalog[item.id];
      const quantity = item.quantity;

      if (
        !event ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10 ||
        ids.has(item.id)
      ) {
        throw new Error("Événement ou quantité invalide.");
      }

      ids.add(item.id);

      return {
        price_data: {
          currency: "eur",
          product_data: {
            name: event.name
          },
          unit_amount: event.price
        },
        quantity
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items,
      success_url:
        process.env.FRONTEND_URL + "/?payment=success&session_id={CHECKOUT_SESSION_ID}",
      cancel_url:
        process.env.FRONTEND_URL + "/?payment=cancel"
    });

    res.json({url: session.url});

  } catch (error) {
    console.error("Checkout error:", error.message);
    res.status(400).json({error: "Impossible de créer le paiement."});
  }
});

app.get("/api/health", (req, res) => {
  res.json({status: "EventPass API active"});
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("EventPass API active sur le port " + PORT);
});
