import { Link, useOutletContext } from "react-router-dom";

import {
    Rocket,
    Plus,
    Pencil,
    Trash2
} from "lucide-react";

export default function Deployments() {
    const { draft, deleteDraft } = useOutletContext();

    return (
        <div className="page">
            <div className="page-heading">
                <div>
                    <h1>Deployments</h1>
                    <p>Manage your application deployments.</p>
                </div>

                <Link
                    to="/deployments/new"
                    className="primary-button"
                >
                    <Plus size={18} />
                    New Deployment
                </Link>
            </div>

            {!draft ? (
                <section className="panel empty-state">
                    <Rocket size={48} />
                    <h3>No deployments configured</h3>
                    <p>Create your first deployment draft.</p>
                </section>
            ) : (
                <section className="panel">
                    <div className="page-heading">
                        <div>
                            <h2>{draft.name}</h2>
                            <p>{draft.repository}</p>
                        </div>

                        <span className="tag">Draft</span>
                    </div>

                    <div className="details-grid">
                        <div>
                            <span>Branch</span>
                            <strong>{draft.branch}</strong>
                        </div>

                        <div>
                            <span>Environment</span>
                            <strong>{draft.environment}</strong>
                        </div>

                        <div>
                            <span>Infrastructure</span>
                            <strong>
                                {draft.hypervisor || "AWS EC2"}
                            </strong>
                        </div>

                        <div>
                            <span>Pipeline</span>
                            <strong>{draft.pipeline}</strong>
                        </div>

                        <div>
                            <span>Container Port</span>
                            <strong>{draft.port}</strong>
                        </div>

                        <div>
                            <span>Created</span>
                            <strong>
                                {new Date(draft.createdAt)
                                    .toLocaleString()}
                            </strong>
                        </div>
                    </div>

                    <div className="button-group">
                        <Link
                            to="/deployments/new"
                            className="secondary-button"
                        >
                            <Pencil size={16} />
                            Edit
                        </Link>

                        <button
                            className="danger-button"
                            onClick={() => {
                                if (window.confirm("Delete this draft?")) {
                                    deleteDraft();
                                }
                            }}
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>
                    </div>
                </section>
            )}
        </div>
    );
}