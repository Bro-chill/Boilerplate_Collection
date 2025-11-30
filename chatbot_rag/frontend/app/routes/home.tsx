import type { Route } from "./+types/home";
import { Chat } from "../components/Chat";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "RAG Chatbot" },
    { name: "description", content: "AI-powered chatbot with RAG capabilities" },
  ];
}

export default function Home() {
  return (
    <main className="flex flex-col h-screen max-w-4xl mx-auto bg-gray-900">
      <header className="text-center p-4 border-b border-gray-700">
        <h1 className="text-xl font-semibold text-cyan-400">RAG Chatbot</h1>
      </header>
      <Chat />
    </main>
  );
}
