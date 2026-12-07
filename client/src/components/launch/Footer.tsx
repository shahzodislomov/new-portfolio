import { useI18n } from "@/i18n";
import { useLaunch } from "@/lib/launch-context";
import { Wordmark } from "./Brand";

const LINKS = ["lens", "features", "aperture", "gallery", "playground", "stack"] as const;

export function Footer() {
  const { scrollTo } = useLaunch();
  const { m } = useI18n();
  return (
    <footer className="border-t border-line bg-ink py-14">
      <div className="shell flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-[46ch]">
          <Wordmark />
          <p className="mt-5 text-[14px] leading-relaxed text-dim">{m.footer.body}</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3">
          {LINKS.map(id => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={e => {
                  e.preventDefault();
                  scrollTo(`#${id}`);
                }}
                className="text-[14px] text-dim transition-colors hover:text-bone"
              >
                {m.footer.links[id]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
