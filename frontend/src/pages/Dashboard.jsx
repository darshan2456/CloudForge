import { Link, useOutletContext } from "react-router-dom";

import {
    Rocket,
    Activity,
    Server,
    Cloud,
    Plus,
    Monitor,
    Package
} from "lucide-react";

export default function Dashboard() {
    const { health, status, draft } = useOutletContext();

    const statistics = [
        {
            label: "Deployment Drafts",
            value: draft ? 1 : 0,
            icon: Rocket
        },
        {
            label: "Running Services",
            value: "—",
            icon: Activity
        },
        {
            label: "Connected Clusters",
            value: "—",
            icon: Server
        },
        {
            label: "API Status",
            value: status,
            icon: Cloud
        }
    ];

    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>Overview</h1>
                    <p>
                        Manage your hybrid cloud infrastructure
                        and application deployments.
                    </p>
                </div>

                <Link
                    to="/deployments/new"
                    className="primary-button"
                >
                    <Plus size={18} />
                    New Deployment
                </Link>
            </div>

            <div className="stats-grid">
                {statistics.map(({ label, value, icon: Icon }) => (
                    <div className="panel stat-card" key={label}>
                        <div className="stat-heading">
                            <span>{label}</span>
                            <Icon size={20} />
                        </div>

                        <h2 className={
                            label === "API Status" ? status : ""
                        }>
                            {value}
                        </h2>
                    </div>
                ))}
            </div>

            <section className="panel">
                <h2>Recent Deployments</h2>

                {draft ? (
                    <div className="resource-row">
                        <Rocket size={24} />

                        <div className="resource-info">
                            <h3>{draft.name}</h3>
                            <p>{draft.repository}</p>
                        </div>

                        <Link to="/deployments" className="tag">
                            Draft
                        </Link>
                    </div>
                ) : (
                    <div className="empty-state">
                        <Package size={44} />
                        <h3>No deployments yet</h3>
                        <p>
                            Configure your first application
                            deployment to get started.
                        </p>

                        <Link
                            to="/deployments/new"
                            className="primary-button"
                        >
                            Create Deployment
                        </Link>
                    </div>
                )}
            </section>

            <h2>Infrastructure</h2>

            <div className="two-column-grid">
                <div className="panel resource-row">
                    <Monitor size={30} />

                    <div className="resource-info">
                        <h3>Private Cloud</h3>
                        <p>Local Kubernetes infrastructure</p>
                    </div>

                    <span className="tag">Pending</span>
                </div>

                <div className="panel resource-row">
                    <Cloud size={30} />

                    <div className="resource-info">
                        <h3>Public Cloud</h3>
                        <p>AWS EC2 infrastructure</p>
                    </div>

                    <span className="tag">Pending</span>
                </div>
            </div>

            <section className="panel">
                <h2>System Health</h2>

                <div className="health-details">
                    <p>
                        Service: {health?.service || "Unavailable"}
                    </p>

                    <p>
                        Backend uptime: {
                            health
                                ? `${Math.floor(health.uptime)} seconds`
                                : "Unavailable"
                        }
                    </p>

                    <p>
                        Last successful check: {
                            health
                                ? new Date(health.timestamp)
                                    .toLocaleTimeString()
                                : "Unavailable"
                        }
                    </p>
                </div>
            </section>
        </div>
    );
}