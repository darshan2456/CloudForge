import { useState, useEffect } from "react";
import api from "../services/api";

export default function useHealth() {
    const [health, setHealth] = useState(null);
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        let active = true;
        let timer;
        const controller = new AbortController();

        async function checkHealth() {
            try {
                const response = await api.get("/health", {
                    signal: controller.signal
                });

                if (!active) return;

                setHealth(response.data);
                setStatus(
                    response.data.status === "healthy"
                        ? "healthy"
                        : "unhealthy"
                );
            } catch {
                if (!active) return;

                setHealth(null);
                setStatus("offline");
            } finally {
                if (active) {
                    timer = setTimeout(checkHealth, 10000);
                }
            }
        }

        checkHealth();

        return () => {
            active = false;
            clearTimeout(timer);
            controller.abort();
        };
    }, []);

    return { health, status };
}