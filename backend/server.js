
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config(); 

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

let activities = [
    { petName: 'Rex', type: 'meal', value: 1, timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
    { petName: 'Rex', type: 'walk', value: 25, timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
    { petName: 'Rex', type: 'meal', value: 1, timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
];



app.get('/api/activities', (req, res) => {
    res.json(activities);
});

app.post('/api/activities', (req, res) => {
    const newActivity = { ...req.body, timestamp: new Date().toISOString() };
    activities.push(newActivity);
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.status(201).json(newActivity);
});

app.get('/api/summary', (req, res) => {
    const today = new Date();
    const todaysActivities = activities.filter(a => {
        const activityDate = new Date(a.timestamp);
        return activityDate.getDate() === today.getDate() &&
               activityDate.getMonth() === today.getMonth() &&
               activityDate.getFullYear() === today.getFullYear();
    });

    const summary = {
        totalWalkTime: todaysActivities.filter(a => a.type === 'walk').reduce((sum, a) => sum + a.value, 0),
        totalMeals: todaysActivities.filter(a => a.type === 'meal').reduce((sum, a) => sum + a.value, 0),
        totalMeds: todaysActivities.filter(a => a.type === 'medication').reduce((sum, a) => sum + a.value, 0),
    };
    res.json(summary);
});


app.post('/api/chat', async (req, res) => {
    try {
        const { userMessage, history, activities } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        
        const activityContext = activities
            .slice(-10)
            .map(a => `${a.petName}'s ${a.type}: ${a.value} ${a.type === 'walk' ? 'mins' : 'serving(s)'} at ${new Date(a.timestamp).toLocaleTimeString()}`)
            .join('\n');

        const prompt = `
            You are a helpful AI assistant for a pet owner.
            Your name is PawPal.
            Based on the following recent activities and the current conversation, answer the user's question.
            Keep your answers friendly and concise.

            Recent Activities:
            ${activityContext || 'No recent activities logged.'}

            Conversation History:
            ${history.map(m => `${m.role}: ${m.text}`).join('\n')}
            
            User's new question: ${userMessage}
        `;
        
        const payload = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
         const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

        const apiResponse = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!apiResponse.ok) {
            throw new Error(`API error: ${apiResponse.statusText}`);
        }

        const result = await apiResponse.json();
        const aiResponseText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't get a response.";

        res.json({ response: aiResponseText });
    } catch (error) {
        console.error("Error in /api/chat:", error);
        res.status(500).json({ error: "Failed to fetch AI response." });
    }
});


app.listen(port, () => {
    console.log(`PetCare API server listening at http://localhost:${port}`);
});