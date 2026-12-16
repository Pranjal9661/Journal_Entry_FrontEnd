import "dotenv/config";
import express from "express";
import Razrorpay from "razorpay";
import crypto from "crypto";
import { error } from "console";
import {logger, httpLogger } from "./logger.js";
import cors from "cors";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
logger.info({ clientUrl: process.env.CLIENT_URL }, "CORS origin");  // added to check whether the client URL is printed in the logs or not.
app.use(express.json());
app.use(httpLogger);
logger.info({ keyId: process.env.RAZORPAY_KEY_ID }, "Razorpay key loaded");

const razorpay = new Razrorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Prices live on the server so a user can't change them in the browser.
// Amounts are in paise (₹1 = 100 paise).

const PLANS = {
    week: { name:"Journal Entry - 1 Week",amount: 700},
    month: { name: "Journal Entry - 1 Month", amount: 3000},
    year: { name: "Journal Entry - 1 Year", amount: 36000},
};

// Step 1: create an order for the choosen plan
app.post("/api/create-order" , async(req, res) => {
    const planId = req.body.plan;
    const checkoutId = req.body.checkoutId;
    const plan = PLANS[planId];
    if(!plan) {
        req.log.warn({planId,checkoutId },"Invalid plan requested");
        return res.status(400).json({ error: "Inavlid plan. "});
    }
    try {
        const order = await razorpay.orders.create({
            amount: plan.amount,
            currency: "INR",
            receipt: `rcpt_${Date.now()}`,
            notes: {plan: planId},
        });
        req.log.info(
            { plan: planId,checkoutId, orderId: order.id, amount: plan.amount },
            "Razorpay order created"
        );
        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            planName: plan.name,
            keyId: process.env.RAZORPAY_KEY_ID, // the public key is safe to send
        });
    }
    catch(err) {
        console.error("Razorpay error:", err);
        req.log.error({ err, plan: planId,checkoutId}, "Razorpay order creation failed");
        res.status(500).json({ error: "Could not create the order."});
    }
});

// Step 2: confirm the payment really came from Razorpay
app.post("/api/verify-payment", async (req,res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if(!razorpay_order_id || !razorpay_payment_id || !razorpay_signature){
      
        return res.status(400).json({ error: "Missing payment details."});
    }
    const expected = crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    const valid = a.length === b.length && crypto.timingSafeEqual(a,b);
    
    if(!valid) {
        req.log.warn({ orderId: razorpay_order_id }, "Payment signature mismatch" );
        return res.status(400).json({error: "Payment verification failed."});
    }

    try{
        const order = await razorpay.orders.fetch(razorpay_order_id);
        // TODO: Save this payment and activate the plan for the logged-in user
        req.log.info(
            { orderId: razorpay_order_id, paymentId: razorpay_payment_id, plan: order.notes?.plan} , "Payment verified"
        );
        res.json({ success: true, plan:order.notes?.plan});
    }
    catch(err) {
        console.error("Razorpay fetch error:  ",err);
        req.log.error({ err, orderId: razorpay_order_id }, "Could not fetch Razorpay order");
        res.status(500).json({ error: "Could not confirm the order."});
    }
});

// Step 3. The new route goes here, alongside the others
app.post("/api/log" , (req,res) => {
    const {level, event, data } = req.body || {};
    if (typeof event!== "string") return res.sendStatus(400);
    const lvl = ["info","warn","error"].includes(level) ? level : "info";
    req.log[lvl]({ source: "client" , data} , event.slice(0,100));
    res.sendStatus(204);
})
const PORT = process.env.PORT || 4242;
fetch("https://api4.ipify.org")
  .then((r) => r.text())
  .then((ip) => logger.info({ outboundIp: ip }, "Server public IPv4"))
  .catch((err) => logger.warn({ err }, "Could not detect public IP"));
app.listen(PORT , () => console.log(`Server running on http://localhost:${PORT}`));
