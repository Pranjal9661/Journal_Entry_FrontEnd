import "dotenv/config";
import express from "express";
import Razrorpay from "razorpay";
import crypto from "crypto";
import { error } from "console";

const app = express();
app.use(express.json());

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
    const plan = PLANS[planId];
    if(!plan) {
        return res.status(400).json({ error: "Inavlid plan. "});
    }
    try {
        const order = await razorpay.orders.create({
            amount: plan.amount,
            currency: "INR",
            receipt: `rcpt_${Date.now()}`,
            notes: {plan: planId},
        });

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
        return res.status(400).json({error: "Payment verification failed."});
    }

    try{
        const order = await razorpay.orders.fetch(razorpay_order_id);
        // TODO: Save this payment and activate the plan for the logged-in user
        res.json({ success: true, plan:order.notes?.plan});
    }
    catch(err) {
        console.error("Razorpay fetch error:  ",err);
        res.status(500).json({ error: "Could not confirm the order."});
    }
});
const PORT = process.env.PORT || 4242;
app.listen(PORT , () => console.log(`Server running on http://localhost:${PORT}`));
