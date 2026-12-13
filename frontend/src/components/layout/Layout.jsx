import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";
import useHealth from "../../hooks/useHealth";

const STORAGE_KEY = "cloudforge-deployment-draft";

function loadDraft() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
        return null;
    }
}

export default function Layout() {
    const { health, status } = useHealth();

    const [draft, setDraft] = useState(loadDraft);

    function saveDraft(configuration) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(configuration)
        );

        setDraft(configuration);
    }

    function deleteDraft() {
        localStorage.removeItem(STORAGE_KEY);
        setDraft(null);
    }

    return (
        <div className="app-layout">
            <Sidebar />

            <div className="main-area">
                <Header status={status} />

                <main className="page-content">
                    <Outlet context={{
                        health,
                        status,
                        draft,
                        saveDraft,
                        deleteDraft
                    }} />
                </main>
            </div>
        </div>
    );
}