<!-- 원문: https://docs.langchain.com/langsmith/serverless-environments | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 서버리스 환경에서 JS 함수 추적하기

!!! note

    이 절은 LangSmith JS SDK 0.2.0 이상을 사용하는 경우에 해당합니다. 서버리스 환경에서 LangChain.js나 LangGraph.js로 추적한다면 [이 안내](trace-with-langchain.md#ensure-all-traces-are-submitted-before-exiting)를 참고하세요.

JavaScript 함수를 추적할 때 LangSmith는 지연 시간이 늘어나지 않도록 기본적으로 백그라운드에서 실행을 추적합니다. 실행 컨텍스트가 갑자기 종료될 수 있는 서버리스 환경에서는 함수가 완료되기 전에 모든 추적 데이터가 제대로 플러시되도록 해야 합니다.

이를 보장하려면 다음 중 하나를 사용합니다.

* `LANGSMITH_TRACING_BACKGROUND`라는 환경 변수를 `"false"`로 설정합니다. 이렇게 하면 추적되는 함수가 추적이 완료될 때까지 기다린 뒤 반환합니다.

    * LangSmith는 LangChain 없이도 사용할 수 있으므로 LangChain.js의 [환경 변수](trace-with-langchain.md#ensure-all-traces-are-submitted-before-exiting)와 이름이 다르다는 점에 유의하세요.

* 추적되는 실행에 사용자 지정 클라이언트를 전달하고 `client.awaitPendingTraceBatches();` 메서드를 `await`합니다.

다음은 [`traceable`](annotate-code.md) 메서드와 함께 `awaitPendingTraceBatches`를 사용하는 예입니다.

```typescript
import { Client } from "langsmith";
import { traceable } from "langsmith/traceable";
const langsmithClient = new Client({});
const tracedFn = traceable(
  async () => {
    return "Some return value";
  },
  {
    client: langsmithClient,
  }
);
const res = await tracedFn();
await langsmithClient.awaitPendingTraceBatches();
```

## 높은 동시성에서의 속도 제한[ ](#rate-limits-at-high-concurrency "Direct link to rate limits at high concurrency")

기본적으로 LangSmith 클라이언트는 추적되는 실행이 진행되는 동안 작업을 묶어 몇 밀리초마다 새 묶음을 보냅니다.

대부분의 상황에서는 잘 동작하지만, 추적되는 함수가 오래 실행되고 동시성이 매우 높으면 전체 요청 수와 관련된 속도 제한에 걸릴 수도 있습니다.

이와 관련된 속도 제한 오류가 발생하면 다음과 같이 클라이언트에 `manualFlushMode: true`를 설정해 볼 수 있습니다.

```typescript
import { Client } from "langsmith";
const langsmithClient = new Client({  manualFlushMode: true,});
const myTracedFunc = traceable(
  async () => {
    // Your logic here...
  },
  { client: langsmithClient }
);
```

그런 다음 서버리스 함수가 종료되기 전에 다음과 같이 `client.flush()`를 직접 호출합니다.

```typescript
try {
  await myTracedFunc();
} finally {
  await langsmithClient.flush();
}
```

이렇게 하면 `.flush()`를 호출할 때까지 실행이 LangSmith UI에 나타나지 않는다는 점에 유의하세요.
