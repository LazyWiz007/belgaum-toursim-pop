import { watchUrl, thumbUrl, CHANNEL, type Video } from "@/content/videos";
import { useTranslations } from "next-intl";

/**
 * The department's film for this place, where one has been confirmed.
 *
 * A thumbnail and a link, never an embed: an iframe would load YouTube's
 * player and its cookies for every visitor to the page, whether or not they
 * ever press play. The thumbnail is our own copy for the same reason.
 */
export function DestinationFilm({ video }: { video: Video }) {
  const t = useTranslations("films");
  return (
    <div className="mt-16 border-t border-sandstone/30 pt-10">
                <h2 className="label text-sandstone">{t("onFilm")}</h2>
                <a
                  href={watchUrl(video.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-6 block max-w-xl"
                >
                  <div className="relative aspect-video overflow-hidden bg-forest/10">
                    <img
                      src={thumbUrl(video.id)}
                      alt=""
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
                      style={{ transitionTimingFunction: "var(--ease-cine)" }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center bg-forest/20 transition-colors duration-500 group-hover:bg-forest/5"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory/90 transition-transform duration-500 group-hover:scale-110">
                        <svg width="16" height="18" viewBox="0 0 16 18" fill="none" className="ml-1 text-forest">
                          <path d="M1 1.5v15l14-7.5z" fill="currentColor" />
                        </svg>
                      </span>
                    </span>
                  </div>
                  <p className="label mt-4 text-forest transition-colors duration-500 group-hover:text-turmeric">
                    Watch on {CHANNEL.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </p>
                </a>
              </div>
  );
}
