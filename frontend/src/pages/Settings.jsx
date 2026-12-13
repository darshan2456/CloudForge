export default function Settings() {
    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>Settings</h1>
                    <p>CloudForge workspace configuration.</p>
                </div>
            </div>

            <section className="panel">
                <h2>General Information</h2>

                <div className="details-grid">
                    <div>
                        <span>Application</span>
                        <strong>CloudForge</strong>
                    </div>

                    <div>
                        <span>Version</span>
                        <strong>0.1.0</strong>
                    </div>

                    <div>
                        <span>Workspace</span>
                        <strong>Local Workspace</strong>
                    </div>

                    <div>
                        <span>CI/CD Engine</span>
                        <strong>Jenkins</strong>
                    </div>

                    <div>
                        <span>Container Engine</span>
                        <strong>Docker</strong>
                    </div>

                    <div>
                        <span>Orchestration</span>
                        <strong>Kubernetes</strong>
                    </div>
                </div>
            </section>
        </div>
    );
}