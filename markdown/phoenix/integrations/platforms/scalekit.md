<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/scalekit | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Scalekit

@arizeai/phoenix-otel의 추적 헬퍼로 Scalekit AgentKit이 에이전트를 위해 실행하는 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| TypeScript | 도구 스팬 | [Scalekit Node SDK](https://github.com/scalekit-inc/scalekit-sdk-node)를 감싸는 [`@arizeai/phoenix-otel`](https://github.com/Arize-ai/phoenix/tree/main/js/packages/phoenix-otel)의 `traceTool` |

=== "TypeScript"

    1. **설치**

        [Scalekit](https://www.scalekit.com/)은 AI 에이전트를 위한 인증 및 권한 부여 플랫폼입니다. [AgentKit 커넥터](https://docs.scalekit.com/agentkit/connectors/) 전반에서 위임된 OAuth, 토큰 갱신, 범위가 지정된 도구 실행을 처리합니다. 도구 호출을 Phoenix로 보내려면 아래 설정을 기존 앱에 추가하세요.

        ```bash
        npm install @arizeai/phoenix-otel @scalekit-sdk/node
        ```

    2. **Phoenix에 연결**

        앱이 Phoenix를 가리키게 하는 `.env` 파일을 만드세요. `PHOENIX_COLLECTOR_ENDPOINT`는 Phoenix 서버 URL입니다. `/v1/traces` 경로가 없으면 `register()`가 추가합니다.

        ```bash title=".env"
        PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        PHOENIX_API_KEY=your-api-key # Optional, only if auth is enabled
        PHOENIX_PROJECT_NAME=scalekit-agentkit
        ```

        **Dashboard → Developers → API credentials**의 Scalekit 자격 증명을 같은 `.env` 파일에 추가하세요.

        ```bash title=".env"
        SCALEKIT_ENVIRONMENT_URL=https://your-env.scalekit.com
        SCALEKIT_CLIENT_ID=your-client-id
        SCALEKIT_CLIENT_SECRET=your-client-secret
        ```

        이것을 `instrumentation.ts`로 저장하세요. `register()`는 `PHOENIX_COLLECTOR_ENDPOINT`와 `PHOENIX_API_KEY`를 읽으며, 도구가 실행되기 전에 실행되어야 합니다. 프로젝트 이름은 `PHOENIX_PROJECT_NAME`이며, 이 변수가 설정되지 않았으면 `scalekit-agentkit`입니다.

        ```typescript title="instrumentation.ts"
        import { register } from "@arizeai/phoenix-otel";
        import { ScalekitClient } from "@scalekit-sdk/node";

        export const provider = register({
          projectName: process.env.PHOENIX_PROJECT_NAME ?? "scalekit-agentkit",
        });

        export const scalekit = new ScalekitClient(
          process.env.SCALEKIT_ENVIRONMENT_URL!,
          process.env.SCALEKIT_CLIENT_ID!,
          process.env.SCALEKIT_CLIENT_SECRET!,
        );
        ```

    3. **앱 실행**

        이것을 `traced-tools.ts`로 저장하세요. `@arizeai/phoenix-otel`의 `traceTool`로 `client.actions.executeTool`을 감쌉니다. 스팬 이름은 도구 이름입니다. 스팬은 호출 인수와 결과를 기록합니다.

        ```typescript title="traced-tools.ts"
        import { traceTool } from "@arizeai/phoenix-otel";
        import type { ScalekitClient } from "@scalekit-sdk/node";

        type ExecuteToolParams = Parameters<
          ScalekitClient["actions"]["executeTool"]
        >[0];

        export function createTracedToolExecutor(
          actions: Pick<ScalekitClient["actions"], "executeTool">,
        ) {
          return (params: ExecuteToolParams) =>
            traceTool(
              (toolParams: ExecuteToolParams) => actions.executeTool(toolParams),
              { name: params.toolName },
            )(params);
        }
        ```

        !!! note

            던져진 오류는 ERROR 상태로 기록됩니다. 정상적으로 반환하는 호출은 `result.data` 안에 실패가 있는 경우에도 OK 상태입니다. `traceTool`은 다음 줄이 실행되기 전에 스팬을 끝내므로, 이후의 `setStatus`는 스팬을 변경하지 않습니다. [데모](https://github.com/scalekit-developers/arize-agentkit-tracing-demo/blob/main/lib/traced-tools.ts)는 자체적으로 소유한 스팬에서 이렇게 정상 반환된 실패를 ERROR로 표시합니다.

        그런 다음 이를 통해 도구를 호출하세요. `identifier`는 도구가 실행될 때 사용하는 연결된 계정입니다. 마지막 스팬이 전송되도록 프로세스가 종료되기 전에 제공자를 종료하세요.

        ```typescript title="app.ts"
        import { provider, scalekit } from "./instrumentation.js";
        import { createTracedToolExecutor } from "./traced-tools.js";

        const executeTool = createTracedToolExecutor(scalekit.actions);

        try {
          const result = await executeTool({
            toolName: "github_issue_get",
            connector: "github-connect",
            identifier: "test-user",
            toolInput: { owner: "octocat", repo: "Hello-World", issue_number: 1 },
          });
          console.log(result.data);
        } finally {
          await provider.shutdown();
        }
        ```

        세 파일이 있는 디렉터리에서 실행하세요. `--env-file`은 스크립트가 시작되기 전에 `.env`를 로드합니다.

        ```bash
        npx tsx --env-file=.env app.ts
        ```

    4. **트레이스 확인**

        Phoenix에서 `PHOENIX_PROJECT_NAME` 프로젝트를 여세요. 이 예제에서는 도구 스팬이 루트 스팬입니다. 던져진 오류는 ERROR 상태로 표시됩니다.

        [Scalekit 추적 데모](https://github.com/scalekit-developers/arize-agentkit-tracing-demo)는 자체 Scalekit 트레이서가 있는 별도의 Next.js 앱입니다. 데모에서 도구 스팬과 모델 스팬은 에이전트 스팬 `run_agent` 아래의 형제입니다. `npm run dev`로 실행하세요. 트레이서는 [`lib/arize.ts`](https://github.com/scalekit-developers/arize-agentkit-tracing-demo/blob/main/lib/arize.ts)에 있으며 `client.tools.executeTool`을 호출합니다. 정상 반환된 오류 페이로드는 [`lib/traced-tools.ts`](https://github.com/scalekit-developers/arize-agentkit-tracing-demo/blob/main/lib/traced-tools.ts)에서 ERROR로 표시합니다.
