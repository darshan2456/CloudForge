import { Shield, Lock, Network } from "lucide-react";

export default function Security() {
    const components = [
        {
            name: "Firewall Rules",
            description: "Manage inbound and outbound traffic.",
            icon: Shield
        },
        {
            name: "AWS Security Groups",
            description: "Control network access to EC2 instances.",
            icon: Lock
        },
        {
            name: "Kubernetes Network Policies",
            description: "Control communication between workloads.",
            icon: Network
        }
    ];

    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>Security</h1>
                    <p>Manage infrastructure security policies.</p>
                </div>
            </div>

            {components.map(({ name, description, icon: Icon }) => (
                <div className="panel resource-row" key={name}>
                    <Icon size={28} />

                    <div className="resource-info">
                        <h3>{name}</h3>
                        <p>{description}</p>
                    </div>

                    <span className="tag">Pending integration</span>
                </div>
            ))}
        </div>
    );
}