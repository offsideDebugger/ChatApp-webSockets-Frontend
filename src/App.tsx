
import { useEffect, useRef, useState } from "react";
import ChatBox from "./comps/chatbox";
import { SentChatBox } from "./comps/chatbox";

interface Message {
  text: string;
  type: 'sent' | 'received';
  timestamp: number;
}

function App() {

  const [messages, setMessages] = useState<Message[]>([
    { text: "Hello there!", type: 'received', timestamp: Date.now() - 4000 },
    { text: "Welcome to the chat app.", type: 'received', timestamp: Date.now() - 3000 },
    { text: "Hi Boss!", type: 'sent', timestamp: Date.now() - 2000 },
    { text: "Glad to be here.", type: 'sent', timestamp: Date.now() - 1000 }
  ]);
  const [inputValue, setInputValue] = useState<string>("");
  const [roomId, setRoomId] = useState<string>("");
  const [isJoined,setIsJoined]=useState(false)
  const wsRef=useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const ws=new WebSocket("ws://localhost:8080");
    console.log("Connected to server")
    wsRef.current=ws;
    ws.onmessage=(event)=>{
      console.log("Message from server:",event.data);
      setMessages((prevMessages) => [...prevMessages, {
        text: event.data,
        type: 'received',
        timestamp: Date.now()
      }]);
    }
    
    return () => {
      ws.close();
    }
  }, []);

  
  const handleRoomJoin=()=>{
    if(roomId){
      wsRef.current?.send(JSON.stringify({
        type:"join",
        payload:{roomId}
      }))
      setIsJoined(true)
      setRoomId("") // Clear room input after joining
    }
  }

  const handleButton = () => {
    if(!isJoined || !inputValue.trim()){
      return
    }
    wsRef.current?.send(JSON.stringify({
        type:"chat",
        payload:{message:inputValue}
      }))
    setMessages((prevMessages) => [...prevMessages, {
      text: inputValue,
      type: 'sent',
      timestamp: Date.now()
    }]);
    setInputValue("") // Clear input after sending
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleButton();
    }
  }

  return (
  <div className="h-screen bg-gray-900">
    <div className="flex flex-col items-center justify-center py-14">
          <h2 className='text-white text-3xl'>Join Chat Room</h2>
          <div className="mt-2">
            <input type="text" name="room" placeholder="Enter Room ID" value={roomId} onChange={(e) => setRoomId(e.target.value)} id="" className='p-2 mt-4 w-[400px] text-white bg-gray-700 border-gray-600 rounded-lg border' disabled={isJoined} />
            <button className='py-3 px-6 mt-4 ml-6 text-white bg-black rounded-lg ease-in-out duration-100 cursor-pointer border hover:bg-gray-600 transition' onClick={handleRoomJoin}>Join</button>
          </div>
    </div>
    <div className='flex flex-col justify-center items-center'>
      <h1 className='text-white text-4xl'>Welcome to the Chat App</h1>
      <div className='flex flex-col mt-4 p-4 h-96 max-w-2xl w-full bg-gray-800 rounded-lg'>
        <div className="overflow-y-auto flex flex-col flex-1 gap-4 py-4 px-6 w-full border-gray-600 rounded-lg border" >
          {messages.map((msg, index) => (
            msg.type === 'received' ? (
              <ChatBox key={index} text={msg.text} />
            ) : (
              <SentChatBox key={index} text={msg.text} />
            )
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className='flex justify-center items-center mt-4 w-full'>
          <input type="text" name="chat" id="" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={handleKeyPress} className='p-2 w-full text-white bg-gray-700 border-gray-600 rounded-lg border' placeholder="Type your message..." />
          <button className='py-3 px-6 ml-4 text-white bg-black rounded-lg ease-in-out duration-100 cursor-pointer border hover:bg-gray-600 transition'  onClick={handleButton}>Send</button>
        </div>
        {!isJoined && <h2 className='mt-8 p-4 text-white text-2xl bg-gray-800 border-gray-600 rounded-lg border'>You are not joined to any room</h2>}
      </div>
    </div>
  </div>
  )
}

export default App
