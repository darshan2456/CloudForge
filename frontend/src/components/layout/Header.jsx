import { UserCircle, Globe } from "lucide-react";

export default function Header({ status }) {
    return (
        <header className="header">
            <div className="header-location">
                <Globe size={17} />
                <span>Workspace / CloudForge</span>
            </div>

            <div className="header-actions">
                <div className="status-indicator">
                    <span className={`status-dot ${status}`} />

                    <span>
                        {status === "healthy"
                            ? "API Online"
                            : status === "checking"
                                ? "Connecting..."
                                : status === "unhealthy"
                                    ? "API Unhealthy"
                                    : "API Offline"}
                    </span>
                </div>

                <UserCircle size={26} />
            </div>
        </header>
    );
}