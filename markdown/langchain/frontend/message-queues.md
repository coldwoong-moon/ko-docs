<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/message-queues | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 메시지 대기열

에이전트가 순차적으로 처리하는 동안 여러 메시지를 대기열에 넣고 관리합니다

메시지 대기열을 사용하면 사용자가 에이전트의 현재 메시지 처리가 끝나기를 기다리지 않고 여러 메시지를 빠르게 연달아 보낼 수 있습니다. 각 메시지는 즉시 접수되어 활성 스레드의 대기열에 들어가고 순차적으로 처리되므로, 대기 중인 작업을 완전히 파악하고 제어할 수 있습니다.

[대화형 예제(원문 페이지): message-queues](https://docs.langchain.com/oss/python/langchain/frontend/message-queues)

!!! note

    이 기능에는 [LangGraph Agent Server](https://docs.langchain.com/oss/python/langgraph/local-server)가 필요합니다. 이 패턴을 사용하려면 `langgraph dev`로 에이전트를 로컬에서 실행하거나 [LangSmith에 배포](https://docs.langchain.com/langsmith/deploy-overview)하세요.

## 왜 메시지 대기열인가?

일반적인 채팅 인터페이스에서 사용자는 다른 메시지를 보내기 전에 에이전트가 응답을 마칠 때까지 기다려야 합니다. 이는 여러 시나리오에서 불편을 만듭니다.

- **일괄 질문**: 사용자가 각 답변을 기다리지 않고 관련된 질문 다섯 개를 한꺼번에 묻고 싶어 합니다
- **후속 질문 연결**: 에이전트가 아직 작업하는 동안 설명이나 추가 컨텍스트를 제출합니다
- **자동화된 테스트 시퀀스**: 에이전트 동작을 검증하기 위해 프로그램으로 일련의 프롬프트를 보냅니다
- **데이터 입력 워크플로**: 구조화된 입력을 차례로 넣어 처리합니다

메시지 대기열은 모든 제출을 즉시 접수하고 순서대로 처리해 이 문제를 해결합니다.

이는 겉모습만 바꾸는 채팅 기능이 아니라 에이전트 UX 프리미티브입니다. 기본적으로 대기열은
서버에 있으므로, 대기 중인 메시지는 새로 고침해도 유지되고 다른 탭에도 표시됩니다. UI는
대기 중인 작업을 보여 주고, 오래된 요청을 취소하고, 현재 실행이 계속되는 동안 입력창을 활성
상태로 유지할 수 있습니다.

## 작동 방식

실행이 스트리밍되는 동안 제출된 메시지는 대기열에서 기다리다가 현재 실행이 끝나면
시작됩니다. 기본적으로 대기 중인 각 메시지는 서버의 스레드 대기열에 있는 대기 중인
실행입니다. 대신 대기열을 페이지에 두려면 `useStream`에 `queue: "local"`을 전달하세요. 이
대기열은 새로 고침하면 사라집니다.

현재 실행을 중지하고 새 메시지를 즉시 시작하려면 그 제출에
`multitaskStrategy: "interrupt"`를 전달하세요. 그러면 서버가 스레드의 대기열에 있는
실행도 취소합니다.

`useSubmissionQueue(stream)`으로 대기열 상태를 읽습니다.

| 속성 | 타입 | 설명 |
|---|---|---|
| `queue.entries` | `readonly SubmissionQueueEntry[]` | 대기 중인 대기열 항목(오래된 순) |
| `queue.size` | `number` | 현재 대기열에 있는 항목 수 |
| `queue.cancel(id)` | `(id: string) => Promise<boolean>` | 항목 하나를 제거하고 서버에서 해당 실행을 취소합니다. 그 ID의 항목이 없으면 `false`로 이행됩니다 |
| `queue.clear()` | `() => Promise<void>` | 모든 항목을 제거하고 해당 실행을 취소합니다. 현재 실행은 계속됩니다 |

각 [SubmissionQueueEntry](https://reference.langchain.com/javascript/langchain-react/SubmissionQueueEntry) 객체에는 다음이 들어 있습니다.

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | `string` | 이 대기열 항목의 고유 식별자 |
| `runId` | `string \| undefined` | 항목이 서버의 대기열에서 기다리게 된 뒤의, 대기 중인 실행의 ID |
| `values` | `object` | 제출된 입력 값(메시지 포함) |
| `options` | `object` | 제출과 함께 전달된 추가 옵션 |
| `createdAt` | `Date` | 항목이 만들어진 시각 |

## `useStream` 설정하기

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 에이전트에 연결한 다음 스트림을 `useSubmissionQueue`에 전달합니다.
실행이 진행되는 동안 메시지를 보내려면 `stream.submit()`을 호출하세요. 각 메시지는 활성 실행
뒤에서 기다립니다. 대기 중인 작업을 렌더링하려면 `queue.entries`와 `queue.size`를 읽고,
처리가 시작되기 전에 항목을 제거하려면 `queue.cancel()`이나 `queue.clear()`를
사용하세요.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream, useSubmissionQueue } from "@langchain/react";

function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "simple_agent",
  });
  const queue = useSubmissionQueue(stream);

  const handleSubmit = (text: string) => {
    stream.submit({
      messages: [{ type: "human", content: text }],
    });
  };

  return (
    <div>
      <MessageList messages={stream.messages} />
      {queue.size > 0 && <QueueList queue={queue} />}
      <ChatInput onSubmit={handleSubmit} />
    </div>
  );
}
```

## 대기열 표시하기

대기 중인 각 메시지를 취소 버튼과 함께 보여 주는 `QueueList` 컴포넌트를 만듭니다. 사용자가 무엇이 기다리고 있는지 볼 수 있고 더 이상 필요하지 않은 항목을 제거할 수 있습니다.

```tsx
import type { UseSubmissionQueueReturn } from "@langchain/react";

type QueuedInput = { messages?: { content?: unknown }[] };

function QueueList({ queue }: { queue: UseSubmissionQueueReturn<QueuedInput> }) {
  return (
    <div className="queue-panel">
      <div className="queue-header">
        <span>Queued messages ({queue.size})</span>
        <button onClick={() => queue.clear()}>Clear all</button>
      </div>
      <ul className="queue-entries">
        {queue.entries.map((entry) => {
          const content = entry.values?.messages?.at(-1)?.content;
          const text = typeof content === "string" ? content : "Pending...";
          return (
            <li key={entry.id} className="queue-entry">
              <span className="queue-text">{text}</span>
              <span className="queue-time">
                {entry.createdAt.toLocaleTimeString()}
              </span>
              <button
                className="queue-cancel"
                onClick={() => queue.cancel(entry.id)}
              >
                Cancel
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
```

!!! tip

    사용자가 전체 메시지를 읽지 않고도 취소할 항목을 빠르게 찾을 수 있도록 대기 중인 각 메시지의 앞부분 몇 글자를 미리 보기로 표시하세요.

## 대기 중인 메시지 취소하기

취소에는 두 가지 수준이 있습니다.

### 항목 하나 취소하기

ID로 대기열에서 특정 메시지를 제거하며, 서버에서 해당 실행도 취소합니다. 에이전트는 이를 건너뛰고 다음 항목으로 넘어갑니다. 그 ID의 항목이 없으면 `cancel`은 `false`로 이행됩니다.

```ts
await queue.cancel(entryId);
```

### 대기열 전체 비우기

대기 중인 모든 메시지를 한꺼번에 제거합니다. 사용자가 맥락을 바꾸거나 새로 시작하고 싶을 때 유용합니다.

```ts
await queue.clear();
```

!!! note

    대기열 항목을 취소하면 **아직 처리가 시작되지 않은** 메시지에만 영향을 줍니다. 에이전트가
    이미 메시지를 처리하고 있으면 대기열에서 취소해도 효과가 없습니다. 현재 실행을 중단하려면
    `stream.stop()`을 사용하세요.

## `onCreated`로 후속 제출 연결하기

`useStream`의 `onCreated` 옵션은 훅이 시작한 실행을 서버가 접수하면 실행의 `runId`와 함께 호출됩니다. 여기에서 후속 메시지를 제출하면 다음 질문이 이전 제출의 접수에 의존하는 여러 단계의 워크플로를 만들 수 있습니다.

```tsx
import { useRef } from "react";
import { useStream } from "@langchain/react";

function Chat() {
  const followUps = useRef<string[]>([]);

  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "simple_agent",
    onCreated({ runId }) {
      console.log("Run created:", runId);
      for (const text of followUps.current.splice(0)) {
        void stream.submit({ messages: [{ type: "human", content: text }] });
      }
    },
  });

  const askWithFollowUp = () => {
    followUps.current = ["Give me a simple analogy."];
    void stream.submit({
      messages: [{ type: "human", content: "What is quantum computing?" }],
    });
  };

  return <button onClick={askWithFollowUp}>Ask about quantum computing</button>;
}
```

이 패턴은 자연스럽게 대기열을 채웁니다. 첫 번째 메시지는 즉시 처리되기 시작하고, 후속
메시지는 그 뒤의 대기열에 들어갑니다.

## 새 스레드 시작하기

사용자가 새 대화를 시작하고 싶어 하면 스트림에 전달하는 반응형 `threadId`를 업데이트하세요.
`null`을 전달하면 현재 스레드 바인딩이 해제됩니다. 다음 제출은 새 스레드를 만듭니다. 스레드를
전환하면 이 페이지가 이전 스레드의 대기열에 넣은 메시지가 삭제되고 서버에서 해당 실행이
취소됩니다.

```tsx
function NewThreadButton() {
  const [threadId, setThreadId] = useState<string | null>(null);
  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "simple_agent",
    threadId,
    onThreadId: setThreadId,
  });

  return (
    <button onClick={() => setThreadId(null)}>
      New conversation
    </button>
  );
}
```

## 모범 사례

- **대기열 크기 제한하기**: 대기열 크기에 대한 클라이언트 측의 엄격한 제한은 없지만,
    대기열이 매우 크면 사용자 경험이 나빠질 수 있습니다. 대기열이 합리적인 임계값(예: 10개
    항목)을 넘으면 경고를 표시하는 것을
    고려하세요.
- **대기열 위치 보여 주기**: 사용자가 처리 순서를 알 수 있도록 대기 중인 각 항목에 번호를 매기세요.
- **입력 포커스 유지하기**: 사용자가 다음 메시지를 바로 입력할 수 있도록 제출한 뒤에도 입력 필드의 포커스를 유지하세요.
- **전환에 애니메이션 적용하기**: 항목의 처리가 시작되면 대기열 패널에서 메시지 목록으로 매끄럽게 옮기세요.
- **오류를 적절히 처리하기**: 대기 중인 메시지가 실패하면 이후 대기열 항목을 막지 않고 오류를 드러내세요.
- **빠른 제출 디바운스하기**: 자동화된 제출이나 프로그램을 통한 제출에서는 서버에 부담을 주지 않도록 메시지 사이에 약간의 지연을 추가하세요.
