<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/time-travel | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 시간 여행

대화 이력의 모든 체크포인트를 살펴보고, 이동하고, 그 지점에서 재개합니다

[체크포인트](https://docs.langchain.com/oss/python/langgraph/persistence#checkpoints)는 LangGraph 에이전트 상태의 저장된 스냅샷입니다. 시간 여행을 사용하면
체크포인트를 살펴보고 그 저장된 상태에서 실행을 계속해 다른 경로를 탐색할 수
있습니다.

[대화형 예제(원문 페이지): time-travel](https://docs.langchain.com/oss/python/langchain/frontend/time-travel)

!!! note

    이 기능에는 [LangGraph Agent Server](https://docs.langchain.com/oss/python/langgraph/local-server)가 필요합니다. 이 패턴을 사용하려면 `langgraph dev`로 에이전트를 로컬에서 실행하거나 [LangSmith에 배포](https://docs.langchain.com/langsmith/deploy-overview)하세요.

## 체크포인트의 작동 방식

LangGraph는 슈퍼스텝 경계에서 에이전트 상태를 저장합니다. 같은 슈퍼스텝에서 병렬로 실행되는
노드는 체크포인트 경계를 공유합니다. 저장된 각 상태는 다음을 담는 [ThreadState](https://reference.langchain.com/javascript/langchain-langgraph-sdk/index/ThreadState)
객체입니다.

- **checkpoint**: ID와 네임스페이스를 포함한 체크포인트 식별자.
- **created_at**: 스냅샷이 만들어진 시각.
- **parent_checkpoint**: 이 경로의 이전 체크포인트.
- **values**: 이 지점의 전체 에이전트 상태(메시지, 사용자 지정 키).
- **tasks**: 다음에 실행되도록 예약된 그래프 노드.
- **next**: 실행 계획에서 다가올 노드의 이름.

이력에는 하나의 선형적인 대화가 아니라 여러 실행 경로가 들어 있을 수 있습니다.
`getHistory()`는 체크포인트를 최신순으로 반환하며 기본 제한은 10개입니다. 인접한 항목을 부모와
자식으로 취급하지 말고 `parent_checkpoint`를 사용해 조상 관계를 따라가세요. 아래 예제는
반환된 이력 페이지를 표시합니다.

## `useStream` 설정하기

에이전트의 스트림을 만든 다음, LangGraph 클라이언트에서 활성 스레드의 체크포인트 이력을
명시적으로 가져옵니다. 체크포인트에서 재개할 때는 `forkFrom: checkpointId`를
사용합니다.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";
import { useEffect, useState } from "react";

const AGENT_URL = "http://localhost:2024";

export function TimeTravelChat() {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [history, setHistory] = useState<ThreadState[]>([]);
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "time_travel",
    threadId,
    onThreadId: setThreadId,
  });

  useEffect(() => {
    if (!threadId || stream.isLoading) return;
    stream.client.threads.getHistory(threadId).then(setHistory);
  }, [stream.client, threadId, stream.isLoading]);

  function resumeFrom(cp: ThreadState) {
    if (!cp.checkpoint.checkpoint_id) return;
    stream.submit(undefined, {
      forkFrom: cp.checkpoint.checkpoint_id,
    });
  }

  return (
    <div className="flex h-screen">
      <ChatPanel messages={stream.messages} />
      <TimelineSidebar history={history} onSelect={resumeFrom} />
    </div>
  );
}
```

## 체크포인트 타임라인 만들기

타임라인 사이드바는 모든 체크포인트를 클릭할 수 있는 항목으로 보여 줍니다. 각 항목은 예약된
노드와 그 지점에 있던 메시지 수를 표시합니다. `tasks`는 체크포인트를 만든 노드가 아니라 다음
스텝의 작업을 설명합니다. 병렬 작업을 포함해 예약된 모든 노드에 레이블을 붙이려면 `next`를
사용하세요.

```tsx
function TimelineSidebar({
  history,
  onSelect,
}: {
  history: ThreadState[];
  onSelect: (cp: ThreadState) => void;
}) {
  return (
    <aside className="w-80 overflow-y-auto border-l bg-gray-50 p-4">
      <h2 className="mb-4 text-sm font-semibold uppercase text-gray-500">
        Checkpoint Timeline
      </h2>
      <div className="space-y-2">
        {history.map((cp, i) => {
          const nextNodes = cp.next?.join(", ") || "Complete";
          const msgCount = (cp.values?.messages as unknown[])?.length ?? 0;

          return (
            <button
              key={cp.checkpoint.checkpoint_id}
              onClick={() => onSelect(cp)}
              className="w-full rounded-lg border bg-white p-3 text-left
                         hover:border-blue-400 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">#{i + 1}</span>
                <NodeBadge name={nextNodes} />
              </div>
              <p className="mt-1 text-sm font-medium">Next: {nextNodes}</p>
              <p className="text-xs text-gray-500">
                {msgCount} message{msgCount !== 1 ? "s" : ""}
              </p>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
```

## 체크포인트 상태 살펴보기

체크포인트를 클릭하면 그 지점의 전체 상태를 보여 주어야 합니다. JSON 뷰어를 사용하면 에이전트가
무엇을 알고 무엇을 결정했는지 개발자가 완전히 파악할 수 있습니다.

```tsx
function CheckpointInspector({ checkpoint }: { checkpoint: ThreadState }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">
          Checkpoint {checkpoint.checkpoint.checkpoint_id?.slice(0, 8)}...
        </h3>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm text-blue-600 hover:underline"
        >
          {expanded ? "Collapse" : "Expand"} state
        </button>
      </div>

      <div className="mt-2 space-y-1 text-sm">
        <p>
          <strong>Next:</strong>{" "}
          {checkpoint.next?.join(", ") || "—"}
        </p>
        <p>
          <strong>Messages:</strong>{" "}
          {(checkpoint.values?.messages as unknown[])?.length ?? 0}
        </p>
      </div>

      {expanded && (
        <div className="mt-3 max-h-96 overflow-auto rounded bg-gray-900 p-3">
          <pre className="text-xs text-gray-200">
            {JSON.stringify(checkpoint.values, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
```

!!! tip

    프로덕션 UI에서는 원시 `JSON.stringify` 대신 접을 수 있는 노드가 있는 제대로 된 JSON 뷰어
    컴포넌트를 사용하는 것을 고려하세요. `react-json-view`나 `react-json-tree` 같은 라이브러리는
    훨씬 나은 탐색 경험을
    제공합니다.

## 체크포인트에서 재개하기

시간 여행의 핵심은 **이전의 어떤 체크포인트에서든 실행을 재개**할 수 있다는 것입니다. 사용자가
체크포인트를 선택하면 `undefined` 입력으로 `submit`을 호출하고 체크포인트 ID를 `forkFrom`으로
전달합니다.

```ts
const checkpointId = selectedCheckpoint.checkpoint.checkpoint_id;
if (checkpointId) {
  stream.submit(undefined, { forkFrom: checkpointId });
}
```

SDK는 `undefined`나 `null` 입력을 `null`로 보내며, 이는 새 입력을 제공하지 않고 선택한
체크포인트에서 계속합니다. 빈 객체(`{}`)는 새 입력이므로 같은 계속 신호가 아닙니다.
체크포인트에 다음 노드가 없으면 재생할 대기 중인 작업이 없습니다.

새 실행은 같은 스레드에 다른 경로를 만듭니다. UI는 그 경로를 표시하고, 원래 체크포인트는
이력에서 계속 사용할 수 있습니다.

!!! warning

    체크포인트를 재생하면 이후의 도구와 API 호출이 다시 실행될 수 있습니다. 보낸 메시지나
    데이터베이스 쓰기 같은 이전의 외부 효과를 되돌리지는 않습니다. 실행을 재생하기 전에 그 효과를
    확인하세요.

## SplitView 레이아웃

시간 여행은 왼쪽에 메인 채팅, 오른쪽에 타임라인이 있는 분할 레이아웃에서 가장 잘
작동합니다.

```tsx
function TimeTravelLayout() {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [history, setHistory] = useState<ThreadState[]>([]);
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "time_travel",
    threadId,
    onThreadId: setThreadId,
  });

  const [selectedCheckpoint, setSelectedCheckpoint] =
    useState<ThreadState | null>(null);

  useEffect(() => {
    if (!threadId || stream.isLoading) return;
    stream.client.threads.getHistory(threadId).then(setHistory);
  }, [stream.client, threadId, stream.isLoading]);

  return (
    <div className="flex h-screen">
      {/* Main chat area */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl space-y-4">
          {stream.messages.map((msg) => (
            <Message key={msg.id} message={msg} />
          ))}
        </div>
        <ChatInput
          onSubmit={(text) =>
            stream.submit({ messages: [{ type: "human", content: text }] })
          }
          isLoading={stream.isLoading}
        />
      </main>

      {/* Timeline sidebar */}
      <aside className="w-96 overflow-y-auto border-l bg-gray-50">
        <TimelineSidebar
          history={history}
          selected={selectedCheckpoint}
          onSelect={setSelectedCheckpoint}
          onResume={(cp) => {
            if (!cp.checkpoint.checkpoint_id) return;
            stream.submit(undefined, {
              forkFrom: cp.checkpoint.checkpoint_id,
            });
          }}
        />
        {selectedCheckpoint && (
          <CheckpointInspector checkpoint={selectedCheckpoint} />
        )}
      </aside>
    </div>
  );
}
```

## 체크포인트 메타데이터 추출하기

원시 체크포인트 데이터를 타임라인에 표시하기 좋은 항목으로 변환합니다.

```ts
function formatCheckpoints(history: ThreadState[]) {
  return history.map((cp, index) => ({
    index,
    id: cp.checkpoint?.checkpoint_id,
    nextLabel: cp.next?.join(", ") || "Complete",
    messageCount: (cp.values?.messages as unknown[])?.length ?? 0,
    hasInterrupts: cp.tasks?.some((t) => t.interrupts?.length) ?? false,
    nextNodes: cp.next ?? [],
  }));
}
```

이렇게 하면 원시 ID 대신 의미 있는 레이블로 타임라인 항목을 쉽게 렌더링할 수
있습니다.

## 사용 사례

시간 여행은 여러 시나리오에서 매우 유용합니다.

- **에이전트 동작 디버깅**: 에이전트의 결정을 단계별로 따라가며 특정 경로를 선택한 이유를
    이해합니다
- **다른 경로 시도하기**: 원래 체크포인트를 삭제하지 않고 이전에 저장된 상태에서
    계속합니다
- **대안 탐색**: 대화 중간의 체크포인트에서 포크해 다른 입력이 결과를 어떻게 바꾸는지
    확인합니다
- **감사**: 규정 준수, 품질 보증, 사고 후 분석을 위해 에이전트 동작의 전체 이력을
    검토합니다
- **교육**: 에이전트의 실행을 단계별로 살펴보며 여러 단계의 추론이 작동하는 방식을
    설명합니다

!!! info

    시간 여행은 [휴먼 인 더 루프](human-in-the-loop.md) 패턴과 함께 사용할 때 특히 강력합니다. 사람 검토자가
    인터럽트에서 에이전트의 동작을 거부하면, 동작이 수행되기 전의 체크포인트에서 재개해 수정
    입력을 제공할 수 있습니다.

## 타임라인에서 인터럽트 처리하기

인터럽트(휴먼 인 더 루프 일시 정지)가 있는 체크포인트는 시각적으로 특별하게 다룰 만합니다.
에이전트가 멈추고 사람의 입력을 기다린 순간을 나타내기
때문입니다.

```tsx
function TimelineEntry({
  checkpoint,
  index,
}: {
  checkpoint: ThreadState;
  index: number;
}) {
  const hasInterrupt = checkpoint.tasks?.some(
    (t) => t.interrupts && t.interrupts.length > 0
  );

  return (
    <div
      className={`rounded-lg border p-3 ${
        hasInterrupt
          ? "border-amber-300 bg-amber-50"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">#{index + 1}</span>
        {hasInterrupt && (
          <span className="rounded bg-amber-200 px-1.5 py-0.5 text-xs font-medium text-amber-800">
            Interrupt
          </span>
        )}
      </div>
      <p className="mt-1 text-sm font-medium">
        Next: {checkpoint.next?.join(", ") || "Complete"}
      </p>
    </div>
  );
}
```

## 모범 사례

- **이력을 지연해서 불러오기**: 체크포인트가 수백 개 있는 스레드에서는 UI의 응답성을
    유지하도록 페이지로 나누거나 가장 최근 N개 항목만 불러오세요.
- **의미 있는 레이블 보여 주기**: 원시 체크포인트 ID 대신 예약된 다음 노드와 메시지 수를
    표시하세요. 사용자에게 필요한 것은 UUID가 아니라 맥락입니다.
- **재개하기 전에 확인하기**: 특히 이후 노드에 외부 효과가 있으면 다른 경로를 시작하기 전에
    확인 대화 상자를 표시하세요.
- **현재 체크포인트 강조하기**: 어떤 체크포인트가 대화의 현재 상태에 해당하는지 시각적으로
    분명하게 하세요.
- **키보드 탐색 지원하기**: 고급 사용자는 화살표 키로 체크포인트를 차례로 이동하고 싶어
    합니다. 매끄러운 디버깅 경험을 위해 타임라인에 키보드 핸들러를
    추가하세요.
- **체크포인트 사이의 상태 비교하기**: 고급 사용자에게 연속된 두 체크포인트 사이에서 무엇이
    바뀌었는지 보여 주면 에이전트의 상태가 각 스텝에서 정확히 어떻게 변화했는지 드러낼 수
    있습니다.
