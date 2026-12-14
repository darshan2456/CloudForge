import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";
import useHealth from "../../hooks/useHealth";
import api from "../../services/api";

const terminalStatuses = [
    "success",
    "failed",
    "aborted"
];

export default function Layout() {
    const { health, status } = useHealth();

    const [deployments, setDeployments] = useState([]);
    const [deploymentError, setDeploymentError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    // Poll deployment status every 3 seconds
    useEffect(() => {
        let active = true;
        let timer;

        const controller = new AbortController();

        async function fetchDeployments() {
            try {
                const response = await api.get("/deployments", {
                    signal: controller.signal
                });

                const records = response.data;

                const updated = await Promise.all(
                    records.map(async deployment => {
                        if (terminalStatuses.includes(deployment.status)) {
                            return deployment;
                        }

                        try {
                            const response = await api.get(
                                `/deployments/${deployment.id}`,
                                {
                                    signal: controller.signal,
                                    timeout: 30000
                                }
                            );

                            return response.data;

                        } catch {
                            return deployment;
                        }
                    })
                );

                if (active) {
                    setDeployments(updated);
                    setDeploymentError("");
                }

            } catch {
                if (active) {
                    setDeploymentError(
                        "Unable to retrieve deployments."
                    );
                }

            } finally {
                if (active) {
                    timer = setTimeout(fetchDeployments, 3000);
                }
            }
        }

        fetchDeployments();

        return () => {
            active = false;
            clearTimeout(timer);
            controller.abort();
        };

    }, [refreshKey]);


    // Trigger actual deployment through Express
    async function createDeployment(configuration) {
        const response = await api.post(
            "/deployments",
            configuration,
            { timeout: 15000 }
        );

        setDeployments(previous => [
            response.data,
            ...previous.filter(d => d.id !== response.data.id)
        ]);

        setRefreshKey(previous => previous + 1);

        return response.data;
    }


    return (
        <div className="app-layout">
            <Sidebar />

            <div className="main-area">
                <Header status={status} />

                <main className="page-content">
                    {deploymentError && (
                        <div className="error-message">
                            {deploymentError}
                        </div>
                    )}

                    <Outlet context={{
                        health,
                        status,
                        deployments,
                        createDeployment
                    }} />
                </main>
            </div>
        </div>
    );
}