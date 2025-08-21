
import React, { useState } from 'react';

export default function ActivityLogger({ onAddActivity }) {
    const [petName, setPetName] = useState('Rex');
    const [activityType, setActivityType] = useState('walk');
    const [value, setValue] = useState('');
    const [errors, setErrors] = useState({});
    const validateForm = () => {
        const newErrors = {};
        if (!petName.trim()) newErrors.petName = "Pet name is required.";
        if (!value) newErrors.value = "Value is required.";
        else if (value <= 0) newErrors.value = "Must be a positive number.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

   
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        
        onAddActivity({
            petName,
            type: activityType,
            value: Number(value),
            timestamp: new Date().toISOString(),
        });
        setValue('');
        setErrors({});
    };

    const getLabelText = () => {
        switch (activityType) {
            case 'walk': return 'Duration (minutes)';
            case 'meal': return 'Quantity (servings)';
            case 'medication': return 'Quantity (doses)';
            default: return 'Value';
        }
    };

    return (
        <section className="bg-white p-4 sm:p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold text-gray-700">Log an Activity</h2>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                    <label htmlFor="petName" className="block text-sm font-medium text-gray-600">Pet Name</label>
                    <input
                        type="text"
                        id="petName"
                        value={petName}
                        onChange={(e) => setPetName(e.target.value)}
                        className={`mt-1 block w-full px-3 py-2 bg-white border ${errors.petName ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500`}
                    />
                    {errors.petName && <p className="text-red-500 text-xs mt-1">{errors.petName}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="activityType" className="block text-sm font-medium text-gray-600">Activity</label>
                        <select
                            id="activityType"
                            value={activityType}
                            onChange={(e) => setActivityType(e.target.value)}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 rounded-md"
                        >
                            <option value="walk">Walk</option>
                            <option value="meal">Meal</option>
                            <option value="medication">Medication</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="value" className="block text-sm font-medium text-gray-600">{getLabelText()}</label>
                        <input
                            type="number"
                            id="value"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className={`mt-1 block w-full px-3 py-2 bg-white border ${errors.value ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500`}
                            placeholder="e.g., 30"
                        />
                         {errors.value && <p className="text-red-500 text-xs mt-1">{errors.value}</p>}
                    </div>
                </div>
                <button type="submit" className="w-full bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-colors">
                    Log Activity
                </button>
            </form>
        </section>
    );
}