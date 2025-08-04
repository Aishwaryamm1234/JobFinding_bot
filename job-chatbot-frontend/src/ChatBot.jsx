import React, { useState } from "react";
import axios from "axios";

const ChatBot = () => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi! Upload your resume or type your skills and location." }
  ]);
  const [userInput, setUserInput] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const addMessage = (sender, content) => {
    setMessages((prev) => [...prev, { sender, text: content }]);
  };

  const handleSend = async () => {
    if (!userInput && !file) return;
    setLoading(true);

    if (userInput) addMessage("user", userInput);
    if (file) addMessage("user", `[Uploaded: ${file.name}]`);

    try {
      let parseRes;
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        parseRes = await axios.post("http://localhost:5000/parse", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else {
        parseRes = await axios.post("http://localhost:5000/parse", { text: userInput });
      }

      const { skills, locations } = parseRes.data;
      if (!skills?.length) {
        addMessage("bot", "I couldn’t find any skills. Try again?");
        setLoading(false);
        return;
      }

      const location = locations?.[0] || "India";
      addMessage("bot", `Found skills: ${skills.join(", ")} in ${location}. Fetching jobs...`);

      const jobsRes = await axios.post("http://localhost:5000/jobs", {
        skills,
        location
      });

      const jobs = jobsRes.data.jobs || [];
      if (!jobs.length) {
        addMessage("bot", `No jobs found for ${skills.join(", ")} in ${location}.`);
      } else {
        jobs.forEach((job) => {
          addMessage("bot", { job });
        });
      }
    } catch (err) {
      console.error(err);
      addMessage("bot", "Something went wrong! 😢");
    }

    setUserInput("");
    setFile(null);
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded-md">
      <div className="h-96 overflow-y-auto border p-4 mb-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`mb-4 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
            {typeof msg.text === "string" ? (
              <span className={`inline-block px-3 py-2 rounded whitespace-pre-wrap ${
                msg.sender === "user" ? "bg-blue-500 text-white" : "bg-gray-300"
              }`}>
                {msg.text}
              </span>
            ) : msg.text.job ? (
              <div className="border rounded p-3 bg-white shadow text-left max-w-md">
                <div className="flex items-center space-x-4">
                  <img
                    src={`https://logo.clearbit.com/${msg.text.job.company.replace(/\s/g, "").toLowerCase()}.com`}
                    alt="company-logo"
                    className="w-10 h-10 object-contain bg-gray-100 border rounded"
                    onError={(e) =>
                      (e.target.src = "https://via.placeholder.com/40x40?text=🏢")
                    }
                  />
                  <div>
                    <h3 className="font-semibold">{msg.text.job.title}</h3>
                    <p className="text-sm text-gray-600">
                      {msg.text.job.company} — {msg.text.job.location}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mt-2 line-clamp-3">
                  {msg.text.job.description?.replace(/<[^>]*>/g, "").slice(0, 150)}...
                </p>
                <a
                  href={msg.text.job.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-blue-600 font-medium"
                >
                  🔗 View Job
                </a>
              </div>
            ) : null}
          </div>
        ))}
        {loading && <p className="text-gray-500 text-sm">Thinking...</p>}
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={userInput}
          placeholder="Type skills or location..."
          className="flex-grow border px-3 py-2 rounded"
          onChange={(e) => setUserInput(e.target.value)}
        />
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setFile(e.target.files[0])}
          className="text-sm"
        />
        <button
          onClick={handleSend}
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBot;
