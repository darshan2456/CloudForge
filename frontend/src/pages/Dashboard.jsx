
import { Link, useOutletContext } from "react-router-dom";

import {
    Rocket,
    Activity,
    CheckCircle,
    Cloud,
    Plus,
    Package,
    Monitor
} from "lucide-react";

export default function Dashboard() {
    const {
        health,
        status,
        deployments
    } = useOutletContext();

    const successful = deployments.filter(
        deployment => deployment.status === "success"
    ).length;

    const active = deployments.filter(
        deployment => ["queued", "running"]
            .includes(deployment.status)
    ).length;

    const statistics = [
        {
            label: "Total Deployments",
            value: deployments.length,
            icon: Rocket
        },
        {
            label: "Successful Builds",
            value: successful,
            icon: CheckCircle
        },
        {
            label: "Active Pipelines",
            value: active,
            icon: Activity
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
                    <div
                        className="panel stat-card"
                        key={label}
                    >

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

                {deployments.length === 0 ? (

                    <div className="empty-state">
                        <Package size={44} />

                        <h3>No deployments yet</h3>

                        <Link
                            to="/deployments/new"
                            className="primary-button"
                        >
                            Create Deployment
                        </Link>
                    </div>

                ) : (

                    deployments.slice(0, 5).map(deployment => (
                        <div
                            className="resource-row"
                            key={deployment.id}
                            style={{ marginTop: 22 }}
                        >
                            <Rocket size={24} />

                            <div className="resource-info">
                                <h3>{deployment.name}</h3>
                                <p>{deployment.repository}</p>
                            </div>

                            <Link
                                to="/deployments"
                                className="tag"
                            >
                                {deployment.status}
                            </Link>
                        </div>
                    ))

                )}
            </section>

            <h2>Infrastructure</h2>

            <div className="two-column-grid">

                <div className="panel resource-row">
                    <Monitor size={30} />

                    <div className="resource-info">
                        <h3>Private Cloud</h3>
                        <p>Jenkins and local Docker</p>
                    </div>
                </div>

                <div className="panel resource-row">
                    <Cloud size={30} />

                    <div className="resource-info">
                        <h3>Public Cloud</h3>
                        <p>Microsoft Azure Ubuntu VM</p>
                    </div>

                    <span className="tag">Configured</span>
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
