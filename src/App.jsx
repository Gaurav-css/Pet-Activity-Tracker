
import React, { useState, useEffect } from 'react';
import ActivityLogger from './components/ActivityLogger';
import TodaysSummary from './components/TodaysSummary';
import WalkReminder from './components/WalkReminder';
import AIAssistant from './components/AIAssistant';

const API_URL = 'http://localhost:3001/api';

export default function App() {
    const [activities, setActivities] = useState([]);
    const [summary, setSummary] = useState({ totalWalkTime: 0, totalMeals: 0, totalMeds: 0 });
    const [showWalkReminder, setShowWalkReminder] = useState(false); 
    const petName = "Rex";

    const fetchData = async () => {
        try {
            const [activitiesRes, summaryRes] = await Promise.all([
                fetch(`${API_URL}/activities`),
                fetch(`${API_URL}/summary`)
            ]);
            const activitiesData = await activitiesRes.json();
            const summaryData = await summaryRes.json();
            setActivities(activitiesData);
            setSummary(summaryData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        const checkWalkTime = () => {
            const now = new Date();
            if (now.getHours() >= 18 && summary.totalWalkTime === 0) {
                setShowWalkReminder(true);
            } else {
                setShowWalkReminder(false);
            }
        };

        checkWalkTime();

        const interval = setInterval(checkWalkTime, 60000);

        return () => clearInterval(interval);
    }, [summary]); 

    const handleAddActivity = async (newActivity) => {
        try {
            const response = await fetch(`${API_URL}/activities`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newActivity),
            });
            if (response.ok) {
                fetchData(); 
            }
        } catch (error) {
            console.error("Failed to add activity:", error);
        }
    };

    return (
        <div className="bg-slate-100 min-h-screen font-sans">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold leading-tight text-gray-900">🐾 PetCare Dashboard</h1>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-8 space-y-8 lg:space-y-0">
                    <div className="lg:col-span-2 space-y-8">
                        {}
                        {showWalkReminder && <WalkReminder petName={petName} />}
                        
                        <ActivityLogger onAddActivity={handleAddActivity} />
                        <AIAssistant activities={activities} />
                    </div>
                    <div className="lg:col-span-1 space-y-8">
                        <TodaysSummary summary={summary} />
                    </div>
                </div>
            </main>
        </div>
    );
}