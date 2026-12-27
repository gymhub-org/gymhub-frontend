import { afterEach, describe, expect, it } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import {
  ExerciseModalProvider,
  useExerciseModal,
} from "../context/ExerciseModalContext";
import ExerciseModal from "./ExerciseModal";
import { installFakeHttp } from "../test/fakeHttp";

const ID = "dQw4w9WgXcQ";
let restore = () => {};
afterEach(() => restore());

function Opener({ id }: { id: string }) {
  const { openExerciseModal } = useExerciseModal();
  return (
    <button onClick={() => openExerciseModal({ id, name: "Press banca" })}>
      open
    </button>
  );
}

async function openWithMedia(media: {
  video_url_1?: string | null;
  video_url_2?: string | null;
  image_url?: string | null;
}) {
  const http = installFakeHttp(() => ({
    status: 200,
    data: { video_url_1: null, video_url_2: null, image_url: null, ...media },
  }));
  restore = http.restore;
  // unique id per call: the media cache in the context is module-level
  const id = `ex-${Math.random()}`;
  const view = render(
    <ExerciseModalProvider>
      <Opener id={id} />
      <ExerciseModal />
    </ExerciseModalProvider>,
  );
  await act(async () => {
    view.getByText("open").click();
  });
  await waitFor(() =>
    expect(
      document.querySelector("[class*='skeleton'], .animate-pulse"),
    ).toBeNull(),
  );
  return view;
}

describe("ExerciseModal external media", () => {
  it("renders the image when the URL is https", async () => {
    await openWithMedia({ image_url: "https://cdn.example.com/a.png" });
    const imgs = document.querySelectorAll("img");
    expect(imgs.length).toBe(2);
    imgs.forEach((i) =>
      expect(i.getAttribute("src")).toBe("https://cdn.example.com/a.png"),
    );
  });

  it.each([
    "http://evil.example.com/a.png",
    "javascript:alert(1)",
    "data:image/png;base64,AAAA",
  ])("renders no <img> for %s", async (url) => {
    await openWithMedia({
      image_url: url,
      video_url_1: `https://www.youtube.com/watch?v=${ID}`,
    });
    expect(document.querySelectorAll("img").length).toBe(0);
  });

  it("embeds a valid YouTube video from a watch URL with extra params", async () => {
    await openWithMedia({
      video_url_1: `https://www.youtube.com/watch?v=${ID}&t=1`,
    });
    await act(async () => {
      screen.getByRole("button", { name: /Reproducir video 1/ }).click();
    });
    const frame = await screen.findByTitle("Press banca vídeo 1");
    expect(frame.getAttribute("src")).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`,
    );
  });

  it("embeds a youtu.be short link", async () => {
    await openWithMedia({ video_url_1: `https://youtu.be/${ID}` });
    await act(async () => {
      screen.getByRole("button", { name: /Reproducir video 1/ }).click();
    });
    const frame = await screen.findByTitle("Press banca vídeo 1");
    expect(frame.getAttribute("src")).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`,
    );
  });

  it("never builds an iframe from an id containing a path or query", async () => {
    await openWithMedia({
      video_url_1: "https://www.youtube.com/watch?v=abc/../../evil",
    });
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("does not link to a non-https video URL", async () => {
    await openWithMedia({ video_url_1: "javascript:alert(1)" });
    expect(document.querySelector("iframe")).toBeNull();
    expect(document.querySelector("a[href^='javascript:']")).toBeNull();
  });
});

describe("ExerciseModal detail", () => {
  it("shows the exercise detail above the unchanged media block", async () => {
    const http = installFakeHttp((req) =>
      req.url.endsWith("/media")
        ? {
            status: 200,
            data: {
              video_url_1: null,
              video_url_2: null,
              image_url: "https://cdn.example.com/a.png",
            },
          }
        : {
            status: 200,
            data: {
              id: "x",
              name: "Press banca",
              muscles: [
                { slug: "chest", display_name: "Pecho", role: "primary" },
              ],
              info: { level: "expert" },
              instructions: ["Press it."],
            },
          },
    );
    restore = http.restore;
    const view = render(
      <ExerciseModalProvider>
        <Opener id={`ex-${Math.random()}`} />
        <ExerciseModal />
      </ExerciseModalProvider>,
    );
    await act(async () => {
      view.getByText("open").click();
    });
    await screen.findByText("Press it.");
    expect(screen.getByText("Experto")).toBeTruthy();
    await waitFor(() =>
      expect(document.querySelectorAll("img").length).toBe(2),
    );
    expect(http.requests.some((r) => r.url.endsWith("/media"))).toBe(true);
  });
});

describe("ExerciseModal without media", () => {
  it("says there is no media and never leaks server configuration names", async () => {
    await openWithMedia({});
    expect(
      screen.getByText("No hay media disponible para este ejercicio"),
    ).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/API_KEY/);
  });
});

describe("ExerciseModal video preview", () => {
  const media = { video_url_1: `https://www.youtube.com/watch?v=${ID}` };

  it("requests nothing from YouTube before the click", async () => {
    await openWithMedia(media);
    expect(document.querySelector("iframe")).toBeNull();
    expect(document.body.innerHTML).not.toMatch(/youtube\.com\/|ytimg/);
  });

  it("loads the cookie-less player after the click", async () => {
    await openWithMedia(media);
    await act(async () => {
      screen.getByRole("button", { name: /Reproducir video 1/ }).click();
    });
    expect(document.querySelector("iframe")?.getAttribute("src")).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`,
    );
  });
});
