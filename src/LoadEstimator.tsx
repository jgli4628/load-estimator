import React, { useMemo, useState } from "react";
import { Trash2, Sofa, Bed, Refrigerator, Package, Boxes, Armchair, Ruler } from "lucide-react";
import { motion } from "framer-motion";

// --- Minimal UI stubs (no shadcn needed) ---
const Card = ({ children, className = "" }: any) => (
  <div className={`border rounded-2xl bg-white shadow-sm ${className}`}>{children}</div>
);
const CardHeader = ({ children }: any) => <div className="p-4 border-b">{children}</div>;
const CardTitle = ({ children, className = "" }: any) => (
  <div 
    className={`text-lg font-semibold ${className}`} 
    style={{ fontFamily: "'League Spartan', sans-serif" }}
  >
    {children}
  </div>
);
const CardContent = ({ children, className = "" }: any) => <div className={`p-4 ${className}`}>{children}</div>;

const Button = ({ children, className = "", ...props }: any) => (
  <button
    className={`px-3 py-2 rounded-xl border bg-white hover:bg-gray-100 ${className}`}
    {...props}
  >
    {children}
  </button>
);

const Badge = ({ children, className = "" }: any) => (
  <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${className}`}>{children}</span>
);

const Input = (props: any) => (
  <input className="border rounded-md px-2 py-1" {...props} />
);

const Tabs = ({ children }: any) => <div>{children}</div>;
const TabsList = ({ children }: any) => <div className="inline-flex gap-2 border rounded-md p-1">{children}</div>;
const TabsTrigger = ({ children, ...props }: any) => (
  <button className="px-2 py-1 rounded-md bg-gray-100 hover:bg-gray-200" {...props}>
    {children}
  </button>
);
const TabsContent = ({ children }: any) => <div className="mt-2">{children}</div>;

const Progress = ({ value }: any) => (
  <div className="w-full h-3 bg-gray-200 rounded-full relative overflow-hidden">
    <div className="h-3 bg-blue-500" style={{ width: `${value}%` }} />
  </div>
);

// --- Configurable thresholds (yd³) ---
const TRAILER_CAPACITY = 14;
const SIZE_THRESHOLDS = {
  minimum: 2,
  medium: 6,
  large: 7,
};

// --- Item catalog (approx volumes in yd³) ---
const CATALOG = [
  { id: "refrigerator", label: "Refrigerator", vol: 2.0, icon: Refrigerator },
  { id: "sofa", label: "Sofa (3-seat)", vol: 1.5, icon: Sofa },
  { id: "chair", label: "Armchair", vol: 0.5, icon: Armchair },
  { id: "mattress", label: "Mattress (Queen)", vol: 0.6, icon: Bed },
  { id: "dresser", label: "Dresser", vol: 0.8, icon: Boxes },
  { id: "bags", label: "Garbage Bag", vol: 0.2, icon: Package },
  { id: "boxes", label: "Moving Box (L)", vol: 0.3, icon: Package },
];

// --- Helpers ---
function formatYd3(n: number) {
  return `${n.toFixed(1)} yd³`;
}

function classifySize(total: number) {
  if (total <= SIZE_THRESHOLDS.minimum)
    return { key: "Minimum", tone: "bg-emerald-100 text-emerald-700", desc: "ROUTE: small load" };
  if (total <= SIZE_THRESHOLDS.medium)
    return { key: "Medium", tone: "bg-sky-100 text-sky-700", desc: "ROUTE or On-Demand" };
  if (total <= SIZE_THRESHOLDS.large)
    return { key: "Large", tone: "bg-indigo-100 text-indigo-700", desc: "ROUTE or On-Demand" };
  if (total <= TRAILER_CAPACITY)
    return { key: "Full Trailer", tone: "bg-amber-100 text-amber-800", desc: "Consider Dump-Trailer Rental" };
  return { key: "> Capacity", tone: "bg-rose-100 text-rose-700", desc: "Multiple trips / trailer rental" };
}

function percentOfTrailer(n: number) {
  return Math.min(100, Math.max(0, (n / TRAILER_CAPACITY) * 100));
}

// --- Types ---
type CartItem = { id: string; qty: number };

export default function LoadEstimator() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customVol, setCustomVol] = useState<string>("");

  const addItem = (id: string, qty = 1) => {
    setCart((prev) => {
      const i = prev.findIndex((p) => p.id === id);
      if (i === -1) return [...prev, { id, qty }];
      const copy = [...prev];
      copy[i] = { ...copy[i], qty: copy[i].qty + qty };
      return copy;
    });
  };

  const removeItem = (id: string) => setCart((prev) => prev.filter((p) => p.id !== id));
  const setQty = (id: string, qty: number) =>
    setCart((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: Math.max(0, Math.min(99, Math.round(qty))) } : p))
    );
  const clearCart = () => setCart([]);

  const totalVolume = useMemo(() => {
    const itemsVol = cart.reduce((sum, ci) => {
      const item = CATALOG.find((c) => c.id === ci.id);
      return item ? sum + item.vol * ci.qty : sum;
    }, 0);
    const custom = parseFloat(customVol || "0");
    return +(itemsVol + (isNaN(custom) ? 0 : custom)).toFixed(1);
  }, [cart, customVol]);

  const classification = classifySize(totalVolume);

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 100, y: 0 }}
        transition={{ duration: 0.4 }}
      >
  <h1
    className="text-3xl md:text-4xl font-bold tracking-tight"
    style={{ fontFamily: "'League Spartan', sans-serif" }}
  >
    Estimate Your Load
  </h1>
  <p
    className="text-muted-foreground mt-2"
    style={{ fontFamily: "'League Spartan', sans-serif" }}
  >
    click "+" to add items into the trailer. We’ll estimate volume and suggest the best service.
  </p>
</motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Catalog */}
        <Card className="md:col-span-1">
          <CardHeader>
          <CardTitle style={{ fontFamily: "'League Spartan', sans-serif" }}>
           Add Items
          </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {CATALOG.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.id} className="flex items-center justify-between p-2 border rounded-xl">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5" />
                      <span style={{fontFamily: "'League Spartan', sans-serif" }}>
                        {item.label}
                      </span>  
                    </div>
                    <Button onClick={() => addItem(item.id)}>＋</Button>
                  </div>
                );
              })}
            </div>
            <div className="mt-3">
              <label className="text-sm flex items-center gap-2">
                <Ruler className="w-4 h-4" /> Custom volume
              </label>
              <Input
                type="number"
                value={customVol}
                onChange={(e: any) => setCustomVol(e.target.value)}
                placeholder="e.g., 1.0"
              />
            </div>
          </CardContent>
        </Card>

        {/* Trailer */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle style={{ fontFamily: "'League Spartan', sans-serif" }}>
              Trailer Load (14 yd³ capacity)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <Badge className={classification.tone}>{classification.key}</Badge>
              <span className="text-sm">{classification.desc}</span>
              <span className="text-sm font-medium">
                {formatYd3(totalVolume)} / {TRAILER_CAPACITY} yd³
              </span>
            </div>
            <Progress value={percentOfTrailer(totalVolume)} />

            {cart.length === 0 ? (
              <p className="text-center text-gray-500 font-spartan">No items yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {cart.map((ci) => {
                  const item = CATALOG.find((c) => c.id === ci.id)!;
                  const Icon = item.icon;
                  return (
                    <div key={ci.id} className="flex items-center justify-between border rounded-xl p-2">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span style={{ fontFamily: "'League Spartan', sans-serif" }}>
                          {item.label}
                        </span>  
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={ci.qty}
                          onChange={(e: any) => setQty(ci.id, Number(e.target.value))}
                          className="w-14"
                        />
                        <Button onClick={() => removeItem(ci.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                <Button className="mt-2" onClick={clearCart}>Clear All</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
