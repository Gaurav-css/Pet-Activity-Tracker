import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, PawPrint, User, XCircle } from 'lucide-react';

export default function AIAssistant({ activities }) {
    const [history, setHistory] = useState([]);
    const [userMessage, setUserMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef(null);
    const intervalIdRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history, isLoading]);
    
    const handleSendMessage = async (messageText = userMessage) => {
        if (!messageText.trim() || isLoading) return;

        if (intervalIdRef.current) clearInterval(intervalIdRef.current);

        const newUserMessage = { 
            role: 'user', 
            text: messageText,
            timestamp: new Date()
        };
        setHistory(prev => [...prev, newUserMessage]);
        setUserMessage('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:3001/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userMessage: messageText,
                    history: history,      
                    activities: activities 
                })
            });

            if (!response.ok) {
                throw new Error(`Server responded with status: ${response.status}`);
            }

            const data = await response.json();
            const realAiText = data.response; 

            const aiResponse = { 
                role: 'ai', 
                text: '', 
                timestamp: new Date()
            };
            setHistory(prev => [...prev, aiResponse]);

            let index = 0;
            intervalIdRef.current = setInterval(() => {
                setHistory(prevHistory => {
                    const lastMessage = prevHistory[prevHistory.length - 1];
                    const updatedText = realAiText.substring(0, index + 1);
                    const updatedHistory = [...prevHistory];
                    updatedHistory[prevHistory.length - 1] = { ...lastMessage, text: updatedText };
                    return updatedHistory;
                });

                index++;
                if (index >= realAiText.length) {
                    clearInterval(intervalIdRef.current);
                    intervalIdRef.current = null;
                    setIsLoading(false);
                }
            }, 35); 
        } catch (error) {
            console.error("Failed to send message:", error);
            const errorResponse = {
                role: 'ai',
                text: "I'm having trouble connecting to my brain right now. Please make sure the server is running!",
                timestamp: new Date()
            };
            setHistory(prev => [...prev, errorResponse]);
            setIsLoading(false);
        }
    };
    

    const handleSuggestedPrompt = (prompt) => {
        handleSendMessage(prompt);
    };
    
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };
    
    const handleStopGenerating = () => {
        if (intervalIdRef.current) {
            clearInterval(intervalIdRef.current);
            intervalIdRef.current = null;
        }
        setIsLoading(false);
    };

    return (
        <section className="space-y-4">
            <div className="flex items-center space-x-3">
                <Sparkles className="h-7 w-7 text-amber-500" />
                <h2 className="text-2xl font-bold text-amber-800">Chat with PawPal</h2>
            </div>
            <div className="bg-amber-50/70 backdrop-blur-sm border border-amber-200 rounded-2xl p-4 h-96 flex flex-col shadow-sm">
                <div className="flex-grow overflow-y-auto space-y-6 pr-3 scrollbar-thin scrollbar-thumb-amber-300 scrollbar-track-amber-100">
                    {history.length === 0 && !isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full text-center text-amber-600 animate-fade-in-up">
                            <PawPrint className="h-16 w-16 text-amber-300 mb-4" />
                            <p className="font-semibold">Ask me anything about your pet's day!</p>
                            <div className="mt-6 flex flex-wrap justify-center gap-2">
                                <button onClick={() => handleSuggestedPrompt("When was the last walk?")} className="text-xs bg-amber-100 hover:bg-amber-200 transition-colors text-amber-800 px-3 py-1.5 rounded-full">When was the last walk?</button>
                                <button onClick={() => handleSuggestedPrompt("Summarize today's meals")} className="text-xs bg-amber-100 hover:bg-amber-200 transition-colors text-amber-800 px-3 py-1.5 rounded-full">Summarize today's meals</button>
                                <button onClick={() => handleSuggestedPrompt("Did Rex get his medicine?")} className="text-xs bg-amber-100 hover:bg-amber-200 transition-colors text-amber-800 px-3 py-1.5 rounded-full">Did Rex get his medicine?</button>
                            </div>
                        </div>
                    ) : (
                        history.map((msg, index) => (
                           <div key={index} className={`flex items-end gap-2.5 animate-fade-in-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'ai' && (
                                    <div className="flex-shrink-0 w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center shadow-md self-start">
                                        <PawPrint className="h-5 w-5 text-white" />
                                    </div>
                                )}
                                <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm ${msg.role === 'user' ? 'bg-amber-500 text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none border border-amber-100'}`}>
                                        <p className="text-sm whitespace-pre-wrap">{msg.text}{msg.role === 'ai' && isLoading && index === history.length - 1 && <span className="inline-block w-2 h-4 bg-slate-600 animate-pulse ml-1"></span>}</p>
                                    </div>
                                    <p className="text-xs text-amber-500 mt-1.5 px-1">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                               {}
                           </div>
                        ))
                    )}
                    
                    {isLoading && history.length === 0 && <p className="text-center text-amber-500">Thinking...</p>}
                    <div ref={chatEndRef} />
                </div>
                
                <div className="mt-4 flex items-center">
                    <input
                        type="text"
                        value={userMessage}
                        onChange={(e) => setUserMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask PawPal a question..."
                        className="flex-grow w-full px-4 py-2.5 border border-amber-300 rounded-l-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition-shadow"
                        disabled={isLoading}
                    />
                    <button 
                        onClick={() => handleSendMessage()} 
                        disabled={isLoading || !userMessage.trim()} 
                        className="bg-amber-500 text-white p-3.5 rounded-r-xl disabled:bg-amber-300 disabled:cursor-not-allowed hover:bg-amber-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                        <Send className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </section>
    );
}