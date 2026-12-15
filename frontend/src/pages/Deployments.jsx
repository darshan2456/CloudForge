
import { useState, useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";

import {
    Rocket,
    Plus,
    Terminal,
    ExternalLink
} from "lucide-react";

import api from "../services/api";

const statusColors = {
    queued: "#eab308",
    running: "#60a5fa",
    success: "#22c55e",
    failed: "#ef4444",
    aborted: "#94a3b8",
    unknown: "#94a3b8"
};

export default function Deployments() {
    const { deployments } = useOutletContext();

    const [selectedId, setSelectedId] = useState(null);
    const [logs, setLogs] = useState("");

    const selected = deployments.find(
        deployment => deployment.id === selectedId
    );

    // Fetch Jenkins logs for the selected deployment
    useEffect(() => {
        if (!selectedId) return;

        let active = true;
        let timer;

        const controller = new AbortController();

        async function fetchLogs() {
            try {
                const response = await api.get(
                    `/deployments/${selectedId}/logs`,
                    {
                        signal: controller.signal,
                        timeout: 30000
                    }
                );

                if (active) {
                    setLogs(response.data.logs);
                }

            } catch {
                if (active) {
                    setLogs("Unable to retrieve Jenkins logs.");
                }
            } finally {
                if (
                    active &&
                    !["success", "failed", "aborted"]
                        .includes(selected?.status)
                ) {
                    timer = setTimeout(fetchLogs, 3000);
                }
            }
        }

        fetchLogs();

        return () => {
            active = false;
            clearTimeout(timer);
            controller.abort();
        };

    }, [selectedId, selected?.status]);


    function toggleLogs(id) {
        setLogs("Loading Jenkins logs...");

        setSelectedId(previous =>
            previous === id ? null : id
        );
    }


    return (
        <div className="page">

            <div className="page-heading">
                <div>
                    <h1>Deployments</h1>
                    <p>Monitor your application deployments.</p>
                </div>

                <Link
                    to="/deployments/new"
                    className="primary-button"
                >
                    <Plus size={18} />
                    New Deployment
                </Link>
            </div>

            {deployments.length === 0 && (
                <section className="panel empty-state">
                    <Rocket size={48} />
                    <h3>No deployments yet</h3>
                    <p>Deploy your first application.</p>
                </section>
            )}

            {deployments.map(deployment => (
                <section
                    className="panel"
                    key={deployment.id}
                >

                    <div className="page-heading">

                        <div>
                            <h2>{deployment.name}</h2>
                            <p>{deployment.repository}</p>
                        </div>

                        <span
                            className="tag"
                            style={{
                                color: statusColors[deployment.status],
                                textTransform: "uppercase"
                            }}
                        >
                            {deployment.status}
                        </span>

                    </div>

                    <div className="details-grid">

                        <div>
                            <span>Branch</span>
                            <strong>{deployment.branch}</strong>
                        </div>

                        <div>
                            <span>Environment</span>
                            <strong>
                                {deployment.environment}
                            </strong>
                        </div>

                        <div>
                            <span>Pipeline</span>
                            <strong>{deployment.pipeline}</strong>
                        </div>

                        <div>
                            <span>Jenkins Build</span>

                            <strong>
                                {deployment.buildNumber
                                    ? `#${deployment.buildNumber}`
                                    : "Waiting in queue"}
                            </strong>
                        </div>

                        <div>
                            <span>Container Port</span>
                            <strong>{deployment.port}</strong>
                        </div>

                        <div>
                            <span>Created</span>

                            <strong>
                                {new Date(deployment.createdAt)
                                    .toLocaleString()}
                            </strong>
                        </div>

                    </div>

                    <div className="button-group">

                        <button
                            className="secondary-button"
                            onClick={() =>
                                toggleLogs(deployment.id)
                            }
                        >
                            <Terminal size={16} />

                            {selectedId === deployment.id
                                ? "Hide Logs"
                                : "View Logs"}
                        </button>

                        {deployment.status === "success" &&
                            deployment.url && (

                                <a
                                    className="primary-button"
                                    href={deployment.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink size={16} />
                                    Open Application
                                </a>

                            )}

                    </div>

                    {deployment.error && (
                        <p
                            className="error-message"
                            role="alert"
                        >
                            {deployment.error}
                        </p>
                    )}

                    {deployment.environment === "public" &&
                        deployment.url && (
                            <p>
                                External access depends on the
                                Azure firewall rule for this port.
                            </p>
                        )}

                    {deployment.url && (
                        <p style={{ marginTop: 16 }}>
                            URL: {deployment.url}
                        </p>
                    )}

                    {selectedId === deployment.id && (
                        <pre
                            style={{
                                background: "#090d14",
                                color: "#a7f3d0",
                                padding: 18,
                                borderRadius: 8,
                                marginTop: 20,
                                maxHeight: 400,
                                overflow: "auto",
                                fontSize: 12,
                                lineHeight: 1.6,
                                border: "1px solid #252e3d"
                            }}
                        >
                            {logs || "Waiting for output..."}
                        </pre>
                    )}

                </section>
            ))}

        </div>
    );
}
