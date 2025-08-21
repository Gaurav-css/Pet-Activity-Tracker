

import React from 'react';
import { TriangleAlert } from 'lucide-react'; 

export default function WalkReminder({ petName }) {
    return (
        <div 
            className="bg-amber-100 border-l-4 border-amber-500 text-amber-800 p-4 rounded-r-lg shadow-md flex items-center" 
            role="alert"
        >
            <TriangleAlert className="h-6 w-6 mr-3 flex-shrink-0" />
            <div>
                <p className="font-bold">Gentle Reminder</p>
                <p>It's past 6:00 PM and <span className="font-semibold">{petName}</span> still needs exercise today!</p>
            </div>
        </div>
    );
}