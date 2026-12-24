<!-- 원문: https://docs.langchain.com/langsmith/trace-with-claude-managed-agents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Claude Managed Agents 추적하기

Claude Managed Agent 세션과 이벤트를 LangSmith로 자동 추적합니다.

[Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview)는 관리형 환경에서 실행되는 Anthropic의 호스팅된 클라우드 기반 에이전트입니다. LangSmith는 `wrapAnthropic` 래퍼를 통해 Claude Managed Agent 세션 추적을 지원하므로 세션 이벤트와 메시지 흐름을 파악할 수 있습니다.

!!! note

    Claude Managed Agents 추적은 현재 **TypeScript에서만** 지원됩니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

```bash title="npm"
npm install langsmith @anthropic-ai/sdk
```

```bash title="yarn"
yarn add langsmith @anthropic-ai/sdk
```

## 환경 설정

```bash title="Shell"
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-langsmith-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export ANTHROPIC_API_KEY=<your-anthropic-api-key>
```

## Claude Managed Agents 추적하기

Anthropic 클라이언트를 `wrapAnthropic`으로 감쌉니다. 래퍼는 세션을 거치는 모든 이벤트를 추적합니다.

```typescript title="TypeScript"
import Anthropic from "@anthropic-ai/sdk";
import { wrapAnthropic } from "langsmith/wrappers/anthropic";

const anthropic = wrapAnthropic(new Anthropic());

// Create a managed agent
const agent = await anthropic.beta.agents.create({
  name: "my-agent",
  model: "claude-opus-4-8",
  system: "You are a helpful assistant.",
  tools: [
    // ... your tools here
  ],
});

// Create a cloud environment for the agent to run in
const environment = await anthropic.beta.environments.create({
  name: "my-environment",
  config: {
    type: "cloud",
    networking: { type: "unrestricted" },
  },
});

// Create a session connecting the agent and environment
const session = await anthropic.beta.sessions.create({
  agent: agent.id,
  environment_id: environment.id,
  title: "My session",
});

// Stream session events
const stream = await anthropic.beta.sessions.events.stream(session.id);

// Send a message to the agent
await anthropic.beta.sessions.events.send(session.id, {
  events: [
    {
      type: "user.message",
      content: [
        {
          type: "text",
          text: "Hello! Can you help me with something?",
        },
      ],
    },
  ],
});

// Consume the event stream until the session is idle
for await (const event of stream) {
  if (event.type === "session.status_idle") {
    break;
  }
}
```

!!! note

    Anthropic의 멀티 에이전트 아키텍처에서 서브에이전트를 완전히 추적하려면
    별도의 이벤트 스트림에 연결해야 하며 아직 지원되지 않습니다. 최상위
    세션 이벤트만 추적됩니다.

## 다음 단계

- [Anthropic 모델 추적하기](trace-anthropic.md): 표준 Anthropic API 호출과 도구 사용을 추적합니다
- [Claude Agent SDK 에이전트 추적하기](trace-claude-agent-sdk.md): Claude Agent SDK로 로컬에서 실행되는 에이전트를 추적합니다
- [에이전트 모니터링하기](dashboards.md): 프로덕션 에이전트의 대시보드와 알림을 설정합니다
