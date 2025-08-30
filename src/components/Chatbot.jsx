import React, { useState, useRef, useEffect } from 'react';
import { Send, Sun, Moon, RotateCcw, Cloud } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const Chatbot = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm SkyQuery, your weather assistant. Ask me about current weather conditions, forecasts, or any weather-related questions!",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);

    // Clean up
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const newUserMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Sending POST request with the user input in the body
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST', // Use POST method
        headers: {
          'Content-Type': 'application/json', // Set content type to JSON
        },
        body: JSON.stringify({ user_input: inputMessage }) // Send input message in the body
      });

      const data = await response.json();

      if (response.ok) {
        const botResponse = {
          id: messages.length + 2,
          text: data.response,  // The 'response' field from the backend
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botResponse]);
      } else {
        const errorMessage = {
          id: messages.length + 2,
          text: "Sorry, something went wrong. Please try again later.",
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, something went wrong. Please try again later.",
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const startNewChat = () => {
    setMessages([
      {
        id: 1,
        text: "Hello! I'm SkyQuery, your weather assistant. Ask me about current weather conditions, forecasts, or any weather-related questions!",
        sender: 'bot',
        timestamp: new Date()
      }
    ]);
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex flex-col transition-colors duration-300 ${isDarkMode
      ? 'bg-gray-900 text-white'
      : 'bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 text-gray-800'
      }`}>

      {/* Header */}
      <div className={`fixed top-0 left-0 w-full backdrop-blur-sm border-b z-10 transition-colors duration-300 ${isDarkMode
        ? 'bg-gray-800/80 border-gray-700'
        : 'bg-white/90 border-teal-200/50'
        }`}>
        <div className="flex items-center justify-between p-4 px-12 mx-auto">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-blue-600' : 'bg-gradient-to-r from-teal-500 to-emerald-600'
              }`}>
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold`}>SkyQuery</h1>
              <p className={`${isMobile ? 'text-xs' : 'text-sm'} ${isDarkMode ? 'text-gray-400' : 'text-teal-700'}`}>
                Your Weather Assistant
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={startNewChat}
              className={`px-6 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 ${isDarkMode
                ? 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                : 'bg-teal-100 hover:bg-teal-200 text-teal-700 hover:text-teal-800'
                }`}
            >
              <RotateCcw className="w-4 h-4" />
              { !isMobile && (
                'New Chat'
              ) }
            </button>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg transition-colors duration-200 ${isDarkMode
                ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400'
                : 'bg-teal-100 hover:bg-teal-200 text-teal-700'
                }`}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Chat Container */}
      <div className="flex flex-col flex-1 min-h-[100vh]  mx-auto px-12 p-4 w-full">

        {/* Messages Area */}
        <div className="mt-[80px] mb-[100px] space-y-2">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm ${message.sender === 'user'
                ? isDarkMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white'
                : isDarkMode
                  ? 'bg-gray-800 text-gray-100 border border-gray-700'
                  : 'bg-white/80 text-gray-800 border border-teal-200 shadow-lg backdrop-blur-sm'
                }`}>
                <ReactMarkdown
                  components={{
                    p: ({ node, ...props }) => <p className="text-sm leading-relaxed" {...props} />,
                    a: ({ node, ...props }) => <a className="text-teal-600 underline" {...props} target="_blank" rel="noreferrer" />,
                    li: ({ node, ...props }) => <li className="ml-4 list-disc" {...props} />,
                  }}
                >
                  {message.text}
                </ReactMarkdown>

                <p className={`text-xs mt-2 ${message.sender === 'user'
                  ? isDarkMode
                    ? 'text-blue-100'
                    : 'text-teal-100'
                  : isDarkMode
                    ? 'text-gray-400'
                    : 'text-teal-600'
                  }`}>
                  {formatTime(message.timestamp)}
                </p>
              </div>

            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className={`max-w-xs px-4 py-3 rounded-2xl shadow-sm ${isDarkMode
                ? 'bg-gray-800 text-gray-100 border border-gray-700'
                : 'bg-white/80 text-gray-800 border border-teal-200 shadow-lg backdrop-blur-sm'
                }`}>
                <div className="flex space-x-1">
                  <div className={`w-2 h-2 rounded-full animate-bounce ${isDarkMode ? 'bg-gray-400' : 'bg-teal-500'
                    }`}></div>
                  <div className={`w-2 h-2 rounded-full animate-bounce delay-100 ${isDarkMode ? 'bg-gray-400' : 'bg-teal-500'
                    }`}></div>
                  <div className={`w-2 h-2 rounded-full animate-bounce delay-200 ${isDarkMode ? 'bg-gray-400' : 'bg-teal-500'
                    }`}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className={`fixed bottom-0 left-0 w-full p-4 px-12 backdrop-blur-sm z-10 transition-colors duration-300 ${isDarkMode
          ? 'bg-gray-800/90 border-t border-gray-700'
          : 'bg-white/90 border-t border-teal-200/50 shadow-teal-100/50'
          }`}>
          <div className="flex gap-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask SkyQuery something..."
              className={`flex-1 px-4 py-3 rounded-xl border-0 outline-none transition-colors duration-200 ${isDarkMode
                ? 'bg-gray-700 text-white placeholder-gray-400 focus:bg-gray-600'
                : 'bg-emerald-50/50 text-gray-800 placeholder-teal-600/60 focus:bg-emerald-50 focus:ring-2 focus:ring-teal-200'
                }`}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim()}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 ${inputMessage.trim()
                ? isDarkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
                  : 'bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl'
                : isDarkMode
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-teal-100 text-teal-400 cursor-not-allowed'
                }`}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>

          {/* New Chat Button */}

        </div>
      </div>
      <style jsx>
      </style>
    </div>
  );
};

export default Chatbot;