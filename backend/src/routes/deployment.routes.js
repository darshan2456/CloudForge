
import { Router } from "express";
import { randomUUID } from "node:crypto";

import {
    triggerBuild,
    getQueueItem,
    findBuildByQueueId,
    getBuildStatus,
    getBuildLogs
} from "../services/jenkins.js";

const router = Router();

// In-memory deployment storage
const deployments = new Map();

const terminalStatuses = new Set([
    "success",
    "failed",
    "aborted"
]);


// Normalize GitHub repository URLs
function normalizeRepository(repository) {
    if (typeof repository !== "string") {
        return null;
    }

    const match = repository.trim().match(
        /^https:\/\/github\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+)\/?$/
    );

    if (!match) {
        return null;
    }

    const owner = match[1];
    const repo = match[2].replace(/\.git$/i, "");

    if (!repo || repo === "." || repo === "..") {
        return null;
    }

    return `https://github.com/${owner}/${repo}.git`;
}


// Validate the deployment configuration
function validateDeployment(body) {
    const {
        name,
        repository,
        branch = "main",
        port = 80,
        pipeline = "build-deploy",
        buildContext = ".",
        environment = "private",
        hypervisor = environment === "public" ? "azure" : "wsl2"
    } = body;

    if (typeof name !== "string" ||
        !/^[a-z][a-z0-9-]{0,49}$/.test(name)) {
        return "Invalid application name";
    }

    const normalized = normalizeRepository(repository);

    if (!normalized) {
        return "Invalid GitHub repository URL";
    }

    const allowedRepositories = (
        process.env.ALLOWED_REPOSITORIES || ""
    )
        .split(",")
        .map(normalizeRepository)
        .filter(Boolean)
        .map(url => url.toLowerCase());

    if (!allowedRepositories.includes(normalized.toLowerCase())) {
        return "Repository is not approved for deployment";
    }

    if (typeof branch !== "string" ||
        !/^[a-zA-Z0-9][a-zA-Z0-9_./-]{0,127}$/.test(branch)) {
        return "Invalid branch name";
    }

    if (
        !["number", "string"].includes(typeof port) ||
        !Number.isInteger(Number(port)) ||
        Number(port) < 1 ||
        Number(port) > 65535
    ) {
        return "Invalid container port";
    }

    if (!["build-deploy", "test-build-deploy"].includes(pipeline)) {
        return "Invalid pipeline type";
    }

    if (![".", "examples/demo-app"].includes(buildContext)) {
        return "Invalid build context";
    }

    if (!["private", "public"].includes(environment)) {
        return "Invalid deployment environment";
    }

    const expectedHypervisor =
        environment === "public" ? "azure" : "wsl2";

    if (hypervisor !== expectedHypervisor) {
        return "Selected infrastructure does not match deployment environment";
    }

    return null;
}


// Synchronize deployment status with Jenkins
async function refreshDeployment(deployment) {
    if (terminalStatuses.has(deployment.status)) {
        return deployment;
    }

    if (deployment.buildNumber === null) {
        const queueItem = await getQueueItem(deployment.queueId);

        if (queueItem?.cancelled) {
            deployment.status = "aborted";
            return deployment;
        }

        deployment.buildNumber =
            queueItem?.executable?.number ?? null;

        if (!queueItem) {
            deployment.buildNumber =
                await findBuildByQueueId(deployment.queueId);
        }

        if (deployment.buildNumber === null) {
            deployment.status = queueItem ? "queued" : "unknown";
            return deployment;
        }
    }

    const build = await getBuildStatus(deployment.buildNumber);

    if (build.building || !build.result) {
        deployment.status = "running";

    } else if (build.result === "SUCCESS") {
        const logs = await getBuildLogs(deployment.buildNumber);

        const isPublic = deployment.environment === "public";

        const azureHost =
            process.env.AZURE_HOST || "104.211.225.25";

        const ports = isPublic
            ? [...logs.matchAll(
                /^AZURE_DEPLOYMENT_URL=http:\/\/([0-9.]+):(\d+)\r?$/gm
            )]
            : [...logs.matchAll(
                /^127\.0\.0\.1:(\d+)\r?$/gm
            )];

        const match = ports.at(-1);

        const hostPort = Number(
            match?.[isPublic ? 2 : 1]
        );

        if (
            hostPort >= 1 &&
            hostPort <= 65535 &&
            (!isPublic || match[1] === azureHost)
        ) {
            deployment.url =
                `http://${isPublic ? azureHost : "localhost"}:${hostPort}`;

            deployment.status = "success";

        } else {
            deployment.status = "failed";

            deployment.error =
                "Jenkins succeeded but no valid deployment URL was returned";
        }

    } else if (build.result === "ABORTED") {
        deployment.status = "aborted";

    } else {
        deployment.status = "failed";
    }

    deployment.result = build.result;
    deployment.updatedAt = new Date().toISOString();

    return deployment;
}


// POST /api/deployments
router.post("/", async (req, res) => {
    const body = req.body || {};

    const error = validateDeployment(body);

    if (error) {
        return res.status(400).json({ error });
    }

    const deployment = {
        id: randomUUID(),

        name: body.name,
        repository: normalizeRepository(body.repository),
        branch: body.branch ?? "main",
        port: Number(body.port ?? 80),

        pipeline: body.pipeline ?? "build-deploy",
        buildContext: body.buildContext ?? ".",

        environment: body.environment ?? "private",

        hypervisor: body.hypervisor ??
            (body.environment === "public" ? "azure" : "wsl2"),

        queueId: null,
        buildNumber: null,

        status: "queued",
        result: null,
        url: null,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    try {
        deployment.queueId = await triggerBuild(deployment);

        deployments.set(deployment.id, deployment);

        return res.status(202).json(deployment);

    } catch (error) {
        console.error("Jenkins trigger error:", error.message);

        return res.status(502).json({
            error: "Unable to trigger Jenkins pipeline",
            details: error.message
        });
    }
});


// GET /api/deployments
router.get("/", (req, res) => {
    res.json(
        Array.from(deployments.values()).reverse()
    );
});


// GET /api/deployments/:id
router.get("/:id", async (req, res) => {
    const deployment = deployments.get(req.params.id);

    if (!deployment) {
        return res.status(404).json({
            error: "Deployment not found"
        });
    }

    try {
        await refreshDeployment(deployment);

        res.json(deployment);

    } catch (error) {
        res.status(502).json({
            error: "Unable to retrieve deployment status",
            details: error.message
        });
    }
});


// GET /api/deployments/:id/logs
router.get("/:id/logs", async (req, res) => {
    const deployment = deployments.get(req.params.id);

    if (!deployment) {
        return res.status(404).json({
            error: "Deployment not found"
        });
    }

    try {
        if (deployment.buildNumber === null) {
            await refreshDeployment(deployment);
        }

        if (deployment.buildNumber === null) {
            return res.json({
                logs: "Waiting for Jenkins to start the build..."
            });
        }

        const logs = await getBuildLogs(
            deployment.buildNumber
        );

        res.json({ logs });

    } catch (error) {
        res.status(502).json({
            error: "Unable to retrieve build logs",
            details: error.message
        });
    }
});

export default router;
