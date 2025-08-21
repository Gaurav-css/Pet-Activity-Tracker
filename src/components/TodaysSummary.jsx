
import React from 'react';
import { Footprints, Soup, Pill } from 'lucide-react';

export default function TodaysSummary({ summary }) {
    const { totalWalkTime, totalMeals, totalMeds } = summary;
    const walkGoal = 60;
    const walkProgress = Math.min((totalWalkTime / walkGoal) * 100, 100);

    const StatCard = ({ icon, value, label, unit }) => (
        <div className="flex items-center bg-slate-50 p-4 rounded-lg shadow-sm">
            <div className="p-3 bg-cyan-100 rounded-full mr-4">
                {icon}
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-800">{value} <span className="text-base font-normal text-gray-500">{unit}</span></p>
                <p className="text-sm text-gray-600">{label}</p>
            </div>
        </div>
    );

    return (
        <section className="bg-white p-4 sm:p-6 rounded-lg shadow space-y-4">
            <h2 className="text-xl font-bold text-gray-700">Today's Summary</h2>
            {}
            <div className="space-y-3 md:grid md:grid-cols-1 md:gap-4 md:space-y-0">
                <StatCard icon={<Footprints className="h-6 w-6 text-cyan-600"/>} value={totalWalkTime} unit="min" label="Total Walk Time" />
                <StatCard icon={<Soup className="h-6 w-6 text-cyan-600"/>} value={totalMeals} unit="meals" label="Meals Served" />
                <StatCard icon={<Pill className="h-6 w-6 text-cyan-600"/>} value={totalMeds} unit="doses" label="Meds Given" />
            </div>
            <div>
                <h3 className="text-md font-medium text-gray-600 mb-2">Walk Progress ({walkGoal} min goal)</h3>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                        className="bg-cyan-500 h-4 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${walkProgress}%` }}
                    ></div>
                </div>
            </div>
        </section>
    );
}