import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {FaCheck } from "react-icons/fa";
import { logEvent } from "../utils/clientLogger";

const plans = [

    {
        id: "week",
        name: "Weekly",
        price: "₹7",
        period: "/ week",
        blurb:"Try it out for a week.",
        perks:["Unlimited journal entries","Mood tracking","Writing prompts"],
    },
    {
        id: "month",
        name: "Monthly",
        price: "₹30",
        period: "/ month",
        blurb: "Build a habit that sticks.",
        perks: [
            "Everything is Weekly",
            "Search & tags",
            "Share your entries",
        ],
        popular: true,
    },
    {
        id: "year",
        name: "Yearly",
        price: "₹360",
        period: "/ year",
        blurb: "A full year of journaling.",
        perks: [
            "Everything is Monthly",
            "Full year of access",
            "No renewals to remember",
        ],
    },
];
const API = import.meta.env.VITE_API_URL || "";

// Loads Razorpay's checkout script once
function loadRazorpayScript() {
    return new Promise((resolve) => {
        if(window.Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload= () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    })
}
export default function Pricing(){
    const navigate = useNavigate();
    const[loadingPlan, setLoadingPlan] = useState(null);
    const [error, setError ] = useState("");
    const checkoutId = crypto.randomUUID();
    const handleCheckout = async (planId) => {
        setError("");
        setLoadingPlan(planId);
        logEvent("checkout_started", {plan: planId,checkoutId});

        try{
            // 1. Load Razorpay's script
            const loaded = await loadRazorpayScript();
            if(!loaded) throw new Error("Could not load Razorpay. Check your internet. ");
            
            // 2. Ask my server to create an order
            const res = await fetch(`${API}/api/create-order`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({plan:planId,checkoutId}),
            });
            const data = await res.json();

            if(!res.ok ){
                throw new Error(data.error || "Could not start payment.");
            }

            logEvent("order_created" , {plan: planId,checkoutId, orderId: data.orderId });
            // Open the Razorpay payment window (UPI, cards, etct.)

           const rzp = new window.Razorpay({
            key: data.keyId,
            amount: data.amount,
            currency: data.currency,
            order_id: data.orderId,
            name: "Journal Entry",
            description: data.planName,
            theme: {color: "#0f172a"},

            // Runs after a successful payment
            handler: async (response) => {
                try {
                    const verifyRes = await fetch(`${API}/api/verify-payment`, {
                        method: "POST",
                        headers: {"Content-Type" : "application/json"},
                        body: JSON.stringify(response),
                    });
                    const result = await verifyRes.json();
                    if(!verifyRes.ok || !result.success){
                        throw new Error(result.error || "Payment could not be verified." );
                    }
                    logEvent("payment_success" , {
                        plan: result.plan,
                        checkoutId,
                        orderId: response.razorpay_order_id,
                        paymentId: response.razorpay_payment_id,
                    });

                    navigate("/payment-success", {
                        state: {plan: result.plan, paymentId: response.razorpay_payment_id },
                    });
                }
                catch (err) {
                    logEvent("payment_verify_failed" , { plan: planId,checkoutId, message: err.message }, "error"); // NEW 
                    setError(err.message);
                    setLoadingPlan(null);
                }
            },

            // Runs if the user closes the window without paying
            modal: { ondismiss: () => setLoadingPlan(null)},
           });
           rzp.on("payment.failed" , (resp) => {
            logEvent("payment_failed", {
                plan: planId,
                checkoutId,
                reason: resp.error?.description,
                code: resp.error?.code,
            },"error");
            setError(resp.error ?.description || "Payment failed. Please try again.");
            setLoadingPlan(null);
           });
           rzp.open();

        }
        catch(err){
            logEvent("checkout_error" , { plan: planId,checkoutId, message: err.message }, "error");
            setError(err.message || "Something went wrong. Please try again.");
            setLoadingPlan(null);
        }
    };

    return (
        <section id="pricing" className="scroll-mt-20 px-6 py-20">
            <div className="max-w-6xl mx-auto bg-white/75 backdrop-blur rounded-3xl p-8 md:p-12 shadow-lg">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center">
                Simple <span className="text-indigo-600">Pricing</span>
            </h2>
            <p className="mt-4 text-slate-600 text-center max-w-2xl mx-auto">
                Pick a plan that fits you and pay securely with UPI.
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
                {plans.map((p) => (
                    <div 
                    key={p.id}
                    className={`relative flex flex-col p-8 rounded-3xl transition hover:-translate-y-1 hover:shadow-xl ${
                        p.popular ? "bg-slate-900 text-white shadow-xl" : "bg-yellow-100/80 text-slate-900"}`} >
                  {p.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-yellow-300 text-slate-900 text-xs font-bold">
                      Most Popular  
                    </span>
                  )}
                  
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  <p className={`mt-1 text-sm ${p.popular ? "text-slate-300": "text-slate-600"}`}>
                    {p.blurb}
                  </p>
                  
                  <p className="mt-6">
                    <span className="text-5xl font-bold">{p.price}</span>
                    <span className={`mt-1 ${p.popular ? "text-slate-300": "text-slate-600"}`}>
                        {p.period}
                    </span>
                  </p>

                  <ul className="mt-6 space-y-3 flex-1">
                    {p.perks.map((perk) => (
                        <li key={perk} className="flex items-center gap-3 text-sm">
                            <FaCheck className={p.popular ? "text-yellow-300" : "text-indigo-600"} />
                            {perk}
                        </li>
                ))}
                  </ul>
                <button 
                onClick={() => handleCheckout(p.id)}
                disabled={loadingPlan !== null}
                className={`mt-8 w-full py-3 rounded-full font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed ${
                    p.popular
                    ? "bg-yellow-300 text-slate-900 hover:bg-yellow-200"
                    : "bg-slate-900 text-white hover:bg-indigo-600"}`}
                    >
                        {loadingPlan === p.id ? "Please wait...":`Choose ${p.name}`}
                    </button>
                    </div>
                  ))}
            </div>

            {error && (
                <p className="mt-6 text-center text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
                {error}
                </p>
            )}

            <p className="mt-8 text-center text-sm text-slate-500">
                Payments are processed securely by Razorpay. We never see your UPI PIN.
            </p>
            </div>
        </section>
    );

}