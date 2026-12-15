
# CloudForge

CloudForge is a self-hosted hybrid cloud deployment platform that automates application building, containerization, and deployment directly from GitHub repositories.

Deploy applications to private or public cloud infrastructure through a unified web dashboard without manually configuring Dockerfiles or CI/CD pipelines for supported frameworks.

## Features

- Private and public cloud deployment
- Automatic framework detection
- Automatic Dockerfile generation
- User-selectable CI/CD pipelines
- Dynamic port allocation
- Real-time deployment status and build logs
- Direct access to deployed applications
- Support for public GitHub repositories

## Supported Frameworks

| Framework | Runtime |
|---|---|
| Node.js / Express | Node.js |
| Next.js | Node.js |
| React / Vite | Nginx |
| Static HTML/CSS/JS | Nginx |
| Flask | Gunicorn |
| FastAPI | Uvicorn |
| Custom Dockerfile | User-defined |

Flask, FastAPI, and static website templates are currently awaiting deployment validation.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| CI/CD | Jenkins |
| Containerization | Docker |
| Private Cloud | WSL 2, Docker Desktop |
| Public Cloud | Microsoft Azure, Ubuntu |
| Web Server | Nginx |

## Architecture

```mermaid
flowchart TD
    A[CloudForge Dashboard] --> B[Express API]
    B --> C[Jenkins CI/CD]
    C --> D[Framework Detection]
    D --> E[Docker Image Build]
    E --> F[Private Cloud]
    E --> G[Public Cloud]
    F --> H[Local Docker Engine]
    G --> I[Azure Docker Engine]
```

## Project Structure

```text
hybrid_deployment_service/
├── backend/
├── frontend/
├── examples/
│   └── demo-app/
│       ├── Dockerfile
│       └── index.html
├── infrastructure/
│   └── jenkins/
│       └── Dockerfile
├── pipelines/
│   └── Jenkinsfile
├── .gitignore
├── compose.yaml
└── README.md
```

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Git
- Configured Jenkins controller and build agent
- Azure Ubuntu VM for public deployments

### Build Instructions

```bash
git clone https://github.com/darshan2456/hybrid_deployment_service.git
cd hybrid_deployment_service

docker start jenkins docker-agent
docker compose up --build -d
```

Ensure the required backend environment variables and Jenkins credentials are configured before starting.

Access the dashboard at **http://localhost:8081**

## How to use (deploy an application)

1. Open the CloudForge dashboard.
2. Select **New Deployment**.
3. Enter the GitHub repository URL and application configuration.
4. Choose Private Cloud or Public Cloud.
5. Select a CI/CD pipeline.
6. Click **Deploy Application**.
7. Monitor the build logs and open the deployed application.

## Current Limitations

- Deployment history is stored in memory.
- Public cloud firewall rules are managed through Azure Portal.
- Additional hypervisor support is under development.
- Intended for trusted repositories in a self-hosted environment.

## Author

Developed by [Darshan Parekh](https://github.com/darshan2456) as a Cloud Computing academic project.
