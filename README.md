<p align="center">
   <img src="docs/openarchflow.png" alt="OpenArchFlow Logo" width="220"/>
</p>


<p align="center">
  <img src="docs/openarchflow.gif" alt="OpenArchFlow Screenshot" width="800"/>
</p>

<p align="center">
  <strong>AI-Powered AWS Architecture Diagram Generator</strong>
  <br>
  Transform natural language into professional cloud architecture diagrams
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-contributing">Contributing</a> •
  <a href="#-license">License</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.13.0-blue?style=flat-square" alt="Version 0.13.0" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="MIT License" />
  <img src="https://img.shields.io/badge/Next.js-16+-black?style=flat-square&logo=next.js" alt="Next.js 16+" />
  <img src="https://img.shields.io/badge/AI-OpenAI%20%7C%20Ollama%20%7C%20Gemini%20%7C%20AWS%20Bedrock%20%7C%20WebLLM-orange?style=flat-square" alt="AI Providers" />
</p>

---

## 🌟 Overview

OpenArchFlow is an **open-source Progressive Web App** designed for cloud architects, DevOps engineers, and developers. Go from natural language description to a running local AWS environment in seconds — generate interactive architecture diagrams with AI, export production-ready Terraform, and **deploy directly to a local AWS emulator** for immediate hands-on testing, all without an AWS account.

### Why OpenArchFlow?

- ✨ **Zero Setup**: No account required. Start designing immediately.
- 🔒 **Privacy First**: Runs entirely in your browser. Your data never leaves your device.
- 🎨 **AI-Powered**: Describe your architecture in plain English, get professional diagrams instantly.
- 💰 **Cost Estimation**: Integrated AWS Pricing API to calculate real-world architecture costs.
- 🔧 **Fully Editable**: AI generates the initial design, you refine it with drag-and-drop.
- 📚 **AWS Standards**: Uses AWS Documentation MCP for up-to-date service recommendations.
- 🌐 **Offline Capable**: Local AI option (WebLLM) works without internet connection.
- 🚀 **Local Deploy**: Deploy your diagram to a local AWS emulator (MiniStack) with one click — no cloud account needed.
- ☁️ **Cloud Backup**: Sign in with Google to sync all your diagrams to Google Drive automatically.

---

## ✨ Features

### 🤝 Real-time P2P Collaboration (NEW)

- **Peer-to-Peer Architecture**: Design together in real-time with direct browser-to-browser synchronization.
- **End-to-End Encryption (E2EE)**: All data is encrypted with a key stored in the URL fragment (`#hash`), which is never sent to the signaling server (Zero-Knowledge).
- **No Central Storage**: Your diagrams are never stored on any central server. Synchronization happens directly between peers via WebRTC.
- **Live Presence**: See how many peers are connected to your session directly in the toolbar.

### ☁️ Google Account & Drive Sync (NEW)

- **One-click sign-in** — A single Google OAuth popup grants both identity and Drive access. Your profile photo appears in the toolbar as a status button.
- **Auto-sync** — Every diagram change is automatically backed up to your personal Google Drive (debounced 3 s). Only files created by this app are ever accessed (`drive.file` scope).
- **Conflict resolution** — If the cloud copy is newer on app load, you can choose "Use Cloud" or "Keep Local" — no silent overwrites.
- **Unified status** — The account button shows a Drive-status dot (green / syncing / error) and a popover with last-sync time, Sync Now, and Sign out actions.

### ☁️ Import from AWS (NEW)

Scan a live AWS account and turn its running resources into a diagram in seconds.

- **24 supported services** — EC2, VPC, ECS, EKS, RDS, ElastiCache, ALB/NLB, Lambda, S3, DynamoDB, SQS, SNS, API Gateway, CloudFront, Route 53, Cognito, Step Functions, IAM, Kinesis, EventBridge, KMS, Secrets Manager, and more.
- **Automatic connections** — edges are inferred from ARN references across services (ELB→EC2 target groups, ECS→ALB, CloudFront→S3/ALB origins, Step Functions→Lambda).
- **Flexible authentication** — enter AWS Access Keys directly, or use the integrated SSO login button that auto-fills credentials after authentication. Alternatively, reuse credentials already configured for Bedrock.
- **Selective import** — choose which services and resources to include before importing. Resources are pre-selected and expandable per service.
- **Partial-failure tolerance** — permission errors on individual services show a "No access" badge without blocking the rest of the scan.

### 🤖 Multi-Provider AI Engine

- **OpenAI (BYOK)**: Use your own API key from the browser. OpenArchFlow sends OpenAI requests directly to `api.openai.com`; the key is kept in memory unless you enable **Lembrar neste dispositivo**, which stores it in this browser's local storage. Browser storage is not a secure vault. Use a dedicated key with minimum required permissions and configure OpenAI spending limits. The model selector includes the ten newest pricing-page entries plus an optional custom model; access to specialized models can vary by project.
- **Ollama** sends diagram generation, chat, specifications, and Terraform requests directly from your browser to your Ollama instance. The instance URL and selected model are saved in this browser.
- **Cloud AI (Gemini)**: Choose between **Gemini 2.0 Flash** (fastest), **Gemini 2.5 Flash** (balanced, default), or **Gemini 2.5 Pro** (most capable) — selectable directly from the AI Provider dialog.
- **AWS Bedrock**: Two authentication methods — **SSO / IAM Identity Center** (Device Authorization Flow, no manual credential entry) or **Direct Access Keys** (IAM user keys or STS temporary credentials). Supports all Bedrock model families (Claude, Llama, Mistral, Titan, Cohere) with dynamic model discovery per account. Credentials are silently refreshed before expiry using the stored SSO token.
- **Local AI (WebLLM)**: Privacy-focused, runs Phi-3 entirely in your browser via WebGPU.
- **Incremental Generation**: AI can intelligently modify and append to existing architecture diagrams instead of starting from scratch.
- **Diagram Chat**: Discuss your architecture with an AI Assistant directly from the toolbar for explanations, pricing estimates, and security reviews.

#### OpenAI key safety

OpenAI is an explicit Bring Your Own Key (BYOK) option. The browser sends the key and AI request directly to OpenAI's API; OpenArchFlow does not configure an OpenAI key through environment variables or a server proxy. Key validation uses `GET /v1/models` and does not generate tokens. Responses requests set `store: false`.

By default the key exists only in memory for the current session. Enabling **Lembrar neste dispositivo** saves it locally in the browser using the app's local settings storage. That storage is accessible to browser code on this device and is not equivalent to a secure vault. Disconnecting clears the session key and returns the app to Offline; a remembered key stays saved until you delete it. Create a dedicated project key with only the permissions needed for model listing and Responses, and configure spending limits in the OpenAI platform.

#### Connect Ollama

1. Start your [Ollama instance](https://docs.ollama.com/faq) and install a chat model with `ollama pull <model>`.
2. Open **AI Provider → Ollama**. Leave `http://127.0.0.1:11434` for the default local instance, or enter your instance's base URL.
3. Click **Buscar modelos**, select an installed model, and click **Usar Ollama**.

For the [hosted app](https://app.openarchflow.cloud), add its origin to `OLLAMA_ORIGINS` and restart Ollama. For example, when starting Ollama from a terminal, run `OLLAMA_ORIGINS=https://app.openarchflow.cloud ollama serve`. Allow local network access if prompted by your browser. If your browser blocks access from the hosted app, run OpenArchFlow on localhost or use an HTTPS endpoint for Ollama. Choose a local model that supports structured output for diagrams and Terraform. [Ollama's browser setup](https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama), [structured outputs](https://docs.ollama.com/capabilities/structured-outputs)

### 💰 AWS Pricing & Cost Estimation

- **Real-time Pricing**: Fetches live data from the AWS Price List API for EC2, RDS, S3, Lambda, and more
- **Usage Configuration**: Customize regions, instance types, and usage quantities (storage GBs, requests) for precise estimates
- **Bill of Materials (BOM)**: View a consolidated cost breakdown for your entire architecture in a dedicated panel
- **Export to CSV**: Download your cost estimate for architectural proposals or budgeting

### 🚀 MiniStack Local Deploy (NEW)

Deploy your architecture diagram to a local AWS emulator ([MiniStack](https://ministack.dev)) running on `localhost:4566` — turning OpenArchFlow into a full **design → deploy → operate** platform with no cloud costs and no AWS account required.

#### Why a CORS proxy?

When you access the **hosted app** at [app.openarchflow.cloud](https://app.openarchflow.cloud) from your browser and connect to MiniStack running on your local machine (`localhost:4566`), the browser enforces CORS (Cross-Origin Resource Sharing) policy. Your browser at `https://app.openarchflow.cloud` cannot directly fetch from `http://localhost:4566` without CORS headers. MiniStack doesn't provide global CORS configuration, so we use a lightweight nginx reverse-proxy to add these headers transparently.

**You don't need the proxy if:**
- You run OpenArchFlow locally too (`localhost:3000`) — same origin, no CORS issue
- You're willing to disable CORS in your browser (insecure, not recommended)

**Getting started:**

**Option 1: OpenArchFlow running locally** (`localhost:3000`) — Basic MiniStack:
```bash
docker run -p 4566:4566 ministackorg/ministack
```
Then open `localhost:3000`, configure MiniStack endpoint as `http://localhost:4566`, and deploy.

**Option 2: OpenArchFlow running locally** (`localhost:3000`) — With Glue support and persistent S3:
```bash
docker run -d -p 4566:4566 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -e GLUE_DOCKER_IMAGE=ghcr.io/dmux/openarchflow/ministack_glue_libs_4.0.0_image_01:latest \
  -e S3_PERSIST=1 \
  ministackorg/ministack:full
```
Or use Docker Compose:
```bash
docker compose -f docker-compose.ministack-aws-glue-full.yml up -d
```
The compose file automatically pulls the required Glue image before starting MiniStack.

**Option 3: Using the hosted app** ([app.openarchflow.cloud](https://app.openarchflow.cloud)) with local MiniStack and CORS proxy:

*Basic setup (recommended for simple testing):*
```bash
docker compose -f docker-compose.ministack.yml up -d
```

*With Glue support (for AWS Glue testing):*
```bash
docker compose -f docker-compose.ministack-aws-glue-full.yml up -d
```

Both options start MiniStack **and** a local nginx sidecar that adds CORS headers, listening on `http://localhost:4567`. Then:
1. Open [app.openarchflow.cloud](https://app.openarchflow.cloud)
2. Click the **Rocket** icon → **Configure MiniStack**
3. Set **Endpoint URL** to `http://localhost:4567` (note: port `4567`, not `4566`)
4. Click **Test Connection** → should see "Connected"
5. Click **Deploy All**

The nginx proxy (port 4567) forwards all requests to MiniStack (port 4566) and adds `Access-Control-Allow-Origin: *` headers, enabling browser access from any origin.

**Supported AWS services:**

| Service | What gets created | Interactive Console |
|---|---|---|
| **S3** | S3 bucket | List, upload, delete objects |
| **Lambda** | Function (stub handler) | Invoke, edit config, upload `.zip`, live logs |
| **DynamoDB** | Table (`id` hash key) | Scan items, put item |
| **SQS** | Queue | Send/receive/delete messages |
| **SNS** | Topic | Publish, subscribe |
| **EventBridge** | Event bus | View rules, put events |
| **Kinesis** | Stream (1 shard) | — |
| **API Gateway** | REST API + routes + stage | Add routes, test endpoints |
| **IAM** | Role | — |
| **KMS** | Key | — |
| **Secrets Manager** | Secret | — |
| **SSM Parameter Store** | Parameter | — |
| **CloudWatch Logs** | Read-only | Browse groups/streams, live polling |

**Key capabilities:**

- **One-click Deploy All** from the MiniStack panel — per-node status badges update in real time.
- **Per-node console** — click any deployed node to open its interactive console (S3 browser, Lambda invoker, SQS message reader, etc.).
- **Simulation hybrid mode** — when a node is deployed, simulation traffic is routed to the real MiniStack resource and uses wall-clock latency instead of synthetic values.
- **Traffic Source node** — generate configurable req/s traffic from the diagram canvas; live response icon shows last result.
- **Browser-direct** — all AWS SDK v3 calls go from your browser directly to `localhost:4566`. Works even when OpenArchFlow is hosted on Vercel (with the CORS proxy for remote access).
- **Teardown** — delete all deployed resources in one action.

#### Troubleshooting: CORS errors when using the hosted app

**Error:** `Access to fetch at 'http://localhost:4566/...' from origin 'https://app.openarchflow.cloud' has been blocked by CORS policy`

**Solution:** Use the CORS proxy. MiniStack doesn't provide global CORS configuration, so the bundled nginx reverse-proxy adds the required headers transparently:

```bash
# Start MiniStack with the CORS proxy sidecar
docker compose -f docker-compose.ministack.yml up -d

# In the app, configure MiniStack endpoint as: http://localhost:4567
# (note port 4567, not 4566)
```

The proxy (port 4567) forwards all requests to MiniStack (port 4566) and adds `Access-Control-Allow-Origin: *` headers. This only affects browser access; command-line tools (aws-cli, Terraform) can still talk directly to port 4566.

**Why is this needed?** When you access the hosted app (`app.openarchflow.cloud`) from your browser, the browser enforces CORS policy. Your browser can reach `localhost:4566` on your machine, but only if the response includes appropriate CORS headers. The proxy adds these headers, enabling secure cross-origin access.

#### Troubleshooting: AWS Glue image not loading

**Error:** `[glue] Glue: image ghcr.io/dmux/openarchflow/ministack_glue_libs_4.0.0_image_01:latest not available — stubbing job`

**Solution:** The docker-compose file automatically handles image pulling:

```bash
docker compose -f docker-compose.ministack-aws-glue-full.yml up -d
```

The compose configuration:
- Has a `glue-image-puller` service that pulls the Glue image before MiniStack starts
- Uses `pull_policy: always` to ensure the latest image is used
- MiniStack waits for image pull to complete before starting

If you still see the error, verify:
1. Docker daemon is running
2. You have internet access to ghcr.io (GitHub Container Registry)
3. Try manually: `docker pull ghcr.io/dmux/openarchflow/ministack_glue_libs_4.0.0_image_01:latest`

### 🏗️ Terraform IaC Generation (NEW)

- **HCL Code Generation**: Export your AWS architecture diagram directly as production-ready HashiCorp Terraform — `main.tf`, `variables.tf`, and `outputs.tf` generated from your nodes and edges.
- **60+ AWS Resource Mappings**: EC2, Lambda, RDS, DynamoDB, S3, VPC, ALB, API Gateway, CloudFront, EKS, ECS, SQS, SNS, ElastiCache, and more — with dependency inference from diagram edges (`depends_on`).
- **AI-Enhanced Generation**: Combines Gemini 2.5 Flash with the HashiCorp Terraform MCP server to produce schema-accurate HCL with IAM roles and security groups.
- **Monaco HCL Editor**: Full HCL syntax highlighting, bracket matching, and snippet completions. Switch between dark/light/auto themes from the editor toolbar.
- **Per-Node IaC Config**: Override resource type and name directly from the Properties Panel for any AWS node.
- **Cloud-Agnostic Architecture**: Pluggable `IaCGenerator` interface designed to support CDK, Pulumi, or CloudFormation in the future.

### 🎮 Diagram Simulation & Interactivity

- **Architecture Simulation**: Playback and simulate data flows and traffic patterns to visualize how your architecture behaves
- **Presentation Tools**: Built-in Laser Pointer mode for presenting architectures to your team

### 📐 Professional Diagram Capabilities

- **Auto-Layout**: One-click hierarchical organization using dagre algorithm
- **Massive Component Library**: Hundreds of official components for AWS, Azure, Cloud Native, Observability (Datadog, Sentry), Integrations (Stripe, Twilio), and Generic shapes
- **AWS Architecture Groups**: Pre-styled containers for VPC, Subnet, Availability Zone, Region, On-Premises, and Security Zone — matching draw.io-level solution design capability
- **Smart Connections**: Automatic edge routing and labels
- **Export Options**: Download diagrams as high-quality PNG images or JSON files
- **Multi-Diagram Support**: Create, manage, and backup multiple architecture diagrams
- **Import/Export**: detailed JSON export for individual diagrams or full backup of all work
- **Versioning**: Backward-compatible file format ensures your data is safe across updates

### 📝 AI-Generated Documentation

- **Technical Specifications**: Generate comprehensive Markdown documentation
- **Architecture Overviews**: Executive summaries and component descriptions
- **Best Practices**: Security, scalability, and cost optimization recommendations
- **Preview & Copy**: View rendered Markdown or copy raw content

### 🎯 User Experience

- **Local-First**: All data stored in browser's localStorage/IndexedDB
- **No Backend Required**: 100% client-side application
- **Responsive Design**: Works on desktop and tablet devices
- **Dark Mode Support**: Beautiful UI with glassmorphism effects

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v25+ (recommended)
- **pnpm** package manager

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/dmux/OpenArchFlow.git
   cd OpenArchFlow
   ```

2. **Install dependencies:**

   ```bash
   pnpm install
   ```

3. **Set up environment variables (optional for Cloud AI):**

   Create a `.env.local` file:

   ```bash
   cp .env.example .env.local
   ```

   Add your Gemini API key (only needed for Cloud AI):

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   UPSTASH_REDIS_REST_URL=your_upstash_url (optional, for rate limiting)
   UPSTASH_REDIS_REST_TOKEN=your_upstash_token (optional)
   ```

   > **Note**: You can use Local AI (WebLLM) without any API keys!

4. **Run the development server:**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to start creating diagrams!

### Build for Production

```bash
pnpm build
pnpm start
```

---

## 🛠️ Tech Stack

| Category              | Technologies                     |
| --------------------- | -------------------------------- |
| **Framework**         | Next.js 16+ (App Router)         |
| **Language**          | TypeScript                       |
| **Styling**           | Tailwind CSS + shadcn/ui         |
| **Diagramming**       | React Flow + dagre (Auto-layout) |
| **State Management**  | Zustand                          |
| **AI - Cloud**        | Google Gemini 2.0/2.5 Flash · 2.5 Pro |
| **AI - AWS**          | AWS Bedrock (Claude · Llama · Mistral · Titan · Cohere) via SSO |
| **AI - Local**        | WebLLM (Phi-3-mini via WebGPU)   |
| **P2P Collaboration** | Yjs + WebRTC                     |
| **Documentation**     | react-markdown + remark-gfm      |
| **Local Deploy**      | MiniStack + AWS SDK v3 (browser) |
| **IaC Editor**        | Monaco Editor + HCL              |
| **Export**            | html2canvas                      |
| **Icons**             | Lucide React                     |

---

## 📖 How to Use

### 1. Generate Diagram with AI

1. Choose between **Cloud AI** (Gemini) or **Local AI** (Phi-3)
2. Type your architecture description:
   ```
   Serverless API with Lambda, API Gateway, DynamoDB, and S3
   ```
3. Press Enter and watch your diagram appear!

### 2. Organize Layout

- Click **Actions** → **Auto Layout** to automatically arrange components
- Drag and drop nodes to customize positions
- Connect components by dragging edges

### 3. Generate Documentation

- Click **Actions** → **Generate Specification**
- View rendered Markdown or raw code
- Copy to clipboard for your wiki/documentation

### 4. Sign in with Google (optional)

1. Click the **cloud/account icon** in the toolbar
2. Complete the Google sign-in popup — grants identity and Drive access in one step
3. Your profile photo replaces the icon; diagrams auto-sync to Drive from this point on

### 5. Collaborate in Real-time

1. Click the **Users** icon in the toolbar
2. Click **Start Collaborating**
3. Share the generated link (E2EE) with your team
4. Watch updates happen instantly across all screens!

### 6. Deploy to Local AWS (MiniStack)

1. Start MiniStack (see **MiniStack Local Deploy** section above for setup options)
   - **Basic** (no Glue): `docker run -p 4566:4566 ministackorg/ministack`
   - **With Glue & persistent S3** (Docker Compose): `docker compose -f docker-compose.ministack-aws-glue-full.yml up -d`
   - **With CORS proxy** (for hosted app): `docker compose -f docker-compose.ministack.yml up -d`
   - **With Glue + CORS proxy** (hosted app + Glue): `docker compose -f docker-compose.ministack-aws-glue-full.yml up -d` then use `http://localhost:4567`
2. In the app, click the **🚀 Rocket** icon in the toolbar
3. In the MiniStack Connection dialog:
   - Set **Endpoint URL** to:
     - `http://localhost:4566` if running OpenArchFlow locally
     - `http://localhost:4567` if using the hosted app (with the CORS proxy)
   - Click **Test Connection** to verify
4. Click **Deploy All** — nodes deploy in sequence with live status badges
5. Click any deployed node → **Open Console** to interact with the resource
6. Run a simulation — deployed nodes receive real traffic from the simulation engine

#### 📝 AWS Glue / PySpark Emulation & Live Logs

To emulate AWS Glue ETL jobs, query them using Athena SQL, and inspect execution logs directly in the OpenArchFlow UI, configure MiniStack using the `:full` image along with our custom Spark logging container:

1. **Start MiniStack with Docker Socket & Custom Image**:
   ```bash
   docker run -d -p 4566:4566 \
     -v /var/run/docker.sock:/var/run/docker.sock \
     -e GLUE_DOCKER_IMAGE=ghcr.io/dmux/openarchflow/ministack_glue_libs_4.0.0_image_01:latest \
     -e S3_PERSIST=1 \
     ministackorg/ministack:full
   ```
   > [!NOTE]
   > The `:full` tag of MiniStack is **required** to use the **Athena Query** tab. The default image does not contain the native DuckDB engine required to query real S3 files and returns static mocked data.

   *(Alternatively, use the provided `.devcontainer/docker-compose.yml` to spin up MiniStack automatically with these settings).*

2. **Run PySpark Jobs**:
   * Open the **Glue Studio** panel on a deployed Glue Catalog node.
   * Start your job in the **Runs** tab.
   * Enable **● Live** to stream JVM and Spark logs directly to the dashboard interface!

### 7. Export Diagram

- Click **Actions** → **Export as PNG**
- Download professional diagrams for presentations

### 8. Manage Diagrams (Import/Export)

- **Export Single**: Click the download icon (⬇️) next to a diagram in the sidebar to save it as a JSON file.
- **Backup All**: Click **Backup All** in the sidebar footer to export all your diagrams at once.
- **Import**: Click **Import** to restore diagrams from a JSON file.
  - Automatically handles versioning
  - Merges with existing diagrams safely (renames duplicates)

---

## 🔖 Versioning

OpenArchFlow follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`):

| Segment   | When to bump                                                            | Example |
| --------- | ----------------------------------------------------------------------- | ------- |
| **MAJOR** | Breaking changes to file format or public API                           | `1.0.0` |
| **MINOR** | New features, new providers, new AI capabilities (backwards-compatible) | `0.3.0` |
| **PATCH** | Bug fixes, dependency updates, UI tweaks                                | `0.2.1` |

All notable changes are documented in **[CHANGELOG.md](CHANGELOG.md)**, following the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

### How to Release a New Version

1. **Update `package.json`** — bump the `"version"` field
2. **Update `CHANGELOG.md`** — move items from `[Unreleased]` to a new dated section
3. **Commit** the release:
   ```bash
   git add package.json CHANGELOG.md
   git commit -m "chore: release vX.Y.Z"
   ```
4. **Tag** the release:
   ```bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push && git push --tags
   ```

> The version is automatically injected into the UI at build time via `NEXT_PUBLIC_APP_VERSION` — no manual UI updates needed.

---

## 🤝 Contributing

We welcome contributions from the community! OpenArchFlow is built **by architects and engineers for architects and engineers**.

### How to Contribute

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines

- Write clear, descriptive commit messages following [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `docs:`)
- Follow the existing code style (TypeScript + ESLint)
- Test your changes thoroughly
- Update `CHANGELOG.md` under `[Unreleased]` for any user-visible changes
- Bump the version in `package.json` when submitting a release PR

### Ideas for Contributions

- 🆕 Add more AWS services (AppSync, WAF, etc.)
- 🌍 Add internationalization (i18n)
- 📱 Mobile device support
- 🧪 Add unit and integration tests
- 📚 Improve AI prompts for better diagrams
- 🔗 Add Azure and GCP resource discovery

---

## 🔐 Privacy & Security

**Your privacy is our priority:**

- ✅ **No data collection**: We don't collect any personal data, diagrams, or API keys
- ✅ **Local storage only**: All your work stays on your device
- ✅ **Minimal tracking**: The hosted app uses anonymous page-view analytics (Vercel Web Analytics); diagrams, API keys and file contents are never sent. Self-hosted builds can remove `@vercel/analytics` from `src/app/layout.tsx`
- ✅ **Open source**: The entire codebase is available for inspection
- ✅ **Optional cloud AI**: Use Local AI for complete offline privacy

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Rafael Sales**  
📧 rafael.sales@gmail.com  
🌐 [rfsales.dev](https://rfsales.dev)  
🐙 [GitHub](https://github.com/dmux/OpenArchFlow)

---

## ⭐ Show Your Support

If you find OpenArchFlow useful, please consider:

- ⭐ Starring the repository
- 🐛 Reporting bugs or suggesting features via [Issues](https://github.com/dmux/OpenArchFlow/issues)
- 🤝 Contributing to the project
- 📢 Sharing with your network

---

## 🙏 Acknowledgments

Built with ❤️ by the developer and architect community, for the community.

Special thanks to:

- AWS for comprehensive documentation and service icons
- Google Gemini for powerful AI capabilities
- WebLLM team for enabling local AI inference
- The open-source community for amazing tools and libraries

---

<p align="center">
  Made with ☕ and 💻 for Cloud Architects
</p>
