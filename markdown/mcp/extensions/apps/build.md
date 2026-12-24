<!-- 원문: https://modelcontextprotocol.io/extensions/apps/build | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 앱 만들기

MCP Apps로 인터랙티브 UI 애플리케이션을 만드는 시작 가이드

## 사전 준비 사항

[Node.js](https://nodejs.org/en/download) 20 이상이 필요합니다. MCP Apps는 [MCP 도구](../../specification/2026-07-28/server/tools.md)와 [리소스](../../specification/2026-07-28/server/resources.md)라는 두 프리미티브를 결합하므로 이 둘에 익숙한 것이 좋습니다. [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) 사용 경험이 있으면 서버 측 패턴을 더 잘 이해할 수 있습니다.

## 시작하기

MCP 앱을 만드는 가장 빠른 방법은 AI 코딩 에이전트를 MCP Apps 스킬과 함께 사용하는 것입니다. 프로젝트를 수동으로 설정하려면 [수동 설정](#manual-setup)으로 건너뛰세요.

### AI 코딩 에이전트 사용하기

스킬을 지원하는 AI 코딩 에이전트는 완전한 MCP 앱 프로젝트의 뼈대를 만들어 줄 수 있습니다. 스킬은 에이전트가 관련 있을 때 로드하는 지침과 리소스의 폴더입니다. MCP Apps 만들기 같은 전문적인 작업을 수행하는 방법을 AI에 가르칩니다.

`create-mcp-app` 스킬에는 에이전트가 프로젝트를 생성할 때 사용하는 아키텍처 안내, 모범 사례, 동작하는 예시가 들어 있습니다.

#### 1. 스킬 설치하기

Claude Code를 사용한다면 다음과 같이 스킬을 직접 설치할 수 있습니다.

```
/plugin marketplace add modelcontextprotocol/ext-apps
/plugin install mcp-apps@modelcontextprotocol-ext-apps
```

[Vercel Skills CLI](https://skills.sh/)를 사용해 여러 AI 코딩 에이전트에 스킬을 설치할 수도 있습니다.

```bash
npx skills add modelcontextprotocol/ext-apps
```

또는 ext-apps 저장소를 복제해 스킬을 수동으로 설치할 수 있습니다.

```bash
git clone https://github.com/modelcontextprotocol/ext-apps.git
```

그런 다음 에이전트에 맞는 위치로 스킬을 복사합니다.

| 에이전트 | 스킬 디렉터리(macOS/Linux) | 스킬 디렉터리(Windows) |
| --- | --- | --- |
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code/skills) | `~/.claude/skills/` | `%USERPROFILE%\.claude\skills\` |
| [VS Code](https://code.visualstudio.com/docs/copilot/customization/agent-skills)와 [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | `~/.copilot/skills/` | `%USERPROFILE%\.copilot\skills\` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `~/.gemini/skills/` | `%USERPROFILE%\.gemini\skills\` |
| [Cline](https://cline.bot/blog/cline-3-48-0-skills-and-websearch-make-cline-smarter) | `~/.cline/skills/` | `%USERPROFILE%\.cline\skills\` |
| [Goose](https://goose-docs.ai/docs/guides/context-engineering/using-skills/) | `~/.config/goose/skills/` | `%USERPROFILE%\.config\goose\skills\` |
| [Codex](https://developers.openai.com/codex/skills/) | `~/.codex/skills/` | `%USERPROFILE%\.codex\skills\` |
| [Cursor](https://cursor.com/docs/context/skills) | `~/.cursor/skills/` | `%USERPROFILE%\.cursor\skills\` |

!!! note "Note"

    이 목록이 전부는 아닙니다. 다른 에이전트는 다른 위치에서 스킬을 지원할 수 있으니 해당 에이전트의 문서를 확인하세요.

예를 들어 Claude Code에서는 스킬을 전역으로(모든 프로젝트에서 사용할 수 있도록) 설치할 수 있습니다.

=== "macOS/Linux"

    ```bash
    cp -r ext-apps/plugins/mcp-apps/skills/create-mcp-app ~/.claude/skills/create-mcp-app
    ```

=== "Windows"

    ```powershell
    Copy-Item -Recurse ext-apps\plugins\mcp-apps\skills\create-mcp-app $env:USERPROFILE\.claude\skills\create-mcp-app
    ```

또는 프로젝트 디렉터리의 `.claude/skills/`에 복사해 단일 프로젝트에만 설치할 수 있습니다.

=== "macOS/Linux"

    ```bash
    mkdir -p .claude/skills && cp -r ext-apps/plugins/mcp-apps/skills/create-mcp-app .claude/skills/create-mcp-app
    ```

=== "Windows"

    ```powershell
    New-Item -ItemType Directory -Force -Path .claude\skills | Out-Null; Copy-Item -Recurse ext-apps\plugins\mcp-apps\skills\create-mcp-app .claude\skills\create-mcp-app
    ```

스킬이 설치되었는지 확인하려면 에이전트에 "어떤 스킬을 사용할 수 있어?"라고 물어보세요. 사용할 수 있는 스킬 중 하나로 `create-mcp-app`이 표시되어야 합니다.

#### 2. 앱 만들기

AI 코딩 에이전트에 앱을 만들어 달라고 요청합니다.

```
Create an MCP App that displays a color picker
```

에이전트는 `create-mcp-app` 스킬이 관련 있음을 인식하고, 스킬의 지침을 로드한 다음, 서버, UI, 구성 파일을 갖춘 완전한 프로젝트의 뼈대를 만듭니다.

![Claude Code로 새 MCP 앱 만들기](../../../../mcp/images/quickstart-apps/create-mcp-app-skill.gif.webp)

#### 3. 앱 실행하기

=== "macOS/Linux"

    ```bash
    npm install && npm run build && npm run serve
    ```

=== "Windows"

    ```powershell
    npm install; npm run build; npm run serve
    ```

!!! tip "Tip"

    위 명령을 실행하기 전에 먼저 **앱 폴더** 안에 있는지 확인해야 할 수 있습니다.

#### 4. 앱 테스트하기

아래 [앱 테스트하기](#testing-your-app)의 안내를 따릅니다. 색상 선택기 예시라면 새 채팅을 시작하고 Claude에 색상 선택기를 제공해 달라고 요청하세요.

![Claude에서 색상 선택기 테스트하기](../../../../mcp/images/quickstart-apps/test-color-picker.gif.webp)

### 수동 설정

AI 코딩 에이전트를 사용하지 않거나 설정 과정을 이해하고 싶다면 다음 단계를 따릅니다.

#### 1. 프로젝트 구조 만들기

일반적인 MCP 앱 프로젝트는 서버 코드와 UI 코드를 분리합니다.

- `my-mcp-app/`
    - `package.json`
    - `tsconfig.json`
    - `vite.config.ts`
    - `server.ts`
    - `mcp-app.html`
    - `src/`
        - `mcp-app.ts`

서버는 도구를 등록하고 UI 리소스를 제공합니다. UI 리소스는 최종적으로 기본 거부 CSP 구성이 적용된 안전한 iframe에서 렌더링됩니다. 앱에 CSS와 JS 애셋이 있다면 [CSP를 구성](https://apps.extensions.modelcontextprotocol.io/api/documents/Patterns.html#configuring-csp-and-cors)해야 합니다. 또는 `vite-plugin-singlefile` 같은 도구로 애셋을 HTML에 번들링할 수 있으며, 이 튜토리얼에서는 이 방법을 사용합니다.

#### 2. 의존성 설치하기

```bash
npm install @modelcontextprotocol/ext-apps @modelcontextprotocol/sdk
npm install -D typescript vite vite-plugin-singlefile express cors @types/express @types/cors tsx
```

`ext-apps` 패키지는 서버 측(도구와 리소스 등록)과 클라이언트 측(UI와 호스트 간 통신을 위한 `App` 클래스) 모두를 위한 헬퍼를 제공합니다. 여기서는 편의를 위해 `vite-plugin-singlefile` 플러그인과 함께 Vite를 사용해 UI와 애셋을 단일 HTML 파일로 번들링하지만, 이는 선택 사항입니다. 어떤 번들러든 사용할 수 있고, [CSP를 구성](https://apps.extensions.modelcontextprotocol.io/api/documents/Patterns.html#configuring-csp-and-cors)하면 번들링하지 않은 파일을 제공할 수도 있습니다.

#### 3. 프로젝트 구성하기

=== "package.json"

    `"type": "module"` 설정은 ES 모듈 문법을 활성화합니다. `build` 스크립트는 `INPUT` 환경 변수로 Vite에 번들링할 HTML 파일을 알려 줍니다. `serve` 스크립트는 TypeScript를 실행하기 위해 `tsx`를 사용해 서버를 실행합니다.

    ```json
    {
      "type": "module",
      "scripts": {
        "build": "INPUT=mcp-app.html vite build",
        "serve": "npx tsx server.ts"
      }
    }
    ```

=== "tsconfig.json"

    TypeScript 구성은 최신 JavaScript(`ES2022`)를 대상으로 하며, Vite와 잘 맞는 번들러 해석 방식의 ESNext 모듈을 사용합니다. `include` 배열은 루트의 서버 코드와 `src/`의 UI 코드를 모두 포함합니다.

    ```json
    {
      "compilerOptions": {
        "target": "ES2022",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "strict": true,
        "esModuleInterop": true,
        "skipLibCheck": true,
        "outDir": "dist"
      },
      "include": ["*.ts", "src/**/*.ts"]
    }
    ```

=== "vite.config.ts"

    ```typescript
    import { defineConfig } from "vite";
    import { viteSingleFile } from "vite-plugin-singlefile";

    export default defineConfig({
      plugins: [viteSingleFile()],
      build: {
        outDir: "dist",
        rollupOptions: {
          input: process.env.INPUT,
        },
      },
    });
    ```

#### 4. 프로젝트 빌드하기

프로젝트 구조와 구성이 준비되었으면 아래 [MCP 앱 구현하기](#building-an-mcp-app)로 넘어가 서버와 UI를 구현합니다.

## MCP 앱 구현하기

현재 서버 시간을 표시하는 간단한 앱을 만들어 보겠습니다. 이 예시는 UI 메타데이터와 함께 도구를 등록하고, 번들링한 HTML을 리소스로 제공하고, 서버와 통신하는 UI를 만드는 전체 패턴을 보여 줍니다.

### 서버 구현

서버는 두 가지 일을 해야 합니다. `_meta.ui.resourceUri` 필드가 포함된 도구를 등록하고, 번들링한 HTML을 제공하는 리소스 핸들러를 등록합니다. 완전한 서버 파일은 다음과 같습니다.

```typescript
// server.ts
console.log("Starting MCP App server...");

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import cors from "cors";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";

const server = new McpServer({
  name: "My MCP App Server",
  version: "1.0.0",
});

// The ui:// scheme tells hosts this is an MCP App resource.
// The path structure is arbitrary; organize it however makes sense for your app.
const resourceUri = "ui://get-time/mcp-app.html";

// Register the tool that returns the current time
registerAppTool(
  server,
  "get-time",
  {
    title: "Get Time",
    description: "Returns the current server time.",
    inputSchema: {},
    _meta: { ui: { resourceUri } },
  },
  async () => {
    const time = new Date().toISOString();
    return {
      content: [{ type: "text", text: time }],
    };
  },
);

// Register the resource that serves the bundled HTML
registerAppResource(
  server,
  resourceUri,
  resourceUri,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const html = await fs.readFile(
      path.join(import.meta.dirname, "dist", "mcp-app.html"),
      "utf-8",
    );
    return {
      contents: [
        { uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html },
      ],
    };
  },
);

// Expose the MCP server over HTTP
const expressApp = express();
expressApp.use(cors());
expressApp.use(express.json());

expressApp.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => transport.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

expressApp.listen(3001, (err) => {
  if (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
  console.log("Server listening on http://localhost:3001/mcp");
});
```

핵심 부분을 살펴보겠습니다.

- **`resourceUri`**: `ui://` 스킴은 이것이 MCP 앱 리소스임을 호스트에 알립니다. 경로 구조는 임의로 정할 수 있습니다.
- **`registerAppTool`**: `_meta.ui.resourceUri` 필드가 있는 도구를 등록합니다. 호스트가 이 도구를 호출하면 UI를 가져와 렌더링하고, 도구 결과가 도착하면 UI에 전달합니다.
- **`registerAppResource`**: 호스트가 UI 리소스를 요청하면 번들링한 HTML을 제공합니다.
- **Express 서버**: 포트 3001에서 HTTP로 MCP 서버를 노출합니다.

### UI 구현

UI는 HTML 페이지와, `App` 클래스를 사용해 호스트와 통신하는 TypeScript 모듈로 구성됩니다. HTML은 다음과 같습니다.

```html
<!-- mcp-app.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Get Time App</title>
  </head>
  <body>
    <p>
      <strong>Server Time:</strong>
      <code id="server-time">Loading...</code>
    </p>
    <button id="get-time-btn">Get Server Time</button>
    <script type="module" src="/src/mcp-app.ts"></script>
  </body>
</html>
```

TypeScript 모듈은 다음과 같습니다.

```typescript
// src/mcp-app.ts
import { App } from "@modelcontextprotocol/ext-apps";

const serverTimeEl = document.getElementById("server-time")!;
const getTimeBtn = document.getElementById("get-time-btn")!;

const app = new App({ name: "Get Time App", version: "1.0.0" });

// Establish communication with the host
app.connect();

// Handle the initial tool result pushed by the host
app.ontoolresult = (result) => {
  const time = result.content?.find((c) => c.type === "text")?.text;
  serverTimeEl.textContent = time ?? "[ERROR]";
};

// Proactively call tools when users interact with the UI
getTimeBtn.addEventListener("click", async () => {
  const result = await app.callServerTool({
    name: "get-time",
    arguments: {},
  });
  const time = result.content?.find((c) => c.type === "text")?.text;
  serverTimeEl.textContent = time ?? "[ERROR]";
});
```

핵심 부분은 다음과 같습니다.

- **`app.connect()`**: 호스트와의 통신을 설정합니다. 앱을 초기화할 때 한 번 호출합니다.
- **`app.ontoolresult`**: 호스트가 도구 결과를 앱에 푸시할 때(예: 도구가 처음 호출되어 UI가 렌더링될 때) 실행되는 콜백입니다.
- **`app.callServerTool()`**: 앱이 서버의 도구를 능동적으로 호출할 수 있게 합니다. 호출할 때마다 서버와의 왕복이 발생하므로, 지연 시간을 매끄럽게 처리하도록 UI를 설계하세요.

`App` 클래스는 로깅, URL 열기, 앱의 구조화된 데이터로 모델의 컨텍스트를 업데이트하는 추가 메서드를 제공합니다. 전체 [API 문서](https://apps.extensions.modelcontextprotocol.io/api/)를 참고하세요.

## 앱 테스트하기

MCP 앱을 테스트하려면 UI를 빌드하고 로컬 서버를 시작합니다.

=== "macOS/Linux"

    ```bash
    npm run build && npm run serve
    ```

=== "Windows"

    ```powershell
    npm run build; npm run serve
    ```

기본 구성에서는 `http://localhost:3001/mcp`에서 서버를 사용할 수 있습니다. 하지만 앱이 렌더링되는 모습을 보려면 MCP Apps를 지원하는 MCP 호스트가 필요합니다. 몇 가지 방법이 있습니다.

### Claude로 테스트하기

[Claude](https://claude.ai)(웹)와 [Claude Desktop](https://claude.ai/download)은 MCP Apps를 지원합니다. 로컬에서 개발하려면 서버를 인터넷에 노출해야 합니다. MCP 서버를 로컬에서 실행하고 `cloudflared` 같은 도구로 트래픽을 터널링할 수 있습니다.

별도의 터미널에서 다음을 실행합니다.

```bash
npx cloudflared tunnel --url http://localhost:3001
```

생성된 URL(예: `https://random-name.trycloudflare.com`)을 복사해 Claude에 [사용자 지정 커넥터](https://support.anthropic.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)로 추가합니다. 프로필을 클릭하고 **Settings**, **Connectors**로 이동한 다음 마지막으로 **Add custom connector**를 선택합니다.

!!! note "Note"

    사용자 지정 커넥터는 Claude 유료 요금제(Pro, Max, Team)에서 사용할 수 있습니다.

![Claude에 사용자 지정 커넥터 추가하기](../../../../mcp/images/quickstart-apps/add-custom-connector.gif.webp)

### basic-host로 테스트하기

`ext-apps` 저장소에는 개발용 테스트 호스트가 있습니다. 저장소를 복제하고 의존성을 설치합니다.

=== "macOS/Linux"

    ```bash
    git clone https://github.com/modelcontextprotocol/ext-apps.git
    cd ext-apps/examples/basic-host
    npm install
    ```

=== "Windows"

    ```powershell
    git clone https://github.com/modelcontextprotocol/ext-apps.git
    cd ext-apps\examples\basic-host
    npm install
    ```

`ext-apps/examples/basic-host/`에서 `npm start`를 실행하면 basic-host 테스트 인터페이스가 시작됩니다. 특정 서버(예: 개발 중인 서버)에 연결하려면 `SERVERS` 환경 변수를 인라인으로 전달합니다.

=== "macOS/Linux"

    ```bash
    SERVERS='["http://localhost:3001/mcp"]' npm start
    ```

=== "Windows"

    ```powershell
    $env:SERVERS='["http://localhost:3001/mcp"]'; npm start
    ```

`http://localhost:8080`으로 이동합니다. 도구를 선택하고 호출할 수 있는 간단한 인터페이스가 표시됩니다. 도구를 호출하면 호스트가 UI 리소스를 가져와 샌드박스 iframe에 렌더링합니다. 그러면 앱과 상호 작용하면서 도구 호출이 올바르게 동작하는지 확인할 수 있습니다.

![basic-host에서 실행 중인 QR 코드 MCP 앱 예시](../../../../mcp/images/quickstart-apps/qr-code-server.gif.webp)

## 더 알아보기

- **[API 문서](https://apps.extensions.modelcontextprotocol.io/api/)**: 전체 SDK 레퍼런스와 API 세부 정보
- **[GitHub 저장소](https://github.com/modelcontextprotocol/ext-apps)**: 소스 코드, 예시, 이슈 트래커
- **[명세](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx)**: 구현자를 위한 기술 명세

## 피드백

MCP Apps는 활발히 개발되고 있습니다. 문제가 발생하거나 개선 아이디어가 있으면 [GitHub 저장소](https://github.com/modelcontextprotocol/ext-apps/issues)에 이슈를 등록하세요. 확장의 방향에 관한 더 폭넓은 논의는 [GitHub Discussions](https://github.com/modelcontextprotocol/ext-apps/discussions)의 대화에 참여하세요.
