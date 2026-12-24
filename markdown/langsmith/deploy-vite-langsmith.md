<!-- 원문: https://docs.langchain.com/langsmith/deploy-vite-langsmith | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith와 Vite로 배포하기

LangChain 심층 에이전트를 LangSmith Agent Server에 배포하고 Vercel, Netlify, Cloudflare Pages의 Vite React 채팅 UI에서 스트리밍합니다.

이 예제는 로컬 체크아웃에서 시작해 동작하는 채팅 UI를 갖춘 배포된 LangChain 심층 에이전트까지 만듭니다. 백엔드는 [LangSmith Agent Server](agent-server.md)에서 실행되고, 프런트엔드는 거기에서 스트리밍하는 Vite + React 앱입니다.

에이전트를 로컬에서 실행하고, LangSmith에 배포하고, UI가 배포된 Agent Server를 가리키게 하려면 이 가이드를 사용하세요.

소스: 배포 쿡북의 [`js-langsmith`](https://github.com/langchain-ai/deployment-cookbook/tree/main/js-langsmith).

!!! note

    더 이상 제공되지 않는 Next.js, SvelteKit, Nuxt, Cloudflare Workers, Deno Deploy 가이드를 바탕으로 한 앱은 이미 사용 중인 패키지 버전에서 계속 동작합니다. 이 앱들은 [이벤트 스트리밍 프로토콜](https://docs.langchain.com/langsmith/event-streaming)을 호스팅하는데, 이 프로토콜은 사용 중단되었으며 향후 릴리스에서 제거됩니다. `@langchain/react` 2.0에서는 [사용자 지정 전송 계층](https://github.com/langchain-ai/langgraphjs/blob/main/libs/sdk-react/docs/custom-transport.md)으로 사용자 지정 백엔드를 연결합니다.

## 배포하는 항목

**Agent Server**는 LangSmith의 호스팅 인프라에서 LangGraph 그래프를 실행합니다. 이 예제의 구성은 다음과 같습니다.

- `agent/`에는 심층 에이전트 그래프, 하위 에이전트, 미들웨어, 도구가 있습니다.
- `langgraph.json`은 제공하고 배포할 그래프를 LangGraph CLI에 알려 줍니다.
- `src/`에는 React 채팅 UI가 있습니다.
- UI는 LangGraph SDK와 `@langchain/react`를 통해 Agent Server API와 통신합니다.

배포되는 에이전트는 하위 에이전트 두 개를 거느린 코디네이터입니다.

- `researcher`는 로컬 `search_web` 도구를 사용합니다.
- `math-whiz`는 로컬 `calculator` 도구를 사용합니다.

### 각 부분이 맞물리는 방식

```mermaid
%%{init: {"themeVariables": {"lineColor": "#40668D", "primaryColor": "#E5F4FF", "primaryTextColor": "#030710", "primaryBorderColor": "#006DDD"}}}%%
flowchart LR
  A["agent/<br/>createDeepAgent graph"] -->|"pnpm run deploy"| B["Agent Server"]
  C["React chat UI<br/>src/"] -->|"LangGraph SDK<br/>threads + streaming"| B

  classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
  classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
  class A,C process
  class B output
```

로컬 개발 중에는 `pnpm run dev`가 LangGraph 개발 서버와 Vite 앱을 모두 시작합니다. 프로덕션에서는 LangSmith가 에이전트를 호스팅하고 정적 호스트가 Vite로 빌드한 UI를 제공합니다.

### 사전 준비 사항

- 배포 접근 권한이 있는 [LangSmith API 키](create-account-api-key.md).
- 에이전트 모델용 OpenAI API 키.
- `pnpm`.

## 로컬에서 실행하기

1. **의존성 설치하기**

    ```bash
    cd js-langsmith
    pnpm install
    ```

2. **환경 파일 만들기**

    ```bash
    cp .env.example .env
    ```

    `.env`를 열고 다음을 설정합니다.

    ```bash
    OPENAI_API_KEY=<your OpenAI API key>
    ```

    로컬 개발에서는 `LANGSMITH_API_KEY`와 `VITE_AGENT_API_URL`을 비워 둡니다. `LANGSMITH_API_KEY`는 배포하거나 원격 LangSmith 배포를 상대로 UI를 테스트할 때만 필요합니다.

3. **에이전트와 UI 시작하기**

    ```bash
    pnpm run dev
    ```

    이 명령은 두 프로세스를 시작합니다.

    - [http://localhost:2024](http://localhost:2024)의 LangGraph 개발 서버.
    - [http://localhost:5173](http://localhost:5173)의 Vite 개발 서버.

4. **채팅 열기**

    [http://localhost:5173](http://localhost:5173)을 엽니다. 두 하위 에이전트를 모두 사용하는 프롬프트를 시도해 보세요.

    ```text
    Research LangGraph streaming, and separately calculate 42 * 17.
    ```

    `VITE_AGENT_API_URL`이 비어 있으면 Vite 앱은 `/api/langgraph`의 로컬 프록시를 사용합니다. 이 프록시는 요청을 LangGraph 개발 서버로 전달하고 CORS 문제를 피하게 해 줍니다.

## LangSmith에 에이전트 배포하기

1. **환경 확인하기**

    `.env`에는 다음이 있어야 합니다.

    ```bash
    OPENAI_API_KEY=<your OpenAI API key>
    LANGSMITH_API_KEY=<your LangSmith API key>
    ```

    선택적으로 배포 이름을 설정합니다.

    ```bash
    LANGSMITH_DEPLOYMENT_NAME=deployment-cookbook-agent
    ```

    `LANGSMITH_DEPLOYMENT_NAME`을 설정하지 않으면 배포 이름은 기본적으로 디렉터리 이름이 됩니다.

2. **LangSmith에 에이전트 배포하기**

    ```bash
    pnpm run deploy
    ```

    이 명령은 `langgraphjs deploy`를 실행합니다. CLI는 `langgraph.json`을 사용해 `agent/index.ts`의 `agent` 그래프를 배포합니다.

3. **배포 API URL 복사하기**

    배포한 뒤 LangSmith에서 배포를 열고 **API URL**을 복사합니다. 다음과 같은 형태여야 합니다.

    ```text
    https://your-app.us.langgraph.app/
    ```

    루트 URL만 사용하세요. API 경로 접미사를 추가하지 마세요.

4. **원격 배포를 상대로 UI 테스트하기**

    `.env`에 `VITE_AGENT_API_URL`을 설정합니다.

    ```bash
    VITE_AGENT_API_URL=https://your-app.us.langgraph.app
    ```

    그런 다음 UI를 실행합니다.

    ```bash
    pnpm run dev
    ```

    브라우저 클라이언트는 원격 배포와 통신할 때 `LANGSMITH_API_KEY`를 재사용합니다.

    !!! warning

        이 데모는 UI가 LangSmith 배포를 직접 호출할 수 있도록 `LANGSMITH_API_KEY`를 브라우저 번들에 노출합니다. 로컬 테스트에는 편리하지만 프로덕션에서는 안전하지 않습니다. 실제 앱에서는 자체 백엔드로 요청을 프록시하고 키를 서버 측에 두세요.

## 프런트엔드 배포하기

에이전트와 UI는 따로 배포합니다. `pnpm run deploy`가 성공하면 Vite 빌드(`dist/`)를 원하는 정적 플랫폼에 호스팅하고 LangSmith 배포 URL을 가리키게 하세요.

=== "Vercel"

    1. **저장소 가져오기**

        아래의 **Deploy with Vercel**을 클릭하거나 [`langchain-ai/deployment-cookbook`](https://github.com/langchain-ai/deployment-cookbook)을 직접 가져옵니다.

        <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Flangchain-ai%2Fdeployment-cookbook&root-directory=js-langsmith&env=VITE_AGENT_API_URL,LANGSMITH_API_KEY&envDescription=LangSmith%20deployment%20URL%20and%20API%20key" target="_blank" rel="noopener noreferrer">

        ![Vercel로 배포](https://vercel.com/button)

        </a>

    2. **프로젝트 구성하기**

        1. **Root Directory**를 `js-langsmith`로 설정합니다.
        2. 기본 Vite 빌드를 사용합니다. 빌드 출력은 `dist/`입니다.
        3. 다음 환경 변수를 설정합니다.

            - `VITE_AGENT_API_URL`: LangSmith 배포 루트 URL.
            - `LANGSMITH_API_KEY`: 데모 클라이언트가 사용하는 LangSmith API 키.

=== "Netlify"

    1. **저장소 가져오기**

        아래의 **Deploy to Netlify**를 클릭하거나 [`langchain-ai/deployment-cookbook`](https://github.com/langchain-ai/deployment-cookbook)을 직접 가져옵니다.

        <a href="https://app.netlify.com/start/deploy?repository=https://github.com/langchain-ai/deployment-cookbook&base=js-langsmith" target="_blank" rel="noopener noreferrer">

        ![Netlify에 배포](https://www.netlify.com/img/deploy/button.svg)

        </a>

    2. **프로젝트 구성하기**

        **Base directory**를 `js-langsmith`로 설정합니다. 기본 빌드 명령(`pnpm build` 또는 `npm run build`)과 게시 디렉터리 `dist/`를 사용합니다.

    3. **환경 변수 설정하기**

        배포하기 전에 Netlify에 다음 변수를 추가합니다.

        - `VITE_AGENT_API_URL`: LangSmith 배포 루트 URL.
        - `LANGSMITH_API_KEY`: 데모 클라이언트가 사용하는 LangSmith API 키.

=== "Cloudflare Pages"

    1. **저장소 연결하기**

        [Cloudflare 대시보드](https://dash.cloudflare.com/)에서 [`langchain-ai/deployment-cookbook`](https://github.com/langchain-ai/deployment-cookbook)으로 **Workers & Pages** 프로젝트를 만듭니다.

    2. **빌드 구성하기**

        - **루트 디렉터리**: `js-langsmith`
        - **빌드 명령**: `pnpm install && pnpm build`
        - **빌드 출력 디렉터리**: `dist`

    3. **환경 변수 설정하기**

        Pages 프로젝트 설정에 다음 변수를 추가합니다.

        - `VITE_AGENT_API_URL`: LangSmith 배포 루트 URL.
        - `LANGSMITH_API_KEY`: 데모 클라이언트가 사용하는 LangSmith API 키.

## 문제 해결

- `pnpm run dev`는 시작되지만 UI가 연결되지 않음: 로컬 개발에서는 `VITE_AGENT_API_URL`을 비워 두고 `pnpm run dev`를 다시 시작하세요.
- 에이전트가 로컬에서 응답하지 못함: `.env`에 `OPENAI_API_KEY`가 설정되어 있는지 확인하세요.
- `pnpm run deploy`가 인증 오류로 실패함: `LANGSMITH_API_KEY`에 배포 접근 권한이 있는지 확인하세요.
- 원격 UI가 연결되지 않음: `VITE_AGENT_API_URL`이 경로 접미사가 없는 배포 루트 URL인지 확인하세요.
- 로컬 개발을 다시 시작하면 스레드가 사라짐: 로컬 `langgraph dev`는 메모리 기반 `MemorySaver`를 사용합니다. 프로덕션에서는 LangSmith Agent Server가 내구성 있는 스토리지를 제공합니다.
- `agent/`의 파일을 바꿨는데 프로덕션이 바뀌지 않음: `pnpm run deploy`를 다시 실행하세요.

## 프로젝트 알아보기

??? note "에이전트 파일"

    LangSmith 백엔드는 `agent/`에 있습니다.

    ```text
    agent/
    ├── index.ts       # createDeepAgent graph
    ├── middleware.ts  # response middleware
    └── tools.ts       # custom code tools
    ```

    `agent/index.ts`는 LangGraph가 로컬에서 제공하고 LangSmith가 배포하는 그래프를 내보냅니다. 로컬 `MemorySaver` 체크포인터는 `langgraph dev`에서만 사용됩니다. 프로덕션에서는 LangSmith Agent Server가 코드 변경 없이 이를 내구성 있는 Postgres 기반 스토리지로 대체합니다.

??? note "LangGraph 구성"

    `langgraph.json`은 CLI가 그래프를 가리키게 합니다.

    ```json
    {
      "graphs": {
        "agent": "./agent/index.ts:agent"
      },
      "env": ".env"
    }
    ```

    그래프 ID는 `agent`입니다. 프런트엔드는 스트리밍할 때 이 ID를 어시스턴트 ID로 사용합니다.

??? note "채팅 UI"

    `src/`의 React 앱은 스트리밍 채팅, 스레드 기록, 하위 에이전트 렌더링, 도구 호출 렌더링을 제공합니다.

    프런트엔드는 다음을 사용합니다.

    - 스레드 사이드바를 위한 `client.threads.search()`.
    - 대화 관리를 위한 `client.threads.create()`와 `client.threads.delete()`.
    - 스트리밍 채팅을 위한 `StreamProvider`와 `assistantId: "agent"`.

    기반이 되는 스레드 API와 스트리밍 API는 [Agent Server API 레퍼런스](server-api-ref.md)를 참고하세요.

??? note "로컬 명령"

    두 로컬 프로세스를 모두 실행합니다.

    ```bash
    pnpm run dev
    ```

    따로 실행합니다.

    ```bash
    pnpm run dev:agent
    pnpm run dev:web
    ```

    프런트엔드를 빌드하고 미리 봅니다.

    ```bash
    pnpm build
    pnpm preview
    ```

??? note "CI/CD"

    `js-langsmith/agent/` 아래의 파일이나 공유 구성 파일이 바뀌면 GitHub Actions로 에이전트가 배포됩니다.

    - 워크플로: [`.github/workflows/deploy-agent.yml`](https://github.com/langchain-ai/deployment-cookbook/blob/main/.github/workflows/deploy-agent.yml)
    - 액션: LangSmith로 `langgraphjs deploy`.
    - 필수 시크릿: `LANGSMITH_API_KEY`.
    - 선택 변수: `LANGSMITH_DEPLOYMENT_NAME`.

    프런트엔드는 정적 호스트의 Git 통합(예: Vercel, Netlify, Cloudflare Pages)으로 배포됩니다.

## 함께 보기

- [에이전트 배포하기](deploy-overview.md)
- [LangGraph CLI](cli.md)
- [Deep Agents 프로덕션 적용하기](https://docs.langchain.com/oss/python/deepagents/going-to-production)
