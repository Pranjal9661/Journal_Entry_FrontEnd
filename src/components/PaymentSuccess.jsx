import { Link, Navigate, useLocation } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";

const planLabels = {
    week: "Weekly",
    month: "Monthly",
    year: "Yearly",
};

export default function PaymentSuccess() {
    const {state} = useLocation();

    //Opnened directly without paying ? Send them home.
    if(!state?.paymentId){
        return <Navigate to="/" replace />;
    }
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-10 bg-yellow-50">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center">
                <FaCheckCircle className="mx-auto text-5xl text-green-500" />
                <h1 className="mt-4 text-3xl font-bold text-slate-900">
                    Payment <span className="text-indigo-600">successful</span>
                </h1>
                <p className="mt-3 text-slate-600">
                    Thank you! Your {planLabels[state.plan] || ""} plan in now acitve.
                </p>
                <p className="mt-4 text-xs text-slate-500">
                    Payment ID: <span className="font-mono">{state.paymentId}</span>
                </p>
                <Link 
                to="/journal"
                className="inline-block mt-6 px-8 py-3 rounded-full bg-slate-900 text-white font-semibold hover:bg-indigo-600 transition">
                    Start writing
                </Link>
            </div>
        </div>
    );
}