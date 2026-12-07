import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "lenis/dist/lenis.css";
import "./index.css";

// Public, static showcase: no business API, session forwarding, or login is required.
// Unused server starter files remain available for deliberate full-stack extensions.
createRoot(document.getElementById("root")!).render(<App />);
