import axios from "axios";
import { useEffect, useState } from "react";
import styles from "./App.module.css";

type ConnectionStatus = "loading" | "connected" | "unavailable";

type HealthResponse = {
  status: string;
};

const apiOrigin = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
const healthUrl = `${apiOrigin}/api/health`;

function App() {
  const [status, setStatus] = useState<ConnectionStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      setStatus("loading");

      try {
        const response = await axios.get<HealthResponse>(healthUrl, {
          signal: controller.signal,
          timeout: 15_000,
        });

        if (response.data.status !== "ok") {
          throw new Error("Unexpected API health response");
        }

        setStatus("connected");
      } catch (error) {
        if (!axios.isCancel(error)) {
          setStatus("unavailable");
        }
      }
    }

    void checkHealth();
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <p className={styles.brand}>NoBrainQuiz</p>
        <h1 className={styles.title}>A small quiz for curious minds.</h1>
        <p className={styles.intro}>
          Ten questions, one at a time. The quiz is on its way.
        </p>

        <section className={styles.card} aria-labelledby="connection-heading">
          <h2 id="connection-heading" className={styles.cardTitle}>
            Connection check
          </h2>
          {status === "loading" && (
            <p className={styles.status} role="status">
              Checking the quiz API…
            </p>
          )}
          {status === "connected" && (
            <p className={styles.status} role="status">
              Quiz API is ready.
            </p>
          )}
          {status === "unavailable" && (
            <div role="alert">
              <p className={styles.status}>Quiz API is unavailable right now.</p>
              <button
                className={styles.retryButton}
                type="button"
                onClick={() => setAttempt((current) => current + 1)}
              >
                Try again
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default App;
