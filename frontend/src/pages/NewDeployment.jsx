import { useState } from "react";

import {
    useNavigate,
    useOutletContext
} from "react-router-dom";

import {
    Monitor,
    Cloud,
    ArrowRight,
    Save
} from "lucide-react";

const initialConfiguration = {
    name: "",
    repository: "",
    branch: "main",
    environment: "private",
    hypervisor: "wsl2",
    pipeline: "test-build-deploy",
    port: 3000
};

export default function NewDeployment() {
    const { draft, saveDraft } = useOutletContext();

    const navigate = useNavigate();

    const [configuration, setConfiguration] = useState({
        ...initialConfiguration,
        ...draft,
        hypervisor: draft?.hypervisor || "wsl2"
    });

    const [error, setError] = useState("");

    function update(field, value) {
        setConfiguration(previous => ({
            ...previous,
            [field]: value
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        setError("");

        let repository;

        try {
            repository = new URL(
                configuration.repository.trim()
            );
        } catch {
            setError("Enter a valid GitHub repository URL.");
            return;
        }

        const validPath =
            /^\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/;

        if (
            repository.protocol !== "https:" ||
            repository.hostname !== "github.com" ||
            repository.username ||
            repository.password ||
            repository.port ||
            repository.search ||
            repository.hash ||
            !validPath.test(repository.pathname)
        ) {
            setError("Enter an HTTPS GitHub repository URL.");
            return;
        }

        if (!configuration.branch.trim()) {
            setError("Branch name cannot be empty.");
            return;
        }

        const deployment = {
            ...configuration,
            repository: repository.href,
            branch: configuration.branch.trim(),
            port: Number(configuration.port),

            hypervisor: configuration.environment === "private"
                ? configuration.hypervisor
                : null,

            status: "draft",
            createdAt: new Date().toISOString()
        };

        try {
            saveDraft(deployment);
            navigate("/deployments");
        } catch {
            setError("Unable to save draft in browser storage.");
        }
    }

    const stages =
        configuration.pipeline === "test-build-deploy"
            ? ["Clone", "Test", "Build", "Deploy"]
            : ["Clone", "Build", "Deploy"];

    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>New Deployment</h1>
                    <p>
                        Configure an application for deployment
                        on your hybrid cloud.
                    </p>
                </div>
            </div>

            <form
                className="deployment-form"
                onSubmit={handleSubmit}
            >
                <section className="panel form-section">
                    <h2>Application Configuration</h2>

                    <label>
                        Application Name

                        <input
                            value={configuration.name}
                            placeholder="my-web-app"
                            pattern="[a-z][a-z0-9-]{0,61}[a-z0-9]|[a-z]"
                            maxLength={63}
                            title="Use lowercase letters, numbers and hyphens. Start with a letter."
                            onChange={e =>
                                update("name", e.target.value)
                            }
                            required
                        />
                    </label>

                    <label>
                        GitHub Repository URL

                        <input
                            type="url"
                            placeholder="https://github.com/user/repo"
                            value={configuration.repository}
                            onChange={e =>
                                update("repository", e.target.value)
                            }
                            required
                        />
                    </label>

                    <div className="two-column-grid">
                        <label>
                            Branch

                            <input
                                value={configuration.branch}
                                onChange={e =>
                                    update("branch", e.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Container Port

                            <input
                                type="number"
                                min="1"
                                max="65535"
                                value={configuration.port}
                                onChange={e =>
                                    update("port", e.target.value)
                                }
                                required
                            />
                        </label>
                    </div>
                </section>

                <section className="panel form-section">
                    <h2>Deployment Environment</h2>

                    <div className="two-column-grid">
                        <button
                            type="button"
                            className={`option-card ${configuration.environment === "private"
                                    ? "selected" : ""
                                }`}
                            onClick={() =>
                                update("environment", "private")
                            }
                        >
                            <Monitor size={30} />
                            <h3>Private Cloud</h3>
                            <p>Local infrastructure</p>
                        </button>

                        <button
                            type="button"
                            className={`option-card ${configuration.environment === "public"
                                    ? "selected" : ""
                                }`}
                            onClick={() =>
                                update("environment", "public")
                            }
                        >
                            <Cloud size={30} />
                            <h3>Public Cloud</h3>
                            <p>AWS EC2</p>
                        </button>
                    </div>

                    {configuration.environment === "private" ? (
                        <label>
                            Virtualization Backend

                            <select
                                value={configuration.hypervisor}
                                onChange={e =>
                                    update("hypervisor", e.target.value)
                                }
                            >
                                <option value="wsl2">
                                    WSL 2
                                </option>

                                <option value="hyperv">
                                    Hyper-V (planned)
                                </option>

                                <option value="virtualbox">
                                    VirtualBox (planned)
                                </option>
                            </select>
                        </label>
                    ) : (
                        <div className="notice">
                            Cloud Provider: Amazon Web Services
                            <br />
                            Compute Service: EC2
                        </div>
                    )}
                </section>

                <section className="panel form-section">
                    <h2>CI/CD Pipeline</h2>

                    <label>
                        Pipeline Configuration

                        <select
                            value={configuration.pipeline}
                            onChange={e =>
                                update("pipeline", e.target.value)
                            }
                        >
                            <option value="test-build-deploy">
                                Jenkins — Build, Test & Deploy
                            </option>

                            <option value="build-deploy">
                                Jenkins — Build & Deploy
                            </option>
                        </select>
                    </label>

                    <div className="pipeline-flow">
                        {stages.map((stage, index) => (
                            <div
                                className="pipeline-item"
                                key={stage}
                            >
                                {index > 0 && <ArrowRight size={18} />}

                                <span className="pipeline-stage">
                                    {stage}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="notice">
                    This configuration will be saved locally as
                    a draft. Deployment engines have not been
                    connected yet.
                </div>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                <button className="primary-button" type="submit">
                    <Save size={18} />
                    Save Deployment Draft
                </button>
            </form>
        </div>
    );
}