<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/overview | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 개요

LangChain 에이전트의 실시간 스트리밍으로 생성형 UI를 만듭니다

`createAgent`로 만든 에이전트를 위한 풍부한 대화형 프런트엔드를 만드세요. 이 패턴들은
기본적인 메시지 렌더링부터 휴먼 인 더 루프 승인, 대기열 제출, 내구성 있는 스트림 재참여, 시간
여행 디버깅 같은 고급 워크플로까지 모두 다룹니다.

LangChain 프런트엔드 SDK는 토큰을 스트리밍하는 챗봇뿐 아니라 **에이전트 애플리케이션**을 위해
만들어졌습니다. 메시지를 렌더링하는 바로 그 훅이 에이전트의 내구성 있는 스레드 상태, 도구 호출
수명 주기, 인터럽트, 체크포인트 이력, 사용자 지정 상태 값도 노출하므로, UI가 오래 실행되는
에이전트 작업의 제어판이 될 수 있습니다.

!!! note

    이 패턴들은 `@langchain/react` 2.0을 사용합니다. 이전 버전을 사용한다면 [`@langchain/react` 2.0 마이그레이션 안내서](https://docs.langchain.com/oss/javascript/migrate/react-v2)를 참고하세요. Vue, Svelte, Angular 패키지는 더 이상 유지보수되지 않습니다. 이 프레임워크에서는 `@langchain/langgraph-sdk`의 `client.runs.stream`을 대신 사용하세요. [배포에서 스트리밍하기](https://docs.langchain.com/oss/javascript/migrate/event-streaming#stream-from-a-deployment)를 참고하세요.

## 아키텍처

모든 패턴은 같은 아키텍처를 따릅니다. `createAgent` 백엔드가 SDK 스트림 API를 통해 상태를 프런트엔드로 스트리밍합니다.

```mermaid
%%{
  init: {
    "fontFamily": "monospace",
    "flowchart": {
      "curve": "curve"
    }
  }
}%%
graph LR
  FRONTEND["useStream()"]
  BACKEND["createAgent()"]

  BACKEND --"stream"--> FRONTEND
  FRONTEND --"submit"--> BACKEND

  classDef blueHighlight fill:#E5F4FF,stroke:#006DDD,color:#030710;
  classDef greenHighlight fill:#F6FFDB,stroke:#6E8900,color:#2E3900;
  class FRONTEND blueHighlight;
  class BACKEND greenHighlight;
```

백엔드에서 `createAgent`는 스트리밍 API를 노출하는 컴파일된 LangGraph 그래프를 만듭니다. 프런트엔드에서 `useStream`은 그 API에 연결해 React 컴포넌트가 렌더링할 메시지, 도구 호출, 인터럽트, 값, 스레드 메타데이터를 반응형 상태로 제공합니다.

## 왜 LangChain 프런트엔드 SDK를 사용하는가?

대부분의 AI UI 라이브러리는 스트리밍된 텍스트를 채팅 대화 기록에 추가하는 데 도움을 줍니다.
LangChain의 SDK는 프로덕션 에이전트에 필요한 더 풍부한 런타임 의미 체계를
노출합니다.

| 역량 | UI에서 가능해지는 것 |
| --- | --- |
| **내구성 있는 스레드** | 대화 상태를 잃지 않고 페이지를 새로 고치거나, 기기를 바꾸거나, 실행에 재참여합니다. |
| **타입이 지정된 에이전트 상태** | 메시지뿐 아니라 할 일, 파이프라인 출력, 인용, 샌드박스 파일, 지표, 사용자 지정 비즈니스 객체 등 모든 상태 키를 렌더링합니다. |
| **도구 호출 수명 주기** | 대기 중이거나 완료되거나 실패한 도구 호출을 원시 JSON 대신 목적에 맞게 만든 UI 카드로 보여 줍니다. |
| **인터럽트** | 사람의 승인, 편집, 누락된 정보를 위해 실행을 일시 정지한 다음, 에이전트가 멈춘 바로 그 지점에서 재개합니다. |
| **체크포인트** | 저장된 상태 스냅샷으로 편집, 재시도, 분기, 감사, 시간 여행 흐름을 만듭니다. |
| **중첩된 실행** | 모든 것을 읽기 어려운 하나의 스트림으로 뭉뚱그리지 않고 딥 에이전트, 서브에이전트, 그래프 노드를 시각화합니다. |
| **범위가 지정된 React 훅** | `useMessages`와 `useToolCalls` 같은 선택자 훅으로 각 컴포넌트에 렌더링할 서브에이전트나 그래프 노드만 제공합니다. |

이 프리미티브를 사용하면 에이전트 작업이 진행되는 동안 사용자가 살펴보고, 조종하고, 일시
정지하고, 재개하고, 포크할 수 있는 UI를 설계할 수 있습니다.

=== "agent.py"

    ```python
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import MemorySaver

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[get_weather, search_web],
        checkpointer=MemorySaver(),
    )
    ```

=== "types.ts"

    ```ts
    export interface GraphState {
      messages: BaseMessage[];
    }
    ```

=== "Chat.tsx"

    ```tsx
    import { useStream } from "@langchain/react";
    import type { GraphState } from "./types";

    function Chat() {
      const stream = useStream<GraphState>({
        apiUrl: "http://localhost:2024",
        assistantId: "agent",
      });

      return (
        <div>
          {stream.messages.map((msg) => (
            <Message key={msg.id} message={msg} />
          ))}
        </div>
      );
    }
    ```

## 타입 추론

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)에 타입 매개변수를 전달하면 `stream.messages`, `stream.toolCalls`, `stream.interrupt`, `stream.values`, 기타 반응형 상태에 타입 안전하게 접근할 수 있습니다.

에이전트의 상태 스키마와 일치하는 TypeScript 인터페이스를 정의하고 타입 매개변수로 전달합니다.

```ts
import type { BaseMessage } from "langchain";

interface AgentState {
  messages: BaseMessage[];
}

const stream = useStream<AgentState>({
  apiUrl: "http://localhost:2024",
  assistantId: "agent",
});
```

`langgraph.json`의 그래프 이름을 `assistantId`로 사용하세요. 이 안내서 전체의 패턴 예제에서 `typeof myAgent`를 자체 인터페이스 이름(예: `AgentState`)으로 바꾸세요.

에이전트가 사용자 지정 상태 키를 노출하면 인터페이스를 확장합니다.

```ts
import type { BaseMessage, Todo } from "langchain";

interface AgentState {
  messages: BaseMessage[];
  todos: Todo[];
}
```

## 패턴

### 메시지와 출력 렌더링하기

- **[마크다운 메시지](markdown-messages.md)**

    적절한 서식과 코드 강조로 스트리밍된 마크다운을 파싱하고 렌더링합니다.

- **[구조화된 출력](structured-output.md)**

    타입이 지정된 에이전트 응답을 일반 텍스트 대신 사용자 지정 UI 컴포넌트로 렌더링합니다.

- **[추론 토큰](reasoning-tokens.md)**

    모델의 사고 과정을 접을 수 있는 블록에 표시합니다.

- **[생성형 UI](generative-ui-overview.md)**

    제어형, 선언형, 개방형으로 이어지는 스펙트럼 전반에서 에이전트가 생성한 인터페이스를 렌더링합니다.

### 에이전트 동작 표시하기

- **[도구 호출](tool-calling.md)**

    도구 호출을 로딩 상태와 오류 상태가 있는 풍부하고 타입 안전한 UI 카드로 보여 줍니다.

- **[헤드리스 도구](headless-tools.md)**

    타입이 지정된 도구 스키마를 에이전트에 유지하면서 클라이언트에서 브라우저 및 기기 API를 실행합니다.

- **[휴먼 인 더 루프](human-in-the-loop.md)**

    승인, 거부, 편집 워크플로로 사람의 검토를 위해 에이전트를 일시 정지합니다.

### 대화 관리하기

- **[채팅 분기하기](branching-chat.md)**

    메시지를 편집하고, 응답을 다시 생성하고, 대화 분기를 이동합니다.

- **[메시지 대기열](message-queues.md)**

    에이전트가 순차적으로 처리하는 동안 여러 메시지를 대기열에 넣습니다.

### 고급 스트리밍

- **[스트림 참여 및 재참여](join-rejoin.md)**

    진행 상황을 잃지 않고 실행 중인 에이전트 스트림에서 연결을 끊고 다시 연결합니다.

- **[시간 여행](time-travel.md)**

    대화 이력의 모든 체크포인트를 살펴보고, 이동하고, 그 지점에서 재개합니다.

## 프런트엔드 패턴 선택하기

애플리케이션이 답해야 하는 UX 질문부터 시작하세요.

| 사용자가 해야 하는 일 | 시작할 곳 |
| --- | --- |
| 에이전트가 무엇을 하고 있는지 이해하기 | [도구 호출](tool-calling.md)과 [추론 토큰](reasoning-tokens.md) |
| 민감한 동작을 안전하게 승인하기 | [휴먼 인 더 루프](human-in-the-loop.md) |
| 실행이 활성 상태일 때 작업 보내기 | [메시지 대기열](message-queues.md) |
| 오래 실행되는 작업을 떠났다가 돌아오기 | [스트림 참여 및 재참여](join-rejoin.md) |
| 이전 턴에서 편집하거나 재시도하기 | [채팅 분기하기](branching-chat.md)와 [시간 여행](time-travel.md) |
| 상태를 채팅이 아니라 애플리케이션으로 렌더링하기 | [구조화된 출력](structured-output.md), [생성형 UI](generative-ui-overview.md), [Deep Agents 프런트엔드 패턴](https://docs.langchain.com/oss/python/deepagents/frontend/overview) |

## 통합

스트림 API는 UI에 구애받지 않습니다. 어떤 컴포넌트 라이브러리나 생성형 UI 프레임워크와도
사용할 수 있습니다. 컴포넌트 라이브러리가 표현 계층을 담당하고, 그 아래에서 LangChain의 SDK가
에이전트 런타임 상태, 재개 가능성, 인터럽트, 체크포인트 의미 체계를 담당할 수
있습니다.

- **[AI Elements](https://docs.langchain.com/oss/python/langchain/frontend/integrations/ai-elements)**

    AI 채팅을 위한 조합 가능한 shadcn/ui 컴포넌트: `Conversation`, `Message`, `Tool`, `Reasoning`.

- **[assistant-ui](https://docs.langchain.com/oss/python/langchain/frontend/integrations/assistant-ui)**

    스레드 관리, 분기, 첨부 파일 지원이 내장된 헤드리스 React 프레임워크.

- **[OpenUI](https://docs.langchain.com/oss/python/langchain/frontend/integrations/openui)**

    openui-lang 컴포넌트 DSL을 사용하는, 데이터가 풍부한 보고서와 대시보드를 위한 생성형 UI 라이브러리.
