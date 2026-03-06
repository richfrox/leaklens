import React, { useState, useEffect, useRef } from "react";
// Library untuk merender Markdown
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// PERBAIKAN PENTING: Interface Message diubah untuk mendukung 'null' pada content dan responseTimeMs.
interface Message {
  role: "user" | "assistant";
  content: string | null; // Izinkan null karena 'reply' bisa null
  type?: "text" | "image" | "video";
  responseTimeMs?: number | null; // Izinkan number, null, atau undefined
}

// Regex untuk mendeteksi perintah media yang natural
const IMAGE_COMMAND_REGEX = /^(buat(kan)?|generate|bikin|gambarkan|make\s+a)\s+(gambar|image|foto)/i;
const VIDEO_COMMAND_REGEX = /^(buat(kan)?|generate|bikin|rekam|tampilkan|make\s+a)\s+(video|animasi|gerak)/i;


const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
      {
        role: "assistant",
        content: "Hey there 👋! I'm MBOKDe-SITI — feel free to call me mbokde.\n\nI'm a Cyber Threat Intelligence (CTI) Analyst, and I'm here to help you with:\n\n• Threat analysis\n\n• Mapping TTPs using the MITRE ATT&CK framework\n\n• Mitigation recommendations based on both curated threat intelligence databases and our own internal data\n\nReady whenever you are — let's work on your security insights!🛡️",
        type: "text"
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  // State untuk menyimpan waktu respons terakhir
  const [lastResponseTime, setLastResponseTime] = useState<number | null>(null);

  // State untuk session ID
  const [sessionId, setSessionId] = useState<string>("");

  // Ref untuk membuat chat selalu scroll ke bawah
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll ke bawah setiap kali ada pesan baru
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages]);

  // Initialize session ID on component mount
  useEffect(() => {
    const initSession = async () => {
      try {
        const frontendHostname = window.location.hostname;
        const CHATBOT_API_URL = `http://${frontendHostname}:9998`;
        const response = await fetch(`${CHATBOT_API_URL}/api/new-session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json();
        setSessionId(data.sessionId || "default");
      } catch (err) {
        console.error("Failed to create session:", err);
        setSessionId("default");
      }
    };
    initSession();
  }, []);

  // ============== LOGIKA KONEKSI API YANG DIPERBARUI ==============
  const frontendHostname = window.location.hostname;
  const CHATBOT_API_URL = `http://${frontendHostname}:9998`;
  const API_BASE_URL = `http://${frontendHostname}:9999`; // Fallback untuk API lain
  // ===============================================================

  const sendMessage = async () => {
    if (!input.trim() || !sessionId) return;

    const newMessage: Message = { role: "user", content: input, type: "text" };
    const currentMessages = [...messages, newMessage];
    setMessages(currentMessages);
    setInput("");
    setLoading(true);

    // PERBAIKAN: Deklarasikan duration di scope terluar try/catch
    let duration: number | null = null; 

    try {
      let reply: string | null = null;
      let handled = false; 
      
      // Catatan: 'content' di newMessage di-casting ke string karena regex mengharapkan string, 
      // meskipun interface mengizinkan null, input pengguna di sini dijamin string.
      const likelyImage = IMAGE_COMMAND_REGEX.test(newMessage.content as string);
      const likelyVideo = VIDEO_COMMAND_REGEX.test(newMessage.content as string);

      if (likelyImage) {
        // === IMAGE GENERATION ===
        handled = true;
        
        const startTime = performance.now();
        const res = await fetch(`${API_BASE_URL}/api/image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: newMessage.content }),
        });
        const endTime = performance.now();
        duration = Math.round(endTime - startTime);
        setLastResponseTime(duration);
        
        const data = await res.json();

        if (data?.url) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: "🖼️ Gambar berhasil dibuat:", type: "text" },
            // Gunakan 'duration' yang bertipe number | null
            { role: "assistant", content: data.url, type: "image", responseTimeMs: duration }, 
          ]);
        } else {
          reply = "⚠️ Gagal menghasilkan gambar. Coba ulangi dengan deskripsi yang lebih sederhana.";
        }

      } else if (likelyVideo) {
        // === VIDEO GENERATION ===
        handled = true;
        
        const startTime = performance.now();
        const res = await fetch(`${API_BASE_URL}/api/video`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: newMessage.content }),
        });
        const endTime = performance.now();
        duration = Math.round(endTime - startTime);
        setLastResponseTime(duration);
        
        const data = await res.json();

        if (data.success && data.taskId) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: `🎥 Video sedang dibuat... status: pending (Task ID: ${data.taskId})`,
              type: "text",
              responseTimeMs: duration,
            },
          ]);

          const interval = setInterval(async () => {
            const statusRes = await fetch(
              `${API_BASE_URL}/api/video/status/${data.taskId}`
            );
            const statusData = await statusRes.json();

            setMessages((prevMsgs) => {
                const updated = [...prevMsgs];
                const lastIndex = updated.length - 1;
                const lastMessage = updated[lastIndex];

                if (statusData.status === "succeeded") {
                    clearInterval(interval);
                    const videoUrl = statusData.video_url || null;
                    updated.pop(); 
                    return [
                        ...updated,
                        { role: "assistant", content: "🎬 Video selesai:", type: "text" },
                        { role: "assistant", content: videoUrl, type: "video" }, 
                    ];
                } else if (statusData.status === "failed") {
                    clearInterval(interval);
                    updated.pop(); 
                    return [
                        ...updated,
                        {
                            role: "assistant",
                            content: "⚠️ Gagal generate video. Coba deskripsi yang berbeda.",
                            type: "text",
                        },
                    ];
                } else if (lastMessage?.content?.startsWith("🎥 Video sedang dibuat")) {
                    updated[lastIndex] = {
                        ...lastMessage,
                        content: `🎥 Video sedang dibuat... status: ${statusData.status} (Task ID: ${data.taskId})`,
                    };
                }
                return updated;
            });
          }, 5000);

        } else {
          reply = "⚠️ Gagal memulai proses generate video. Mungkin ada masalah dengan API.";
        }
      } 
      
      // === CHAT TEXT & FALLBACK LOGIC ===
      if (!handled || reply) {
        
        const startTime = performance.now();
        
        const res = await fetch(`${CHATBOT_API_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
              messages: currentMessages, 
              sessionId: sessionId
          }),
        });
        
        const endTime = performance.now();
        duration = Math.round(endTime - startTime);
        setLastResponseTime(duration); 
        
        const data = await res.json();
        
        let ai_response: string | null = 
          data?.choices?.[0]?.message?.content ||
          null; // Didefinisikan sebagai string | null
          
        if (!handled && ai_response) {
              const media_keywords = /(gambar|image|foto|video|animasi|gerak)/i;
              if (media_keywords.test(newMessage.content as string)) {
                ai_response += `\n\n---\n\nApakah Anda ingin saya **buatkan gambar** atau **generate video** berdasarkan deskripsi tadi? Coba gunakan perintah: **gambarkan [deskripsi]**`;
              }
        }
        
        // Gunakan reply error dari blok media (jika ada) atau gunakan respon AI
        reply = reply || ai_response; 
        
        if (reply !== null) { // Pastikan reply bukan null saat menambahkan pesan
          // BARIS SETMESSAGES YANG ANDA TANYAKAN KINI BEBAS DARI ERROR:
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: reply, type: "text", responseTimeMs: duration }, 
          ]);
        }
      }
    } catch (err) {
      console.error(err);
      // 'duration' kini dapat diakses di sini (perbaikan scope)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Error connecting to AI server",
          type: "text",
          responseTimeMs: duration, 
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-auto text-white flex flex-col items-center px-6 py-16">
      <div className="w-full max-w-3xl flex flex-col flex-1">
        
        {/* Logo dan Title */}
        <div className="flex justify-center mb-4">
          <img
            src="/mbokdesiti-logo.png" 
            alt="MbokDeSiti AI Logo"
            className="w-28 h-28 md:w-60 md:h-60 object-contain"
          />
        </div>
        <div className="text-center mb-16">
        <h1 className="text-5xl md:text-5xl font-bold text-orange-400 font-mono tracking-wider mb-6">
          MBOKDe<span className="text-cyan-400">-SITI</span>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan-600 to-orange-400 mx-auto mb-8 mt-5"></div>
          <span className="block text-2xl md:text-3xl text-gray-400 mt-2 tracking-widest">
            MULTI-SOURCE BREACH & OPEN-DATA KNOWLEDGE, DETECTION - CTI
          </span>
        </h1>
        <p className="text-gray-400 font-mono text-lg max-w-2xl mx-auto leading-relaxed tracking-wide">
          is an AI-driven cyber threat intelligence analyst chatbot built to track breaches across multiple sources, detect critical exposure, and deliver clear, actionable insights based on curated cyber threat intelligence database.
        </p>
      </div>


        {/* Chat window */}
        <div className="flex-1 overflow-y-auto bg-slate-900/90 border border-cyan-500/30 rounded-lg p-4 space-y-4 h-[60vh]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`max-w-[80%] px-4 py-2 rounded-md font-mono text-sm leading-relaxed ${
                msg.role === "user"
                  ? "ml-auto bg-cyan-600 text-white"
                  : "mr-auto bg-slate-800 border border-orange-500/40 text-gray-200"
              }`}
            >
              {/* Cek jika content adalah null sebelum merender */}
              {msg.content === null ? (
                <p className="text-red-400">⚠️ Respon AI kosong.</p>
              ) : msg.type === "image" ? (
                <img
                  src={msg.content}
                  alt="Generated"
                  className="rounded-md max-w-full"
                />
              ) : msg.type === "video" ? (
                <video
                  src={msg.content}
                  controls
                  className="rounded-md max-w-full"
                />
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ node, ...props }) => <p className="mb-1" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc ml-5 mb-1 space-y-1" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal ml-5 mb-1 space-y-1" {...props} />,
                    strong: ({ node, ...props }) => <strong className="font-bold text-orange-400" {...props} />,
                    hr: ({ node, ...props }) => <hr className="my-3 border-t border-cyan-500/50" {...props} />,
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              )}
              
              {/* === TAMPILAN WAKTU JAWAB === */}
              {msg.role === 'assistant' && msg.responseTimeMs !== undefined && msg.responseTimeMs !== null && (
                  <p className="text-xs text-right text-gray-500 mt-1 italic">
                      Waktu Jawab: {msg.responseTimeMs.toFixed(0)} ms
                  </p>
              )}
              {/* === AKHIR TAMPILAN WAKTU JAWAB === */}

            </div>
          ))}
          <div ref={messagesEndRef} /> {/* Element untuk auto-scroll */}

          {loading && (
            <div className="mr-auto bg-slate-800 border border-orange-500/40 text-gray-300 px-4 py-2 rounded-md font-mono text-sm animate-pulse">
              MbokDeSiti AI sedang mengetik...
            </div>
          )}
        </div>

        {/* Input Area UI */}
        <div className="mt-4 flex flex-col space-y-2">

            <div className="flex space-x-2">
                {/* Input Teks */}
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Type a message, for example 'APT35 tactics analysis'... atau 'Cari breach data Indonesia'"
                    className="flex-1 px-4 py-2 bg-slate-800 border border-cyan-500/40 rounded-md text-white font-mono 
                            focus:border-orange-400 focus:ring focus:ring-orange-400/30 outline-none"
                    disabled={loading}
                />
                <button
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                    className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-orange-500 text-white font-mono rounded-md 
                            border border-cyan-500/40 hover:scale-[1.02] transform transition disabled:opacity-50"
                >
                    {loading ? "..." : "Kirim"}
                </button>
          
            </div>
            {/* === TAMPILAN WAKTU JAWAB DI BAWAH INPUT === */}
            {lastResponseTime !== null && (
                <div className="text-right pt-1">
                    <span className="text-xs text-gray-500 font-mono italic">
                        Latency Terakhir: **{lastResponseTime.toFixed(0)} ms**
                    </span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
