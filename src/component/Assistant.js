import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";

const GREETING = {
    role: "assistant",
    text: "Hi! Tell me what you feel like eating, or ask me to plan your day.",
};

const DishCard = ({ dish }) => (
    <Link
        to={"/restaurants/" + dish.id}
        className="flex gap-2 items-center bg-gray-50 border rounded-lg p-2 text-left"
    >
        <img src={dish.image} alt={dish.name} className="w-12 h-12 object-cover rounded" />
        <div>
            <div className="font-bold">{dish.name}</div>
            <div className="text-xs text-gray-600">
                {dish.calories} cal · {dish.minutes} min · ₹{dish.cost}
            </div>
        </div>
    </Link>
);

const FoodAssistant = () => {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([GREETING]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading, open]);

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || loading) return;

        const next = [...messages, { role: "user", text }];
        setMessages(next);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/assistant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: next.map((m) => ({ role: m.role, text: m.text })),
                }),
            });
            if (!res.ok) throw new Error("Request failed");
            const data = await res.json();
            setMessages((prev) => [
                ...prev,
                { role: "assistant", text: data.reply, dishes: data.dishes, plan: data.plan },
            ]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                { role: "assistant", text: "Sorry, something went wrong. Please try again.", error: true },
            ]);
        } finally {
            setLoading(false);
        }
    };

    if (!open) {
        return (
            <button
                className="fixed bottom-4 right-4 z-50 bg-black text-white px-4 py-3 rounded-full shadow-lg"
                onClick={() => setOpen(true)}
            >
                🍽️ Food Assistant
            </button>
        );
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 w-80 h-[28rem] bg-white rounded-xl shadow-2xl flex flex-col border">
            <div className="flex justify-between items-center bg-black text-white px-4 py-2 rounded-t-xl">
                <span className="font-bold">Food Assistant</span>
                <button onClick={() => setOpen(false)}>✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-sm">
                {messages.map((m, i) => (
                    <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
                        <div
                            className={`inline-block px-3 py-2 rounded-lg max-w-[90%] ${
                                m.role === "user" ? "bg-gray-200" : m.error ? "bg-red-100" : "bg-orange-100"
                            }`}
                        >
                            {m.text}
                        </div>

                        {m.dishes?.length > 0 && (
                            <div className="mt-2 space-y-2">
                                {m.dishes.map((d) => (
                                    <DishCard key={d.id} dish={d} />
                                ))}
                            </div>
                        )}

                        {m.plan && (
                            <div className="mt-2 space-y-2">
                                {m.plan.items.map((item) => (
                                    <div key={item.slot}>
                                        <div className="text-xs font-bold text-gray-500 uppercase">{item.slot}</div>
                                        <DishCard dish={item.dish} />
                                    </div>
                                ))}
                                <div className="font-bold">Total: {m.plan.totalCalories} calories</div>
                                <div className="text-xs text-gray-500">Calories per serving (demo data)</div>
                            </div>
                        )}
                    </div>
                ))}
                {loading && <div className="text-gray-500">Thinking...</div>}
                <div ref={bottomRef} />
            </div>

            <div className="flex gap-2 p-2 border-t">
                <input
                    className="flex-1 border rounded px-2 py-1"
                    placeholder="e.g. plan my day under 1500 calories"
                    value={input}
                    maxLength={300}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button
                    className="bg-black text-white px-3 rounded disabled:opacity-50"
                    onClick={sendMessage}
                    disabled={loading}
                >
                    Send
                </button>
            </div>
        </div>
    );
};

export default FoodAssistant;