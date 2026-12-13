import { Workflow, ArrowRight } from "lucide-react";

export default function Pipelines() {
    const pipelines = [
        {
            name: "Standard Pipeline",
            stages: ["Clone", "Build", "Deploy"]
        },
        {
            name: "Test-enabled Pipeline",
            stages: ["Clone", "Test", "Build", "Deploy"]
        }
    ];

    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>CI/CD Pipelines</h1>
                    <p>Manage Jenkins pipeline configurations.</p>
                </div>
            </div>

            {pipelines.map(pipeline => (
                <section className="panel" key={pipeline.name}>
                    <div className="resource-row">
                        <Workflow size={28} />

                        <div className="resource-info">
                            <h3>{pipeline.name}</h3>
                            <p>Jenkins Pipeline</p>
                        </div>

                        <span className="tag">Planned</span>
                    </div>

                    <div className="pipeline-flow">
                        {pipeline.stages.map((stage, index) => (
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
            ))}
        </div>
    );
}