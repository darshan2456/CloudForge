import { NavLink } from "react-router-dom";

import {
    Cloud,
    LayoutDashboard,
    Rocket,
    Server,
    Workflow,
    Shield,
    Settings,
    Plus
} from "lucide-react";

const navigation = [
    { name: "Overview", path: "/", icon: LayoutDashboard },
    { name: "Deployments", path: "/deployments", icon: Rocket },
    { name: "Infrastructure", path: "/infrastructure", icon: Server },
    { name: "Pipelines", path: "/pipelines", icon: Workflow },
    { name: "Security", path: "/security", icon: Shield },
    { name: "Settings", path: "/settings", icon: Settings }
];

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="brand">
                <Cloud size={30} />

                <div>
                    <h2>CloudForge</h2>
                    <span>Hybrid Cloud Platform</span>
                </div>
            </div>

            <NavLink to="/deployments/new" className="primary-button">
                <Plus size={18} />
                New Deployment
            </NavLink>

            <span className="navigation-label">WORKSPACE</span>

            <nav className="navigation">
                {navigation.map(({ name, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end
                        className={({ isActive }) =>
                            `nav-link ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={19} />
                        <span>{name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <span className="status-dot healthy" />

                <div>
                    <strong>Local Workspace</strong>
                    <small>CloudForge v0.1.0</small>
                </div>
            </div>
        </aside>
    );
}