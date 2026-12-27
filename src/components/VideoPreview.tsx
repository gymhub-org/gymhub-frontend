import React, { useState } from "react";
import { Play } from "lucide-react";
import { useT } from "../i18n/I18nContext";
import { useVideoAutoload } from "../services/videoPreference";

interface Props {
  videoId: string;
  number: number;
  title: string;
}

/**
 * Nothing is requested from YouTube until the person asks to play (not even a
 * thumbnail), unless they allowed videos beforehand; and then only from the
 * cookie-less domain.
 */
const VideoPreview: React.FC<Props> = ({ videoId, number, title }) => {
  const { t } = useT();
  const [playing, setPlaying] = useState(false);
  const autoload = useVideoAutoload();

  return (
    <div className="sm:flex-1 rounded-lg overflow-hidden border border-white/8 bg-black">
      {playing || autoload ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}${playing ? "?autoplay=1" : ""}`}
          title={title}
          className="w-full h-44 sm:h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          onClick={() => setPlaying(true)}
          className="w-full h-44 sm:h-full flex flex-col items-center justify-center gap-2 px-4 hover:bg-white/5 transition-colors"
        >
          <Play size={28} className="text-white" />
          <span className="text-sm font-bold text-white">
            {t("exercise.modal.playVideo", { n: number })}
          </span>
          <span className="text-xs text-slate-400 text-center">
            {t("exercise.modal.playNotice")}
          </span>
        </button>
      )}
    </div>
  );
};

export default VideoPreview;
