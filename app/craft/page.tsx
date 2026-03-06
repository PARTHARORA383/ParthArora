import { VideoPlayer } from "@/components/video-player";

const craftVideos = [
  {
    title: "Usefork 20",
    src: "/videos/craft1.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft2.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft3.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft4.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft6.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft7.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft8.mp4",
  },
  {
    title: "Usefork 20",
    src: "/videos/craft9.mp4",
  },
];

export default function CraftPage() {
  return (
    <div className="px-4 py-10">
      <h1 className="text-xl font-medium mb-6">CRAFT</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {craftVideos.map((video, index) => (
          <VideoPlayer key={index} src={video.src} title={video.title} />
        ))}
      </div>
    </div>
  );
}
