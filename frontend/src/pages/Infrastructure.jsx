
import { Monitor, Cloud, Container } from "lucide-react";

export default function Infrastructure() {
    const resources = [
        {
            name: "Private Cloud",
            description: "WSL 2 and Docker Desktop",
            icon: Monitor
        },
        {
            name: "Public Cloud",
            description: "Microsoft Azure Ubuntu VM",
            icon: Cloud
        },
        {
            name: "Container Engine",
            description: "Local and remote Docker Engines",
            icon: Container
        }
    ];

    return (
        <div className="page">

            <div className="page-heading">
                <div>
                    <h1>Infrastructure</h1>
                    <p>
                        Manage your private and public cloud resources.
                    </p>
                </div>
            </div>

            {resources.map(({ name, description, icon: Icon }) => (
                <div
                    className="panel resource-row"
                    key={name}
                >
                    <Icon size={30} />

                    <div className="resource-info">
                        <h3>{name}</h3>
                        <p>{description}</p>
                    </div>

                    <span className="tag">Configured</span>
                </div>
            ))}

        </div>
    );
}
