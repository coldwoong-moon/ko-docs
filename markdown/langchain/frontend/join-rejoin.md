<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/join-rejoin | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 스트림 참여 및 재참여

실행 중인 에이전트 스트림에서 연결을 끊고 다시 연결합니다

참여 및 재참여를 사용하면 에이전트를 중지하지 않고 실행 중인 에이전트 스트림에서 연결을 끊었다가 나중에 다시 연결할 수 있습니다. 클라이언트가 없는 동안에도 에이전트는 서버 측에서 계속 실행되며, 연결이 끊긴 바로 그 지점부터 스트림을 이어받습니다.

[대화형 예제(원문 페이지): join-rejoin](https://docs.langchain.com/oss/python/langchain/frontend/join-rejoin)

!!! note

    이 기능에는 [LangGraph Agent Server](https://docs.langchain.com/oss/python/langgraph/local-server)가 필요합니다. 이 패턴을 사용하려면 `langgraph dev`로 에이전트를 로컬에서 실행하거나 [LangSmith에 배포](https://docs.langchain.com/langsmith/deploy-overview)하세요.

## 왜 참여 및 재참여인가?

전통적인 스트리밍 API는 클라이언트와 서버를 강하게 결합합니다. 클라이언트의 연결이 끊어지면 스트림을 잃습니다. 참여 및 재참여는 이 결합을 끊어 여러 중요한 패턴을 가능하게 합니다.

- **네트워크 중단**: 기지국이나 Wi-Fi 네트워크 사이를 이동하는 모바일 사용자가 매끄럽게 재개할 수 있습니다
- **페이지 이동**: 사용자가 채팅 페이지를 떠났다가 나중에 돌아와도 진행 상황을 잃지 않습니다
- **모바일 백그라운드 전환**: OS가 일시 중단한 앱이 포그라운드로 돌아올 때 스트림에 재참여할 수 있습니다
- **오래 실행되는 작업**: 에이전트가 몇 분씩 걸리는 작업(조사, 코드 생성, 데이터 분석)을 수행할 때 사용자가 페이지를 열어 둘 필요가 없습니다
- **여러 기기 사이의 이동**: 휴대폰에서 대화를 시작하고 데스크톱에서 재참여합니다

## 핵심 개념

참여/재참여 패턴은 다음 옵션과 메서드를 사용합니다.

| 메서드 / 옵션 | 목적 |
|---|---|
| `threadId` | 관찰하려는 LangGraph 스레드에 스트림을 바인딩합니다 |
| `onThreadId` | 다시 마운트될 때 재연결할 수 있도록 새로 만들어진 스레드 ID를 저장합니다 |
| `stream.disconnect()` | 에이전트가 서버 측에서 계속 실행되는 동안 클라이언트 측에서 스트림을 떠납니다 |
| `stream.hydrate()` | 스레드를 다시 읽고 실행 중인 실행에 참여합니다 |
| 같은 `threadId`로 다시 마운트 | 페이지 이동이나 새로 고침 후 진행 중인 작업에 다시 연결합니다 |

!!! note

    **참여/재참여에는 `stream.stop()`이 아니라 `stream.disconnect()`를 사용합니다.** 기본적으로 `stream.stop()`은 **활성 실행을 취소합니다**. 클라이언트 연결을 끊는 *동시에* 서버의 실행도 취소합니다. 참여/재참여에서는 자리를 비운 동안에도 에이전트가 계속 처리하도록 `stream.disconnect()`(`stop({ cancel: false })`의 별칭)를 호출하세요.

    앱 코드에서 실행을 명시적으로 취소하려면 `stream.stop()`이나 [`client.runs.cancel`](https://reference.langchain.com/python/langgraph-sdk/_async/runs/RunsClient/cancel)을 사용하세요.

## `useStream` 설정하기

핵심 설정 단계는 `threadId`를 저장하는 것입니다. 컴포넌트가 같은 스레드 ID로 다시
마운트되면 스트림이 스레드의 현재 상태와 진행 중인 실행에 연결됩니다.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";
import { useCallback, useState } from "react";

function Chat() {
  const [connected, setConnected] = useState(true);
  const [threadId, setThreadId] = useState<string | null>(
    () => sessionStorage.getItem("activeThreadId"),
  );

  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "join_rejoin",
    threadId,
    onThreadId(id) {
      setThreadId(id);
      if (id) sessionStorage.setItem("activeThreadId", id);
    },
  });

  const disconnect = useCallback(() => {
    void stream.disconnect();
    setConnected(false);
  }, [stream]);

  const rejoin = useCallback(async () => {
    await stream.hydrate();
    setConnected(true);
  }, [stream]);

  return (
    <div>
      <ConnectionStatus connected={connected} />
      <MessageList messages={stream.messages} />
      <ChatControls
        stream={stream}
        threadId={threadId}
        connected={connected}
        onDisconnect={disconnect}
        onRejoin={rejoin}
      />
    </div>
  );
}
```

## 메시지 제출하기

메시지는 평소처럼 제출합니다. 스레드 ID 바인딩 덕분에 나중에 다시 마운트되어도 같은 대화에
재연결할 수 있습니다.

```ts
stream.submit({ messages: [{ type: "human", content: text }] });
```

## 스트림에서 연결 끊기

실행을 취소하지 않고 스트림을 떠나려면 `stream.disconnect()`를 호출합니다. 에이전트는 서버 측에서 계속 처리합니다.

```ts
await stream.disconnect();
// equivalent to: await stream.stop({ cancel: false })
```

여기서 `stream.stop()`을 사용하지 **마세요**. 기본적으로 서버의 실행을 취소합니다.

`disconnect()`를 호출한 뒤에는 다음과 같이 됩니다.

- `stream.isLoading`이 `false`가 됩니다
- 자체 `connected` 플래그도 `false`가 되어야 합니다
- 이미 표시된 메시지는 남아 있지만, 스텝 도중에 끊긴 응답은 사라집니다
- 에이전트는 서버에서 계속 실행됩니다
- 재참여할 때까지 새 토큰이 스트리밍되지 않습니다

## 스트림에 재참여하기

스레드를 다시 읽고 실행 중인 실행에 참여하려면 `stream.hydrate()`를 호출합니다.

```ts
await stream.hydrate();
setConnected(true);
```

페이지 이동이나 새로 고침 후처럼 저장된 스레드 ID로 마운트되는 컴포넌트도 같은 방식으로
실행 중인 실행에 참여합니다.

재참여한 뒤에는 다음과 같이 됩니다.

- `connected`가 `true`가 됩니다
- 연결이 끊긴 동안 생성된 메시지가 전달됩니다
- 새 스트리밍 메시지가 실시간으로 재개됩니다
- 에이전트가 아직 실행 중이면 `stream.isLoading`이 `true`가 되고, 이미 끝났으면
    최종 상태를 즉시 받습니다

## 모범 사례

- **참여/재참여에는 `disconnect()`, 취소에는 `stop()` 사용하기**: 페이지를 떠나거나 앱을 백그라운드로 보낼 때는 `stream.disconnect()`를 호출해야 합니다. 사용자에게 보이는 "중지"나 "취소" 버튼은 `stream.stop()`(또는 [`client.runs.cancel`](https://reference.langchain.com/python/langgraph-sdk/_async/runs/RunsClient/cancel))을 호출해야 합니다.
- **항상 스레드 ID 저장하기**: 스레드 ID가 없으면 재참여할 수 없습니다. 복원력을 위해 컴포넌트 상태와 영속 저장소를 모두 사용하세요.
- **연결 상태를 명확히 보여 주기**: 사용자는 실시간 업데이트를 받고 있는지 스냅샷을 보고 있는지 항상 알 수 있어야 합니다.
- **가시성이 바뀌면 자동으로 재참여하기**: Page Visibility API를 사용해 사용자가 탭으로 돌아오면 자동으로 재참여하세요.
- **합리적인 타임아웃 설정하기**: 재참여 시도가 너무 오래 걸리면 대신 스레드 이력을 가져오는 것으로 폴백하세요.
- **오래된 스레드 정리하기**: 사용자가 새로 시작하거나 백엔드가 스레드를 사용할 수 없다고 보고하면 저장된 스레드 ID를 제거하세요.
