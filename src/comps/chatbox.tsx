export default function ChatBox({text}: {text: string}) {
    return <>
        <div className="flex justify-start p-2 mt-2 w-full max-w-lg bg-gray-800 border-gray-400 rounded-lg border">
           <p className="text-red-600">{text}</p>
        </div>
    </>
}

export function SentChatBox({text}: {text: string}) {
    return <>
        <div className="flex justify-end p-2 mt-2 w-full max-w-lg bg-gray-800 border-gray-400 rounded-lg border">
           <p className="text-green-600">{text}</p>
        </div>
    </>
}