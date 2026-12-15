
import { useState } from "react";

import {
    useNavigate,
    useOutletContext
} from "react-router-dom";

import {
    Monitor,
    Cloud,
    ArrowRight,
    Rocket
} from "lucide-react";

const initialConfiguration = {
    name: "",
    repository: "",
    branch: "main",
    environment: "private",
    hypervisor: "wsl2",
    pipeline: "build-deploy",
    buildContext: ".",
    port: 80
};

export default function NewDeployment() {
    const { createDeployment } = useOutletContext();
    const navigate = useNavigate();

    const [configuration, setConfiguration] =
        useState(initialConfiguration);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function update(field, value) {
        setConfiguration(previous => ({
            ...previous,
            [field]: value
        }));
    }

    function selectEnvironment(environment) {
        setConfiguration(previous => ({
            ...previous,
            environment,
            hypervisor: environment === "public"
                ? "azure"
                : "wsl2"
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            await createDeployment({
                ...configuration,
                repository: configuration.repository.trim(),
                branch: configuration.branch.trim(),
                port: Number(configuration.port)
            });

            navigate("/deployments");

        } catch (error) {
            setError(
                error.response?.data?.error ||
                "Unable to trigger deployment."
            );

        } finally {
            setLoading(false);
        }
    }

    const stages =
        configuration.pipeline === "test-build-deploy"
            ? ["Clone", "Test", "Build", "Deploy", "Verify"]
            : ["Clone", "Build", "Deploy", "Verify"];

    return (
        <div className="page">

            <div className="page-heading">
                <div>
                    <h1>New Deployment</h1>
                    <p>Deploy an application to your cloud.</p>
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
                            pattern="[a-z](?:[a-z0-9]|-){0,49}"
                            maxLength={50}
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

                    <label>
                        Docker Build Context

                        <select
                            value={configuration.buildContext}
                            onChange={e =>
                                update("buildContext", e.target.value)
                            }
                        >
                            <option value=".">
                                Repository root
                            </option>

                            <option value="examples/demo-app">
                                CloudForge demo application
                            </option>
                        </select>
                    </label>

                    <p>
                        Use an existing Dockerfile or a
                        supported Node.js application.
                    </p>

                </section>

                <section className="panel form-section">
                    <h2>Deployment Environment</h2>

                    <div className="two-column-grid">

                        <button
                            type="button"
                            className={`option-card ${configuration.environment === "private"
                                    ? "selected"
                                    : ""
                                }`}
                            aria-pressed={
                                configuration.environment === "private"
                            }
                            onClick={() =>
                                selectEnvironment("private")
                            }
                        >
                            <Monitor size={30} />
                            <h3>Private Cloud</h3>
                            <p>Local Docker infrastructure</p>
                        </button>

                        <button
                            type="button"
                            className={`option-card ${configuration.environment === "public"
                                    ? "selected"
                                    : ""
                                }`}
                            aria-pressed={
                                configuration.environment === "public"
                            }
                            onClick={() =>
                                selectEnvironment("public")
                            }
                        >
                            <Cloud size={30} />
                            <h3>Public Cloud</h3>
                            <p>Microsoft Azure Ubuntu VM</p>
                        </button>

                    </div>

                    <label>
                        Infrastructure Target

                        <select
                            value={configuration.hypervisor}
                            disabled
                        >
                            {configuration.environment === "public" ? (
                                <option value="azure">
                                    Azure Ubuntu VM
                                </option>
                            ) : (
                                <option value="wsl2">
                                    WSL 2 / Docker Desktop
                                </option>
                            )}
                        </select>
                    </label>

                    {configuration.environment === "public" && (
                        <p>
                            Public access requires an Azure inbound
                            firewall rule for the allocated host port.
                        </p>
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
                            <option value="build-deploy">
                                Jenkins — Build & Deploy
                            </option>

                            <option value="test-build-deploy">
                                Jenkins — Test, Build & Deploy
                            </option>
                        </select>
                    </label>

                    <div className="pipeline-flow">
                        {stages.map((stage, index) => (
                            <div
                                className="pipeline-item"
                                key={stage}
                            >
                                {index > 0 && (
                                    <ArrowRight size={18} />
                                )}

                                <span className="pipeline-stage">
                                    {stage}
                                </span>
                            </div>
                        ))}
                    </div>

                    {configuration.pipeline ===
                        "test-build-deploy" && (
                            <p>
                                Requires a Dockerfile with a build
                                stage named test.
                            </p>
                        )}

                </section>

                <div className="notice">
                    Deploy a public GitHub repository containing
                    a supported application. Only deploy code
                    that you trust.
                </div>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    className="primary-button"
                    disabled={loading}
                >
                    <Rocket size={18} />

                    {loading
                        ? "Triggering Jenkins..."
                        : "Deploy Application"}
                </button>

            </form>
        </div>
    );
}
