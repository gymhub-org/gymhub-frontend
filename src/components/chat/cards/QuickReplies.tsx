import { useContext } from "react";
import type { ChatCard } from "./cardSchema";
import { ChatActions } from "./chatActions";
import type { QuickRepliesData } from "./smallData";

const QuickReplies: React.FC<{ card: ChatCard }> = ({ card }) => {
  const { send } = useContext(ChatActions);
  const data = card.data as unknown as QuickRepliesData;
  return (
    <div className="flex flex-wrap gap-2">
      {data.items.map((item) => (
        <button
          key={item.label}
          onClick={() => send(item.message)}
          className="min-h-11 px-4 rounded-full bg-white/5 border border-white/10 text-sm text-slate-200 hover:border-primary/40"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export default QuickReplies;
