import { Monitor, Cloud, Container } from "lucide-react";

export default function Infrastructure() {
    const resources = [
        {
            name: "Private Cloud",
            description: "WSL 2 and local Kubernetes",
            icon: Monitor
        },
        {
            name: "Public Cloud",
            description: "Amazon EC2 and remote Kubernetes",
            icon: Cloud
        },
        {
            name: "Container Engine",
            description: "Docker Engine and image registry",
            icon: Container
        }
    ];

    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>Infrastructure</h1>
                    <p>Manage your private and public cloud resources.</p>
                </div>
            </div>

            {resources.map(({ name, description, icon: Icon }) => (
                <div className="panel resource-row" key={name}>
                    <Icon size={30} />

                    <div className="resource-info">
                        <h3>{name}</h3>
                        <p>{description}</p>
                    </div>

                    <span className="tag">Not connected</span>
                </div>
            ))}
        </div>
    );
}