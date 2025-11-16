"use client";

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import React from 'react';
import {
    BarChart as BarIcon, Droplet, Leaf, Footprints, Zap, Apple, Monitor,
    TrendingUp, Sun, PieChart as PieIcon, Target, ArrowUp, ArrowDown,
    Link, MessageSquareText
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, BarChart, Bar,
} from "recharts";
import JSX from 'react/jsx-runtime';

// Enhanced and Modern Color Palette
const COLORS = ["#00B894", "#FDCB6E", "#0984E3", "#D63031"]; // Teal, Yellow, Blue, Red - More vibrant and distinct

// --- Utility Components ---

type SummaryCardProps = {
    icon: React.ReactNode;
    title: string;
    value: number | string;
    unit: string;
    description: string;
    bgColor: string;
    trend?: 'up' | 'down' | 'none';
};

// Enhanced SummaryCard with a premium look
const SummaryCard = ({
    icon,
    title,
    value,
    unit,
    description,
    bgColor,
    trend = 'none'
}: SummaryCardProps) => {
    const isPositive = trend === 'up';
    const isNegative = trend === 'down';

    return (
        // Key change: Adjusted text colors for better contrast against the new theme background (bgColor is already good)
        <div className={`rounded-3xl p-6 md:p-8 flex flex-col justify-between shadow-xl transition-all duration-300 hover:shadow-2xl ${bgColor}`}>
            <div className="flex justify-between items-center mb-3">
                <p className="font-medium text-gray-700 uppercase tracking-wider text-sm">{title}</p>
                {/* Icon styling refined to look more 'integrated' */}
                <div className="p-2 rounded-xl bg-white bg-opacity-50 backdrop-blur-sm">
                    {icon}
                </div>
            </div>
            <div>
                <div className="flex items-baseline">
                    <p className="text-4xl md:text-5xl font-extrabold text-gray-900">
                        {value}
                        <span className="text-xl font-semibold ml-1 text-gray-700">{unit}</span>
                    </p>
                    {/* Trend indicator with better color distinction */}
                    {isPositive && <ArrowUp size={24} className="ml-2 text-emerald-600" />}
                    {isNegative && <ArrowDown size={24} className="ml-2 text-rose-600" />}
                </div>
                <p className="text-sm text-gray-600 mt-2">{description}</p>
            </div>
        </div>
    );
};

// --- Data Types (Unchanged) ---

type TodayEmissions = {
    carDistanceKms?: number;
    carType?: string;
    publicTransportKms?: number;
    flightKms?: number;
    cyclingWalkingKms?: number;
    officeHours?: number;
    emissionFactor?: number;
    electricityBill?: number;
    diet?: string;
    foodConsumed?: number;
    waterBottlesConsumed?: number;
    ateLocalOrSeasonalFood?: boolean;
    pagesPrinted?: number;
    videoCallHours?: number;
    cloudStorageGb?: number;
    transportEmissions?: number;
    energyEmissions?: number;
    foodEmissions?: number;
    digitalEmissions?: number;
    totalEmissions?: number;
};

// --- Calculator View ---

const CalculatorView = ({ todayEmissions, onUpdated }: { todayEmissions?: TodayEmissions, onUpdated?: () => void }) => {
    type TabId = 'transport' | 'energy' | 'food' | 'digital';

    const [activeTab, setActiveTab] = useState<TabId>('transport');
    const [formData, setFormData] = useState({
        transport: {
            carDistanceKms: todayEmissions?.carDistanceKms ?? 0,
            carType: todayEmissions?.carType ?? "PETROL",
            publicTransportKms: todayEmissions?.publicTransportKms ?? 0,
            flightKms: todayEmissions?.flightKms ?? 0,
            cyclingWalkingKms: todayEmissions?.cyclingWalkingKms ?? 0,
        },
        energy: {
            officeHours: todayEmissions?.officeHours ?? 0,
            emissionFactor: todayEmissions?.emissionFactor ?? 0,
            electricityBill: todayEmissions?.electricityBill ?? 0,
        },
        food: {
            diet: todayEmissions?.diet ?? "MIXED",
            foodConsumed: todayEmissions?.foodConsumed ?? 0,
            waterBottlesConsumed: todayEmissions?.waterBottlesConsumed ?? 0,
            ateLocalOrSeasonalFood: todayEmissions?.ateLocalOrSeasonalFood ?? false,
        },
        digital: {
            pagesPrinted: todayEmissions?.pagesPrinted ?? 0,
            videoCallHours: todayEmissions?.videoCallHours ?? 0,
            cloudStorageGb: todayEmissions?.cloudStorageGb ?? 0,
        },
    });

    const [added, setAdded] = useState<{ [K in TabId]?: boolean }>({
        transport: false,
        energy: false,
        food: false,
        digital: false,
    });

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const router = useRouter();

    // Define categories with enhanced icon styling
    const categories: { name: string; id: TabId; icon: JSX.Element; value: number }[] = [
        { name: 'Transport', id: 'transport', icon: <Footprints size={32} className="mx-auto text-emerald-600" />, value: Number(todayEmissions?.transportEmissions ?? 0) },
        { name: 'Energy', id: 'energy', icon: <Zap size={32} className="mx-auto text-yellow-600" />, value: Number(todayEmissions?.energyEmissions ?? 0) },
        { name: 'Food', id: 'food', icon: <Apple size={32} className="mx-auto text-red-600" />, value: Number(todayEmissions?.foodEmissions ?? 0) },
        { name: 'Digital', id: 'digital', icon: <Monitor size={32} className="mx-auto text-blue-600" />, value: Number(todayEmissions?.digitalEmissions ?? 0) },
    ];

    const handleChange = (tab: TabId, field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            [tab]: { ...prev[tab], [field]: value }
        }));
    };

    const handleAdd = (tab: TabId) => {
        setAdded(prev => ({ ...prev, [tab]: true }));
        setMessage(`${tab.charAt(0).toUpperCase() + tab.slice(1)} data ready ✅`);
        // Clear message after a brief display
        setTimeout(() => setMessage(""), 3000);
    };

    const handleSubmitAll = async () => {
        setSaving(true);
        setMessage("");
        try {
            const res = await fetch("/api/emissions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(formData),
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Failed to save data.");
            }
            setMessage("All data submitted successfully 🎉. Updating dashboard...");
            router.refresh();
            // Inform parent to refresh summary data immediately
            if (onUpdated) onUpdated();
        } catch (err) {
            console.error(err);
            const errorMessage = typeof err === "object" && err !== null && "message" in err
                ? (err as { message: string }).message
                : String(err);
            setMessage(`Error: ${errorMessage} ❌`);
        } finally {
            setSaving(false);
        }
    };


    const renderForm = () => {
        // Uniform input styling: p-3, rounded-xl, focus ring
        const inputClasses = "w-full p-3 border border-gray-300 rounded-xl mb-4 text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200";
        const labelClasses = "block mb-2 font-medium text-gray-700";

        switch (activeTab) {
            case "transport":
                return (
                    <div>
                        <label className={labelClasses}>Car Distance (kms)</label>
                        <input type="number" value={formData.transport.carDistanceKms} onChange={(e) => handleChange("transport", "carDistanceKms", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Car Type</label>
                        <select value={formData.transport.carType} onChange={(e) => handleChange("transport", "carType", e.target.value)} className={inputClasses}>
                            <option value="PETROL">Petrol</option>
                            <option value="DIESEL">Diesel</option>
                            <option value="HYBRID">Hybrid</option>
                            <option value="ELECTRIC">Electric</option>
                        </select>

                        <label className={labelClasses}>Public Transport (kms)</label>
                        <input type="number" value={formData.transport.publicTransportKms} onChange={(e) => handleChange("transport", "publicTransportKms", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Flight (kms)</label>
                        <input type="number" value={formData.transport.flightKms} onChange={(e) => handleChange("transport", "flightKms", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Cycling / Walking (kms)</label>
                        <input type="number" value={formData.transport.cyclingWalkingKms || 0} onChange={(e) => handleChange("transport", "cyclingWalkingKms", Number(e.target.value))} className={inputClasses} />

                        <button type='button' onClick={() => handleAdd("transport")} className='w-full px-4 py-3 mt-2 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors duration-200'>
                            Add Transport Data
                        </button>
                    </div>
                );
            case "energy":
                return (
                    <div>
                        <label className={labelClasses}>Office Hours</label>
                        <input type="number" value={formData.energy.officeHours} onChange={(e) => handleChange("energy", "officeHours", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Electricity Bill (e.g., in kWh or local currency)</label>
                        <input type="number" value={formData.energy.electricityBill} onChange={(e) => handleChange("energy", "electricityBill", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Emission Factor (kg CO2e / unit)</label>
                        <input type="number" value={formData.energy.emissionFactor} onChange={(e) => handleChange("energy", "emissionFactor", Number(e.target.value))} className={inputClasses} />

                        <button type='button' onClick={() => handleAdd("energy")} className='w-full px-4 py-3 mt-2 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors duration-200'>
                            Add Energy Data
                        </button>
                    </div>
                );

            case "food":
                return (
                    <div>
                        <label className={labelClasses}>Diet Type</label>
                        <select value={formData.food.diet} onChange={(e) => handleChange("food", "diet", e.target.value)} className={inputClasses}>
                            <option value="VEGAN">Vegan</option>
                            <option value="VEGETARIAN">Vegetarian</option>
                            <option value="MIXED">Mixed (Balanced)</option>
                            <option value="HEAVY_MEAT">Heavy Meat</option>
                        </select>

                        <label className={labelClasses}>Food Consumed (kg)</label>
                        <input type='number' value={formData.food.foodConsumed} onChange={(e) => handleChange("food", "foodConsumed", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Water Bottles Consumed (Single-use plastic)</label>
                        <input type="number" value={formData.food.waterBottlesConsumed} onChange={(e) => handleChange("food", "waterBottlesConsumed", Number(e.target.value))} className={inputClasses} />

                        <div className="flex items-center space-x-3 mb-4 p-3 bg-white rounded-xl border border-gray-200">
                            <input
                                id="local-food"
                                type="checkbox"
                                checked={formData.food.ateLocalOrSeasonalFood}
                                onChange={(e) => handleChange("food", "ateLocalOrSeasonalFood", e.target.checked)}
                                className="w-5 h-5 text-emerald-600 bg-gray-100 rounded border-gray-300 focus:ring-emerald-500"
                            />
                            <label htmlFor="local-food" className="text-gray-700 font-medium">Ate local/seasonal food</label>
                        </div>
                        <button type='button' onClick={() => handleAdd("food")} className='w-full px-4 py-3 mt-2 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors duration-200'>
                            Add Food Data
                        </button>
                    </div>
                );
            case "digital":
                return (
                    <div>
                        <label className={labelClasses}>Pages Printed</label>
                        <input type="number" value={formData.digital.pagesPrinted} onChange={(e) => handleChange("digital", "pagesPrinted", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Video Call Hours</label>
                        <input type="number" value={formData.digital.videoCallHours} onChange={(e) => handleChange("digital", "videoCallHours", Number(e.target.value))} className={inputClasses} />

                        <label className={labelClasses}>Cloud Storage (GB)</label>
                        <input type="number" value={formData.digital.cloudStorageGb} onChange={(e) => handleChange("digital", "cloudStorageGb", Number(e.target.value))} className={inputClasses} />

                        <button type='button' onClick={() => handleAdd("digital")} className='w-full px-4 py-3 mt-2 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors duration-200'>
                            Add Digital Data
                        </button>
                    </div>

                );
        }
    };

    return (
        // Key Change: Changed bg-white to bg-white/70 or similar for a subtle blend with the new bg-emerald-50
        <div className="bg-white/90 p-6 md:p-10 rounded-3xl shadow-2xl animate-fade-in border border-emerald-200 backdrop-blur-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-4 border-b border-gray-200">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900">Daily Carbon Footprint Tracker</h2>
                    <p className="text-gray-700 mt-1">Log your activities to calculate today's emissions.</p>
                </div>
                <div className="text-right mt-4 md:mt-0 p-3 rounded-xl bg-emerald-100 border-2 border-emerald-300">
                    <p className="text-xl font-medium text-gray-700">Today's Total</p>
                    <p className="text-4xl font-bold text-emerald-700">{Number(todayEmissions?.totalEmissions ?? 0).toFixed(2)} kg</p>
                </div>
            </div>

            {/* Tabs - Grid of 4 cards with interactive styling */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {categories.map(cat => (
                    <div
                        key={cat.id}
                        onClick={() => setActiveTab(cat.id)}
                        // Key Change: Tab background from gray-50 to white/emerald-100 blend for depth
                        className={`p-5 rounded-2xl text-center cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg ${activeTab === cat.id ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-300' : 'bg-white border border-gray-200 text-gray-800 hover:bg-emerald-50'}`}
                    >
                        {/* Conditional icon color for active state */}
                        {activeTab === cat.id ? React.cloneElement(cat.icon, { className: 'mx-auto text-white' }) : cat.icon}
                        <p className={`font-bold text-lg mt-3 ${activeTab === cat.id ? 'text-white' : 'text-gray-900'}`}>{cat.name}</p>
                        <p className={`font-semibold text-md ${activeTab === cat.id ? 'text-emerald-200' : 'text-gray-700'}`}>{cat.value.toFixed(2)} kg</p>
                    </div>
                ))}
            </div>

            {/* Form Container */}
            <div className='p-6 border border-gray-200 rounded-2xl bg-white shadow-inner'>
                {renderForm()}
            </div>
            
            {/* Submit Button & Message Area */}
            <div className='mt-6 flex flex-col items-center'>
                <button
                    onClick={handleSubmitAll}
                    disabled={saving}
                    // Enhanced Submit Button Style
                    className={`w-full max-w-sm px-8 py-4 font-extrabold text-lg rounded-xl transition-all duration-300 shadow-lg ${saving ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-xl'}`}
                >
                    {saving ? 'Calculating & Saving...' : 'Submit All Daily Data'}
                </button>
                {message && <p className={`mt-4 text-sm font-medium p-3 rounded-lg ${message.includes("Error") ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{message}</p>}
            </div>
        </div>
    );
};

// --- Charts View ---

interface ChartsViewProps {
    allEntries?: { date: string; totalEmissions: number }[];
    todayEmissions?: TodayEmissions;
    thisMonthTotal?: number;
    lastMonthTotal?: number;
}
const ChartsView = ({
    allEntries = [],
    todayEmissions = {},
    thisMonthTotal = 0,
    lastMonthTotal = 0,
}: ChartsViewProps) => {

    const [activeChart, setActiveChart] = useState('weekly');
    const chartOptions = [
        { name: '7-Day Trend', id: 'weekly', icon: <TrendingUp size={20} /> },
        { name: 'Daily Progress', id: 'daily', icon: <Sun size={20} /> },
        { name: 'Category Mix', id: 'category', icon: <PieIcon size={20} /> },
        { name: 'Monthly Comparison', id: 'goal', icon: <Target size={20} /> },
    ];

    // Data processing
    const weeklyData = allEntries.map((e) => ({
        date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        emission: e.totalEmissions,
    }));

    const totalEmissions = Number(todayEmissions?.totalEmissions ?? 0)
    const breakdownData = [
        { name: 'Transport', value: Number(todayEmissions?.transportEmissions ?? 0) / totalEmissions * 100 || 0 },
        { name: 'Energy', value: Number(todayEmissions?.energyEmissions ?? 0) / totalEmissions * 100 || 0 },
        { name: 'Food', value: Number(todayEmissions?.foodEmissions ?? 0) / totalEmissions * 100 || 0 },
        { name: 'Digital', value: Number(todayEmissions?.digitalEmissions ?? 0) / totalEmissions * 100 || 0 },
    ].filter(d => d.value > 0); // Filter out zero-value entries for cleaner pie chart

    const goalData = [
        { name: 'This Month', value: parseFloat((thisMonthTotal).toFixed(2)) },
        { name: 'Last Month', value: parseFloat((lastMonthTotal).toFixed(2)) },
    ];

    const renderChart = () => {
        switch (activeChart) {
            case 'weekly':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={([...weeklyData].reverse())} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="date" stroke="#6b7280" />
                            <YAxis unit=" kg" stroke="#6b7280" />
                            <Tooltip formatter={(value: number) => [`${value.toFixed(2)} kg`, 'Emission']} />
                            <Line type="monotone" dataKey="emission" stroke="#00B894" strokeWidth={3} dot={{ stroke: '#00B894', strokeWidth: 2, r: 4 }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                );
            case 'daily':
                return (
                    <div className="flex flex-col items-center justify-center h-full p-10 bg-white rounded-xl shadow-inner">
                        <p className="text-6xl font-extrabold text-emerald-700">
                            {totalEmissions.toFixed(2)} kg
                        </p>
                        <p className="text-xl text-gray-700 mt-3">Total Carbon Emissions Today</p>
                        <p className="text-sm text-gray-600 mt-1">Based on submitted calculator entries.</p>
                    </div>
                );
            case 'category':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={breakdownData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={120}
                                fill="#8884d8"
                                labelLine={false}
                                label={({ name, percent }) =>
                                    `${name}: ${(percent * 100).toFixed(1)}%`
                                }
                            >
                                {breakdownData.map((_, i) => (
                                    <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} stroke={COLORS[i % COLORS.length]} strokeWidth={2}/>
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: number, name: string) => [`${value.toFixed(2)}%`, name]}
                            />
                            <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                );
            case 'goal':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={goalData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
                            <XAxis dataKey="name" stroke="#6b7280" />
                            <YAxis unit=" kg" stroke="#6b7280" />
                            <Tooltip formatter={(value: number) => [`${value.toFixed(2)} kg`, 'Total Emissions']} />
                            <Bar dataKey="value" fill="#00B894" radius={[10, 10, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );
            default:
                return <p className="text-gray-600 p-10 text-center">Select a chart option to view data.</p>;
        }
    }

    return (
        // Key Change: Changed bg-white to bg-white/90 for a subtle blend
        <div className="bg-white/90 p-6 md:p-10 rounded-3xl shadow-2xl animate-fade-in border border-emerald-200 backdrop-blur-sm">
            <div className="mb-8 border-b pb-4">
                <h2 className="text-2xl font-extrabold text-gray-900">Emission Trends & Insights</h2>
                <p className="text-gray-700 mt-1">Visualize your carbon footprint evolution and breakdown.</p>
            </div>
            
            {/* Chart Options Tabs with enhanced styling */}
            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
                {chartOptions.map((opt) => (
                    <button
                        key={opt.id}
                        onClick={() => setActiveChart(opt.id)}
                        className={`flex items-center space-x-2 px-4 py-2 -mb-px rounded-t-xl font-semibold transition-all duration-300 ${activeChart === opt.id
                            ? "bg-emerald-600 text-white shadow-md border-b-2 border-transparent"
                            : "text-gray-700 hover:bg-emerald-50 border border-transparent"
                            }`}
                    >
                        {opt.icon}
                        <span>{opt.name}</span>
                    </button>
                ))}
            </div>
            {/* Chart Area with a clean background */}
            {/* Key Change: Chart background from gray-50 to white/emerald-100 blend for depth */}
            <div className="mt-4 p-4 md:p-6 bg-white rounded-2xl min-h-[350px] flex items-center justify-center border border-gray-200">
                {renderChart()}
            </div>
        </div>
    );
};

// --- Chatbot View (Minimal for this example) ---

const ChatBot = () => {
    return (
        // Key Change: Changed bg-white to bg-white/90 for a subtle blend
        <div className="bg-white/90 p-6 md:p-10 rounded-3xl shadow-2xl animate-fade-in border border-emerald-200 backdrop-blur-sm min-h-[500px] flex flex-col justify-center items-center">
            <MessageSquareText size={64} className="text-emerald-600 mb-6"/>
            <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900">Carbon Buddy Chat</h2>
                <p className="text-lg text-gray-700 mt-2">Ask me anything about your carbon footprint, sustainability tips, or emission reduction strategies!</p>
                <div className="mt-8 p-4 bg-emerald-100/70 rounded-xl text-emerald-800 italic border border-emerald-300">
                    <p>Coming Soon: Your AI sustainability assistant is under development.</p>
                </div>
            </div>
        </div>
    )
}

// --- Main Dashboard Page ---

export default function DashboardPage() {
    const [view, setView] = useState('charts'); // 'calculator' or 'charts'
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    const router = useRouter();

    async function handleLogout() {
        // Assume API call to clear session
        await fetch('/api/logout', { method: 'POST' }); 
        router.push('/');
    }

    const fetchSummary = useCallback(async () => {
        try {
            const response = await fetch('/api/dashboardSummary', { cache: 'no-store' });
            if (!response.ok) {
                if (response.status === 401) {
                    router.push('/');
                    throw new Error('Unauthorized. Redirecting to login.');
                }
                throw new Error('Failed to fetch dashboard data');
            }
            const summaryData = await response.json();
            setData(summaryData);
        } catch (err: any) {
            if (!err.message.includes('Unauthorized')) {
                setError(err.message);
            }
        }
    }, [router]);

    useEffect(() => {
        let intervalId: number | undefined;
        const init = async () => {
            setLoading(true);
            setError(null);
            await fetchSummary();
            setLoading(false);
            // Lightweight polling to keep charts fresh
            intervalId = window.setInterval(fetchSummary, 15000);
        };
        init();
        return () => {
            if (intervalId) window.clearInterval(intervalId);
        };
    }, [fetchSummary]);

    if (loading) {
        return <div className="flex justify-center items-center h-screen bg-emerald-50 text-emerald-600 text-2xl font-bold"><Leaf size={32} className="animate-spin mr-3"/>Loading Eco-Dashboard...</div>;
    }

    if (error) {
        return <div className="flex justify-center items-center h-screen bg-rose-50 text-rose-700 font-semibold text-center p-8 border border-rose-300 rounded-xl m-4 shadow-lg"><span className="text-xl">Error: {error}</span></div>;
    }

    if (!data) {
        return <div className="flex justify-center items-center h-screen bg-emerald-50 text-gray-700 text-xl"><Target size={32} className="mr-2"/>No data available. Start by adding your first emission entry in the Calculator view.</div>;
    }

    type Summary = {
        thisWeekEmissions: number;
        monthlyReduction: number;
        treesSaved: number;
        streak: number;
    };

    const { userName, summary, todayEmissions, allEntries, thisMonthTotal, lastMonthTotal } = data as {
        userName: string;
        summary: Summary;
        todayEmissions?: TodayEmissions;
        allEntries?: { date: string; totalEmissions: number }[];
        thisMonthTotal?: number;
        lastMonthTotal?: number;
    };

    // Calculate reduction trend for the card
    const trendValue = summary.monthlyReduction;
    const trend = trendValue > 0 ? 'up' : trendValue < 0 ? 'down' : 'none';


    return (
        // Global background color set to deep light green: bg-emerald-50
        <div className="bg-emerald-50 min-h-screen p-4 md:p-12 font-sans">
            
            <div className="max-w-7xl mx-auto">
                {/* Header with Logout */}
                <header className="mb-10 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 flex items-center">
                            Welcome back, {userName}! 
                            <span className="ml-3 text-emerald-700 text-5xl">🌱</span>
                        </h1>
                        <p className="text-gray-700 text-lg mt-1">Your journey to a greener footprint starts here.</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        // Enhanced Logout Button Style
                        className="flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-xl shadow-md hover:bg-red-600 transition-colors duration-200 font-semibold"
                    >
                        <i className="lucide lucide-log-out"></i> 
                        <span>Logout</span>
                    </button>
                </header>

                {/* Summary Cards with specific color schemes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                    <SummaryCard
                        icon={<BarIcon className="text-emerald-700" />}
                        title="This Week's Footprint"
                        value={summary.thisWeekEmissions.toFixed(2)}
                        unit="kg CO2e"
                        description="Aiming for a 90.0 kg weekly target"
                        bgColor="bg-emerald-300/80"
                    />
                    <SummaryCard
                        icon={<TrendingUp className="text-blue-700" />}
                        title="Monthly Change"
                        value={Math.abs(summary.monthlyReduction).toFixed(1)}
                        unit="%"
                        description={trend === 'up' ? "Increase vs last month - let's improve!" : "Reduction vs last month - great job!"}
                        bgColor="bg-blue-200/80"
                        trend={trend}
                    />
                    <SummaryCard
                        icon={<Leaf className="text-teal-700" />}
                        title="Equivalent Impact"
                        value={summary.treesSaved}
                        unit="trees"
                        description="CO2 offset equivalent of planted trees"
                        bgColor="bg-teal-300/80"
                    />
                    <SummaryCard
                        icon={<Droplet className="text-indigo-700" />}
                        title="Active Streak"
                        value={summary.streak}
                        unit="days"
                        description="Consecutive days logging emissions"
                        bgColor="bg-indigo-200/80"
                    />
                </div>

                {/* View Toggler - Pill/Segmented Control Style */}
                {/* Key Change: Toggler container changed to white for clear segmentation */}
                <div className="flex flex-wrap justify-center gap-2 mb-10 bg-white p-2 rounded-2xl shadow-xl w-full max-w-xl mx-auto border border-emerald-200">
                    <button
                        onClick={() => setView('calculator')}
                        className={`flex-1 min-w-[120px] px-5 py-3 rounded-xl font-bold transition-all duration-300 text-center text-lg ${view === 'calculator' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-700 hover:bg-emerald-50'}`}
                    >
                        <Footprints size={20} className="inline mr-2"/> Calculator
                    </button>
                    <button
                        onClick={() => setView('charts')}
                        className={`flex-1 min-w-[120px] px-5 py-3 rounded-xl font-bold transition-all duration-300 text-center text-lg ${view === 'charts' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-700 hover:bg-emerald-50'}`}
                    >
                         <BarIcon size={20} className="inline mr-2"/> Charts
                    </button>
                    <button
                        onClick={() => setView('chatbot')}
                        className={`flex-1 min-w-[120px] px-5 py-3 rounded-xl font-bold transition-all duration-300 text-center text-lg ${view === 'chatbot' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-700 hover:bg-emerald-50'}`}
                    >
                        <MessageSquareText size={20} className="inline mr-2"/> Chat
                    </button>
                </div>


                {/* Dynamic Content */}
                <main className='py-4'>
                    {{
                        calculator: <CalculatorView todayEmissions={todayEmissions} onUpdated={fetchSummary} />,
                        charts: (
                            <ChartsView
                                allEntries={allEntries}
                                todayEmissions={todayEmissions}
                                thisMonthTotal={thisMonthTotal}
                                lastMonthTotal={lastMonthTotal}
                            />
                        ),
                        chatbot: <ChatBot />
                    }[view]}
                </main>

            </div>
            {/* Kept the animation but changed the global style to match the new font */}
            <style jsx global>{`
                .font-sans {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                }
                .animate-fade-in {
                    animation: fadeIn 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94); /* Smoother fade */
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(15px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}