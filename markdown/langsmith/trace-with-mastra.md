<!-- 원문: https://docs.langchain.com/langsmith/trace-with-mastra | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Mastra 에이전트 추적하기

[Mastra](https://mastra.ai/docs)는 AI 에이전트를 만드는 TypeScript 프레임워크입니다. Mastra의 [LangSmith 익스포터](https://mastra.ai/reference/observability/tracing/exporters/langsmith)를 사용하면 디버깅, 평가, 관측성을 위해 Mastra 에이전트와 워크플로의 트레이스를 LangSmith로 보낼 수 있습니다.

이 가이드는 Mastra의 AI 추적 시스템을 사용해 Mastra를 LangSmith와 통합하는 방법을 보여 줍니다.

## 설치

Mastra와 LangSmith 익스포터를 설치합니다.

```bash
npm install @mastra/core @mastra/langsmith @mastra/observability @mastra/libsql
```

## 설정

1. LangSmith API 키와 선택한 환경의 `tracer_session_name`을 설정합니다.

    ```bash
    export LANGSMITH_API_KEY=<your_langsmith_api_key>
    export LANGCHAIN_PROJECT=<environment-tracer-session-name>
    ```

    !!! tip

        익스포터는 [에이전트 주소 지정](log-traces-to-agent.md) 변수가 설정되어 있으면 실행을 에이전트로 보내지만, Mastra 채점기의 점수는 프로젝트 이름으로 연결합니다. 실행과 점수가 모두 에이전트에 도달하도록 `LANGCHAIN_PROJECT`를 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요. `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`는 함께 설정하지 마세요. 프로젝트 이름과 함께 설정되면 LangSmith가 호출을 추적하지 않습니다. `LANGCHAIN_PROJECT`를 설정하지 않으면 트레이스는 `default`라는 에이전트로 전송됩니다.

1. OpenAI 모델을 사용할 계획이라면 런타임에 OpenAI API 키를 사용할 수 있는지도 확인하세요.

    ```bash
    export OPENAI_API_KEY=<your_openai_api_key>
    ```

1. 프로젝트 디렉터리에 다음 프로젝트 구조와 파일을 만드세요.

    ```
    src/
        mastra.ts
        agent.ts
        index.ts
    ```

## LangSmith 익스포터로 Mastra 구성하기

Mastra 추적은 `Mastra` 생성자에서 직접 구성합니다. `mastra.ts` 파일에 다음을 추가하세요.

```ts
import { Mastra } from "@mastra/core";
import { LibSQLStore } from "@mastra/libsql";
import { LangSmithExporter } from "@mastra/langsmith";

import { echoAgent } from "./agent";

export const mastra = new Mastra({
  agents: { echoAgent },

  storage: new LibSQLStore({
    url: "file:./mastra.db",
  }),

  observability: {
    configs: {
      langsmith: {
        serviceName: "mastra-langsmith-demo",
        exporters: [
          new LangSmithExporter({
            apiKey: process.env.LANGSMITH_API_KEY,
          }),
        ],
      },
    },
  },

  // Disable deprecated telemetry system
  telemetry: {
    enabled: false,
  },
});
```

- [추적에는 스토리지가 필요합니다](https://mastra.ai/docs/observability/integrations/exporters/mastra-storage)(트레이스를 외부로 내보내는 경우에도 마찬가지입니다).
- LangSmith 익스포터는 환경 변수에서 자격 증명을 읽습니다.
- 경고를 피하기 위해 [사용 중단된 텔레메트리 시스템](https://mastra.ai/docs/observability/overview#otel-tracing-deprecated)은 비활성화되어 있습니다.
- Mastra 서버 밖에서 Mastra를 실행할 때는 별도의 계측 파일이 필요하지 않습니다.
    자세한 내용은 [Mastra 문서](https://mastra.ai/docs/observability/overview)를 참고하세요.

### 에이전트 정의하기

호환성을 위해 [문자열 기반 모델 식별자](https://mastra.ai/models#basic-usage)를 사용하세요. `agent.ts` 파일에 다음 코드를 추가하세요.

```ts
import { Agent } from "@mastra/core/agent";

export const echoAgent = new Agent({
  name: "echoAgent",
  instructions: "You are a helpful assistant.",
  model: "openai/gpt-6-luna",
});
```

Mastra는 구성된 API 키를 사용해 모델 호출을 자동으로 라우팅하고 호출마다 트레이스를 캡처합니다.

### 에이전트 실행하기

1. `index.ts` 파일에 다음을 추가합니다.

    ```ts
    import { mastra } from "./mastra";

    async function main() {
    const agent = mastra.getAgent("echoAgent");
    const result = await agent.generate("Say hello and explain what Mastra is.");
    console.log(result.text);
    }

    main();
    ```

1. 에이전트를 실행합니다.

    ```bash
    npx ts-node src/index.ts
    ```

## LangSmith에서 트레이스 보기

에이전트를 실행한 뒤 다음과 같이 하세요.

1. [LangSmith UI](https://smith.langchain.com)를 엽니다.
1. 에이전트를 선택하고 **Tracing**으로 이동한 다음, `LANGCHAIN_PROJECT`에 설정한 `tracer_session_name`의 환경을 선택합니다.
1. `echoAgent.generate`에 해당하는 트레이스를 찾습니다.

다음을 살펴볼 수 있습니다.

- 모델 입력과 출력
- 에이전트 실행 단계
- 타이밍과 오류 정보
