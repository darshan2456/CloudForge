
function getConfig() {
    const {
        JENKINS_URL,
        JENKINS_USERNAME,
        JENKINS_API_TOKEN,
        JENKINS_JOB
    } = process.env;

    if (!JENKINS_URL || !JENKINS_USERNAME ||
        !JENKINS_API_TOKEN || !JENKINS_JOB) {
        throw new Error("Jenkins configuration is incomplete");
    }

    return {
        url: JENKINS_URL.replace(/\/+$/, ""),
        job: `/job/${encodeURIComponent(JENKINS_JOB)}`,
        auth: Buffer.from(
            `${JENKINS_USERNAME}:${JENKINS_API_TOKEN}`
        ).toString("base64")
    };
}


// Common function for all Jenkins API requests
async function request(path, options = {}, allowMissing = false) {
    const config = getConfig();

    const response = await fetch(`${config.url}${path}`, {
        ...options,

        headers: {
            ...options.headers,
            Authorization: `Basic ${config.auth}`
        },

        redirect: "manual",
        signal: AbortSignal.timeout(10000)
    });

    if (response.status === 404 && allowMissing) {
        return null;
    }

    if (!response.ok) {
        throw new Error(
            `Jenkins API returned HTTP ${response.status}`
        );
    }

    return response;
}


// Trigger a parameterized Jenkins pipeline
export async function triggerBuild(deployment) {
    const { job } = getConfig();

    const parameters = new URLSearchParams({
        REPOSITORY: deployment.repository,
        BRANCH: deployment.branch,
        APP_NAME: deployment.name,
        CONTAINER_PORT: String(deployment.port),
        BUILD_CONTEXT: deployment.buildContext,
        PIPELINE_TYPE: deployment.pipeline,
        DEPLOYMENT_TARGET: deployment.environment
    });

    const response = await request(
        `${job}/buildWithParameters`,
        {
            method: "POST",

            headers: {
                "Content-Type":
                    "application/x-www-form-urlencoded"
            },

            body: parameters
        }
    );

    const location = response.headers.get("location");

    const match = location?.match(/\/queue\/item\/(\d+)\/?$/);

    if (!match) {
        throw new Error("Jenkins did not return a queue ID");
    }

    return Number(match[1]);
}


// Retrieve information about a queued deployment
export async function getQueueItem(queueId) {
    const response = await request(
        `/queue/item/${queueId}/api/json`,
        {},
        true
    );

    return response ? response.json() : null;
}


// Find a build if its queue entry has expired
export async function findBuildByQueueId(queueId) {
    const { job } = getConfig();

    const tree = encodeURIComponent(
        "builds[number,queueId]{0,50}"
    );

    const response = await request(
        `${job}/api/json?tree=${tree}`
    );

    const data = await response.json();

    const build = data.builds.find(
        build => build.queueId === queueId
    );

    return build?.number ?? null;
}


// Retrieve the current build status
export async function getBuildStatus(buildNumber) {
    const { job } = getConfig();

    const response = await request(
        `${job}/${buildNumber}/api/json`
    );

    return response.json();
}


// Retrieve Jenkins console output
export async function getBuildLogs(buildNumber) {
    const { job } = getConfig();

    const response = await request(
        `${job}/${buildNumber}/consoleText`
    );

    return response.text();
}
