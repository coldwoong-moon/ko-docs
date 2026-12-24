<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/branching-chat | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 채팅 분기하기

체크포인트에서 포크해 메시지를 편집하고 응답을 다시 생성합니다

AI 에이전트와의 대화는 선형적인 경우가 드뭅니다. 질문을 바꿔 말하거나, 마음에 들지 않는
응답을 다시 생성하거나, 체크포인트 이력을 잃지 않고 다른 대화 경로를 탐색하고 싶을 수
있습니다. 채팅 분기는 LangGraph 체크포인트를 포크 지점으로 사용합니다. 편집하거나 다시
생성할 때마다 선택한 메시지의 부모 체크포인트에서 새 실행을 제출합니다.

[대화형 예제(원문 페이지): branching-chat](https://docs.langchain.com/oss/python/langchain/frontend/branching-chat)

!!! note

    이 기능에는 [LangGraph Agent Server](https://docs.langchain.com/oss/python/langgraph/local-server)가 필요합니다. 이 패턴을 사용하려면 `langgraph dev`로 에이전트를 로컬에서 실행하거나 [LangSmith에 배포](https://docs.langchain.com/langsmith/deploy-overview)하세요.

## 채팅 분기란?

채팅 분기는 대화를 평평한 목록이 아니라 체크포인트가 있는 타임라인으로 다룹니다. 각
메시지에는 그 메시지가 만들어지기 전의 체크포인트를 가리키는 메타데이터가 있습니다.
메시지를 편집하거나 응답을 다시 생성하면 그 체크포인트에서 새 실행을 제출합니다.

주요 기능은 다음과 같습니다.

- **모든 사용자 메시지 편집:** 이전 프롬프트를 다시 작성하고 그 지점부터 에이전트를 다시 실행합니다
- **모든 AI 응답 다시 생성:** 같은 입력에 대해 다른 답을 만들도록 에이전트에 요청합니다
- **이력 살펴보기:** 분기 타임라인이 필요할 때 LangGraph 클라이언트로 체크포인트를 불러옵니다

## 스트림 메타데이터 설정하기

메시지에는 루트 스트림을 사용하고, 각 메시지를 렌더링하는 컴포넌트에서 메시지별 체크포인트
메타데이터를 읽습니다. 메타데이터에는 포크할 부모 체크포인트 ID가 포함됩니다.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";

const AGENT_URL = "http://localhost:2024";

export function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "simple_agent",
  });

  return (
    <div>
      {stream.messages.map((msg) => (
        <MessageWithForkControls key={msg.id} stream={stream} message={msg} />
      ))}
    </div>
  );
}
```

## 메시지 메타데이터 이해하기

`useMessageMetadata(stream, messageId)` 헬퍼는 메시지 하나의 [MessageMetadata](https://reference.langchain.com/javascript/langchain-react/MessageMetadata)를
반환합니다. 메타데이터의 범위가 해당 메시지 ID로 유지되도록 각 메시지를 렌더링하는
컴포넌트에서 사용하세요.

```tsx
import type { BaseMessage } from "langchain";
import { useState } from "react";
import { useMessageMetadata, useStream, type AnyStream } from "@langchain/react";

function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "simple_agent",
  });

  return stream.messages.map((message) => (
    <MessageWithForkControls
      key={message.id}
      stream={stream}
      message={message}
    />
  ));
}

function MessageWithForkControls({
  stream,
  message,
}: {
  stream: AnyStream;
  message: BaseMessage;
}) {
  const metadata = useMessageMetadata(stream, message.id);
  const checkpointId = metadata?.parentCheckpointId;
  const [editedText, setEditedText] = useState(message.text);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!checkpointId) return;

        stream.submit(
          { messages: [{ type: "human", content: editedText }] },
          { forkFrom: checkpointId }
        );
      }}
    >
      <textarea
        value={editedText}
        onChange={(event) => setEditedText(event.target.value)}
      />
      <button disabled={!checkpointId || editedText === message.text}>
        Submit edited branch
      </button>
    </form>
  );
}
```

`parentCheckpointId`는 메시지가 처음 나타나기 바로 전의 체크포인트입니다.
편집하고 다시 생성할 때 포크 지점으로 사용하세요.

컴포넌트가 `parentCheckpointId`를 읽으면 `useMessageMetadata`는 스트리밍 중인 실행이
없을 때마다 스레드의 이력에서 포크 지점을 읽습니다. 따라서 다음과 같습니다.

- 아직 스트리밍 중인 메시지에는 `parentCheckpointId`가 없습니다.
- 약 500스텝보다 더 이전의 메시지에는 제공되지 않습니다.
- 클릭 핸들러에서 처음 읽으면 그때 읽기가 시작되므로 그 클릭에서는 값을 얻지
    못합니다.

위 예제처럼 렌더링하는 동안 `parentCheckpointId`를 읽고, 값이 없는 동안에는 편집 또는
다시 생성 컨트롤을 비활성화하세요.

## 메시지 편집하기

사용자 메시지를 편집하고 대화를 포크하는 방법은 다음과 같습니다.

1. 메시지의 메타데이터에서 `parentCheckpointId`를 가져옵니다
2. `forkFrom: checkpointId`와 함께 편집한 메시지를 제출합니다
3. 에이전트가 그 지점부터 다시 실행됩니다

```ts
function handleEdit(
  stream: AnyStream,
  metadata: MessageMetadata | undefined,
  newText: string
) {
  if (!metadata?.parentCheckpointId) return;

  stream.submit(
    {
      messages: [{ type: "human", content: newText }],
    },
    { forkFrom: metadata.parentCheckpointId }
  );
}
```

편집한 뒤에는 다음과 같이 됩니다.

- 에이전트가 업데이트된 메시지로 포크 지점부터 다시 실행됩니다
- 원래 경로는 스레드 이력에서 계속 사용할 수 있습니다

## 응답 다시 생성하기

입력을 바꾸지 않고 AI 응답을 다시 생성하는 방법은 다음과 같습니다.

1. AI 메시지의 메타데이터에서 `parentCheckpointId`를 가져옵니다
2. `undefined` 입력과 `forkFrom: checkpointId`로 제출합니다
3. 에이전트가 그 지점부터 새 응답을 만듭니다

```ts
function handleRegenerate(
  stream: AnyStream,
  metadata: MessageMetadata | undefined
) {
  if (!metadata?.parentCheckpointId) return;

  stream.submit(undefined, {
    forkFrom: metadata.parentCheckpointId,
  });
}
```

SDK는 새 입력을 제공하지 않고 체크포인트에서 계속하도록 `undefined` 입력을 `null`로
변환합니다. 반면 빈 객체(`{}`)는 새 입력을 제공합니다.
다시 생성할 때마다 같은 스레드에 새 경로가 만들어집니다.

!!! warning

    다시 생성하면 이후의 도구와 API 호출이 다시 실행될 수 있습니다. 원래 실행의 외부 효과를
    되돌리지는 않습니다. 다시 생성하기 전에 그 효과를 확인하세요.

!!! tip

    다시 생성하기는 비결정적인 에이전트에 유용합니다. LLM 출력은 온도에 따라 달라지므로 같은
    프롬프트로 다시 생성해도 의미 있게 다른 응답이 나오는 경우가 많습니다.

## 분기 전환하기

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)은 스레드의 최신 분기를 보여 줍니다. 편집하거나 다시 생성한 뒤에도
이전 버전은 스레드에 다른 분기로 남습니다. 사용자가 그 분기로 되돌아갈 수 있게 하려면
각 실행 후에 스레드의 이력을 읽고 `@langchain/langgraph-sdk/ui`의 `getBranchContext`로
분기 트리를 만드세요.

```tsx
import { useEffect, useMemo, useState } from "react";
import type { Message, ThreadState } from "@langchain/langgraph-sdk";
import { getBranchContext } from "@langchain/langgraph-sdk/ui";
import type { AnyStream } from "@langchain/react";

type HistoryState = ThreadState<{ messages?: Message[] }>;

function useBranches(stream: AnyStream) {
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("");

  useEffect(() => {
    if (stream.threadId === null || stream.isLoading) return;
    stream.client.threads
      .getHistory<{ messages?: Message[] }>(stream.threadId, { limit: 100 })
      .then(setHistory);
  }, [stream.threadId, stream.isLoading, stream.client]);

  const branchContext = useMemo(
    () => getBranchContext(selectedBranch, history),
    [selectedBranch, history],
  );

  return { history, branchContext, setSelectedBranch };
}
```

`getBranchContext`는 다음을 반환합니다.

- **`threadHead`**: 선택한 분기의 가장 새로운 상태입니다. 이력은 최신순이므로
    스레드의 최신 상태는 `history[0]`입니다.
- **`branchByCheckpoint`**: 각 체크포인트의 `branch`이며, 포크에서는 형제 분기가
    `branchOptions`에 있습니다. 전환하려면 그중 하나를 `setSelectedBranch`에
    전달하세요.

`threadHead`가 `history[0]`이 아니고 스트리밍 중인 실행이 없으면 `stream.messages`
대신 `threadHead.values.messages`의 메시지를 렌더링하세요. 이력에는 메시지가 일반 객체로
들어 있으므로 먼저 `@langchain/core/messages`의 `coerceMessageLikeToMessage`로
변환하세요. `useMessageMetadata`는 스트림이 보여 주는 메시지만 다룹니다. 이전 분기에
있는 메시지는 같은 모듈의 `getMessagesMetadataMap`에서
`firstSeenState.parent_checkpoint.checkpoint_id`로 포크 지점을 읽으세요. 이전 분기를
계속하려면 `forkFrom`을 그 분기의 `threadHead` 체크포인트 ID로 설정해 제출하세요.
`forkFrom` 없이 제출하면 스레드의 최신 체크포인트에서 계속합니다.

## 분기의 내부 작동 방식

LangGraph는 슈퍼스텝 경계에서 상태를 **체크포인트**로 저장합니다. 하나의 슈퍼스텝에서
병렬로 실행되는 노드는 체크포인트 경계를 공유합니다. `forkFrom`으로 제출하면 백엔드는
현재 대화에 덧붙이지 않고 그 지점에서 새 실행 경로를 시작합니다. 결과는 다음과 같은
트리 구조입니다.

```
User: "What is React?"
  └─ AI: "React is a JavaScript library..." (branch A)
  └─ AI: "React is a UI framework..." (branch B, regenerated)

User: "Tell me about hooks" (branch A)
  └─ AI: "Hooks are functions..."

User: "Tell me about JSX" (edited from branch A)
  └─ AI: "JSX is a syntax extension..."
```

각 경로는 체크포인트 저장소에 저장됩니다. 체크포인트에 걸친 별도의 타임라인 뷰를 만들고
싶을 때는 `stream.client.threads.getHistory(threadId)`를 사용하세요. 이력은 최신순이며
기본값은 10개 항목입니다. 조상 관계를 재구성하려면 각 상태의 `parent_checkpoint`를
사용하세요. 목록에서의 위치만으로는 분기를 식별할 수 없습니다.

## 모범 사례

- **메시지 가까이에서 메타데이터 읽기**: 메시지 컨트롤을 렌더링하는 컴포넌트에서
    `useMessageMetadata`를 호출하세요.
- **마우스를 올리면 포크 컨트롤 표시하기**: UI를 깔끔하게 유지하도록 편집 버튼과 다시
    생성 버튼은 마우스를 올렸을 때 나타나야 합니다.
- **필요할 때 이력 새로 고치기**: 타임라인을 렌더링하거나 포크가 완료된 뒤에만
    `client.threads.getHistory()`를 호출하세요.
- **스트리밍 중에는 컨트롤 비활성화하기**: 에이전트가 응답을 스트리밍하는 동안에는
    편집이나 다시 생성을 허용하지 마세요. 이 동작을 활성화하기 전에
    `stream.isLoading`을 확인하세요.
- **취소하면 편집 전 텍스트 유지하기**: 사용자가 편집을 시작했다가 취소하면 텍스트
    영역을 원래 메시지 내용으로 되돌리세요.
- **깊은 체크포인트 트리로 테스트하기**: 자주 편집하고 다시 생성하는 사용자는 많은
    경로를 만들 수 있습니다. 타임라인 렌더링의 성능이 유지되는지 확인하세요.
