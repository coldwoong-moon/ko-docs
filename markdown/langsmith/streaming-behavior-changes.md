<!-- 원문: https://docs.langchain.com/langsmith/streaming-behavior-changes | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스트리밍 동작 변경 사항

Agent Server, LangGraph, LangChain의 스트리밍 수정 사항 가운데 앱이 받는 내용을 바꾸는 것들과, 각 변경을 누가 알아차리게 되는지, 그 변경이 처음 들어간 릴리스를 정리합니다.

[Agent Server](agent-server.md), [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview), [LangChain](https://docs.langchain.com/oss/python/langchain/overview)의 최근 릴리스는 실행 스트림, 스레드 스트림, 스트림 모드의 버그를 수정합니다. 이 가운데 일부는 앱 자체가 바뀌지 않았더라도 앱이 받는 내용을 바꿉니다. 업그레이드한 뒤 스트림이 달라 보이는 이유를 찾을 때 이 페이지를 사용하세요. 각 항목은 무엇이 바뀌었는지, 누가 알아차리는지, 그 변경이 들어간 첫 릴리스가 무엇인지 설명합니다. 새 릴리스가 나올 때마다 해당 변경 사항이 이 페이지에 추가됩니다.

!!! note

    Agent Server 항목에는 해당 변경이 들어간 첫 안정 릴리스를 적습니다. 그 버전의 릴리스 후보에도 rc1부터 변경이 들어 있습니다. 예를 들면 v0.19.0rc1입니다. LangGraph와 LangChain 항목은 그래프가 로컬에서 실행되든 Agent Server에서 실행되든, 해당 패키지 버전 이상을 사용하면 적용됩니다.

## Agent Server

이 변경 사항은 표시된 Agent Server 버전 이상을 실행하는 모든 배포에 적용됩니다. 릴리스별 전체 변경 사항은 [Agent Server 변경 이력](https://docs.langchain.com/langsmith/agent-server-changelog)을 참고하세요.

### 실행 스트림이 `end` 이벤트로 종료

이제 실행 스트림은 `end` 이벤트로 끝납니다. 이 이벤트의 데이터에는 실행 ID와 실행의 최종 상태가 들어 있습니다. 상태는 `success`(실행이 인터럽트에서 멈춘 경우도 포함), `error`, `timeout`, `interrupted`(취소됨), 또는 상태 비저장 실행의 경우 `rollback`입니다. `POST /threads/{thread_id}/runs/stream`, `POST /runs/stream`, `GET /threads/{thread_id}/runs/{run_id}/stream`이 모두 이 이벤트를 보냅니다. 스레드 스트림은 보내지 않습니다.

- **알아차리는 대상**: 직접 또는 SDK를 통해 실행 스트림 청크를 읽는 코드는 마지막에 이벤트가 `end`인 청크를 하나 더 받습니다. Python SDK의 `version="v2"` 스트림 형식에서는 이 청크가 빠집니다. 마지막 청크를 실행 결과로 삼거나 마지막 청크가 `error` 이벤트인지 확인하는 코드는 `end`를 건너뛰어야 합니다.
- **첫 릴리스**: Agent Server v0.19.0. [JS 개발 서버](cli.md#dev)는 `@langchain/langgraph-cli` 1.6.0부터 `end`를 보냅니다.

### 종료된 실행에 조인하면 그 결과를 보고

실행이 끝난 뒤에 조인하거나 시작 전에 취소된 실행을 기다리는 클라이언트가 이제 실행이 어떻게 끝났는지 알 수 있습니다. 취소된 실행, 그리고 실패했거나 시간이 초과된 실행 가운데 아직 스레드의 최신 실행인 것에 적용됩니다. 이때 실행 스트림 조인은 실행 중에 조인했을 때 받는 것과 같은 `error` 이벤트로 끝납니다. `/join`과 `/wait` 라우트는 그 오류를 `__error__`로 반환하며, 대기 중인 실행을 `wait=true`로 취소할 때도 마찬가지입니다. 취소된 실행의 오류는 `UserInterrupt`입니다. 이전에는 조인 스트림이 이벤트 없이 닫혔고, `/join`은 취소된 실행의 부분 값을 반환했습니다. 대기 중에 취소된 실행을 기다리면 `{}`가 반환되었습니다.

- **알아차리는 대상**: 이미 끝났을 수도 있는 실행에 조인하거나 그 실행을 기다리는 앱입니다. 실행 도중 페이지를 새로 고치는 클라이언트가 그 예입니다. 빈 스트림이나 빈 결과를 성공으로 해석하던 코드는 이제 이런 실행에서 오류를 받습니다.
- **첫 릴리스**: Agent Server v0.19.0.

### 스레드 스트림이 응답된 인터럽트를 알림

일부 실행은 [인터럽트 ID를 재개 값에](https://docs.langchain.com/oss/python/langgraph/interrupts#handling-multiple-interrupts) 매핑하는 `Command`로 재개됩니다. 이런 실행에서 스레드 스트림은 이제 실행의 `metadata` 이벤트 바로 뒤에 `interrupts` 이벤트를 보냅니다. 이 이벤트의 데이터에는 실행 ID가 들어 있고, `answered` 아래에는 그 실행이 응답하는 인터럽트의 ID가 들어 있습니다. 스레드를 지켜보는 다른 클라이언트는 이를 이용해 해당 인터럽트의 표시를 중단할 수 있습니다. 스레드 스트림은 기본 모드인 `run_modes`와 `lifecycle` 모드에서 이 이벤트를 보냅니다. 실행 스트림과 조인에는 이 이벤트가 전달되지 않습니다.

- **알아차리는 대상**: [스레드 스트림](streaming.md#stream-a-thread)을 읽으면서 모르는 이벤트 이름에 오류를 발생시키는 클라이언트입니다.
- **첫 릴리스**: Agent Server v0.19.0.

### values와 updates가 출력 스키마를 따름

JS 그래프와, `stream_mode`에 [`events`](streaming.md#stream-events)가 포함된 Python 실행에서 `values`와 `updates` 이벤트는 이제 그래프의 출력 스키마에 있는 키만 전달합니다. JS 그래프에서는 `/runs/wait`도 그 키만 반환합니다. `events` 스트림에서는 루트 그래프의 `on_chain_end` 출력도 출력 스키마를 따릅니다. `events`가 없는 Python 실행은 이미 이렇게 동작했으며, 스레드의 상태는 그대로입니다.

- **알아차리는 대상**: 이 이벤트나 `/runs/wait`에서 출력 스키마 밖의 상태 키를 읽는 앱입니다. 그런 키는 대신 스레드의 상태에서 읽으세요. 출력 스키마에서 `messages`가 빠진 JS 그래프는 `messages` 스트림 모드에서 `messages/complete`도 더 이상 받지 않습니다. 토큰은 계속 `messages/partial`로 도착합니다.
- **첫 릴리스**: Agent Server v0.19.0.

### Redis가 모든 실행의 스트림 이벤트를 보관

이제 배포는 모든 실행의 스트림 이벤트를 [`RESUMABLE_STREAM_TTL_SECONDS`](https://docs.langchain.com/langsmith/env-var-cloud#resumable_stream_ttl_seconds) 동안 Redis에 저장합니다. 기본값은 120초입니다. 이전에는 [`FF_OPTIMIZED_STREAMING`](https://docs.langchain.com/langsmith/env-var-cloud#ff_optimized_streaming)을 `true`로 설정하지 않는 한 `stream_resumable=True`로 만든 실행만 이벤트를 보관했습니다. 이제 클라이언트는 `Last-Event-ID`로 어떤 실행에든 다시 조인할 수 있으며, `Last-Event-ID: -`로 연 스레드 스트림은 아직 그 기간 안에 있는 모든 실행을 다시 재생합니다.

- **알아차리는 대상**: [스트림을 재개하는](streaming.md#resume-from-last-event) 앱은 이제 재개 가능으로 만들지 않은 실행의 이벤트도 받습니다. 셀프 호스팅 배포는 이 이벤트를 저장할 Redis 메모리가 더 필요합니다. 크기를 산정하려면 [스트리밍용 Redis 메모리 크기 산정](https://docs.langchain.com/langsmith/agent-server-scale#size-redis-memory-for-streaming)을 참고하세요.
- **첫 릴리스**: Agent Server v0.19.0.

### 실행 조인이 형식이 잘못된 `Last-Event-ID`를 거부

`Last-Event-ID` 헤더의 형식이 잘못된 실행 조인, 즉 `GET /threads/{thread_id}/runs/{run_id}/stream`은 스레드 스트림이 이미 그랬던 것처럼 이제 422 응답을 받습니다. 이전에는 조인이 200 응답으로 답한 뒤 `error` 이벤트로 스트림을 끝냈습니다. 또한 실행 조인과 스레드 스트림은 클라이언트에 전달될 이벤트가 누락되었을 수 있을 때 `gap` 이벤트를 보냅니다. 예를 들어 저장된 가장 오래된 이벤트보다 더 오래된 `Last-Event-ID`를 보내면 이 이벤트를 받습니다.

- **알아차리는 대상**: 저장해 두었거나 직접 만든 `Last-Event-ID`로 실행 스트림을 재개하는 클라이언트입니다. 이제 형식이 잘못된 ID는 스트림이 아니라 요청을 실패시킵니다.
- **첫 릴리스**: Agent Server v0.19.0.

### Redis 때문에 끊긴 스트림이 오류 이벤트 없이 종료

실행 스트림이나 스레드 스트림이 읽고 있는 연결을 Redis가 끊으면, 서버는 이제 `error` 이벤트 없이 응답을 끝냅니다. 그러면 LangGraph SDK가 `Last-Event-ID`로 다시 연결합니다. 스레드 스트림도 이제 `Location` 헤더를 보내므로 다시 연결됩니다. 이전에는 실행이 계속되는데도 이런 스트림이 `error` 이벤트로 끝나거나, Redis Pub/Sub을 쓰는 경우에는 이벤트가 누락된 채 계속되었습니다.

- **알아차리는 대상**: SDK 없이 SSE 응답을 읽는 클라이언트로, 스스로 다시 연결해야 합니다. 또한 [`FF_OPTIMIZED_STREAMING`](https://docs.langchain.com/langsmith/env-var-cloud#ff_optimized_streaming)을 `false`로 설정해 Redis Pub/Sub으로 스트림을 읽으면서 [IAM 인증](https://docs.langchain.com/langsmith/configure-iam-auth)으로 Amazon ElastiCache를 사용하는 배포입니다. ElastiCache는 이런 연결을 12시간 뒤에 닫으므로, 열려 있는 스레드 스트림이 12시간마다 끝나고 다시 연결됩니다. Starlette의 `BaseHTTPMiddleware`로 만든 [사용자 지정 미들웨어](custom-middleware.md)가 있는 배포는 여전히 `error` 이벤트를 보냅니다.
- **첫 릴리스**: Agent Server v0.19.0.

### 시간이 초과된 실행이 오류 이벤트로 종료

[`BG_JOB_TIMEOUT_SECS`](https://docs.langchain.com/langsmith/env-var-cloud#bg_job_timeout_secs)를 초과한 실행은 이제 실패한 실행과 같은 `error` 이벤트로 스트림을 끝내며, 이 이벤트에는 `TimeoutError`가 담깁니다. 이전에는 실행이 성공한 것처럼 스트림이 끝났습니다.

- **알아차리는 대상**: 백그라운드 실행 제한 시간(기본값 24시간)에 도달하는 실행이 있는 앱입니다. 이제 이런 실행에서 클라이언트가 오류를 받습니다.
- **첫 릴리스**: Agent Server v0.18.0.

## LangGraph

### 태스크 토큰이 호출한 그래프의 것으로 스트리밍

Python에서 [`@task`](https://docs.langchain.com/oss/python/langgraph/functional-api#task) 안에서 호출한 모델이나 도구의 `messages`와 `tools` 이벤트는 이제 그 태스크를 호출한 그래프에 속합니다. `subgraphs=True` 없이도 스트리밍되므로 Functional API 에이전트의 `messages` 스트림에 토큰이 실립니다. `subgraphs=True`를 사용하면 네임스페이스가 `("workflow:<task_id>",)` 같은 호출 노드의 네임스페이스에서 그래프 자체의 네임스페이스로 바뀌며, 루트에서는 `()`입니다.

- **알아차리는 대상**: 노드나 엔트리포인트가 태스크를 호출하는 그래프를 스트리밍하면서 `messages`나 `tools` 이벤트를 네임스페이스로 분기하는 앱입니다. 이전에는 이런 이벤트가 `subgraphs=True`일 때만 호출 노드의 네임스페이스로 도착했습니다.
- **첫 릴리스**: `langgraph` 1.2.19.

### LangGraph.js 이벤트가 해당 그래프의 네임스페이스를 전달

LangGraph.js에서 `messages`와 `tools` 이벤트는 이제 자신을 실행한 그래프의 네임스페이스를 전달합니다. 더 이상 호출한 노드의 세그먼트로 끝나지 않습니다. 루트 토큰의 네임스페이스는 `["model:<task_id>"]` 같은 값이 아니라 `[]`입니다. 서브그래프를 켜면 Agent Server는 이를 `messages|model:<task_id>`가 아니라 `messages` 이벤트로 스트리밍합니다. `subgraphs: true`가 없으면 서브그래프 안의 이벤트는 더 이상 스트리밍되지 않지만, 서브그래프 노드가 반환한 메시지는 노드가 끝날 때 여전히 통째로 스트리밍됩니다. `task()` 안에서 호출한 모델이나 도구의 이벤트는 호출한 그래프 자체의 것으로 스트리밍됩니다.

- **알아차리는 대상**: JS 그래프가 있고 `messages`나 `tools` 이벤트의 네임스페이스나 이벤트 이름을 읽는 앱입니다. 서브그래프의 토큰을 스트리밍되는 대로 보여 주는 앱은 Python 그래프에서 이미 그랬던 것처럼, 이제 실행을 시작할 때 `streamSubgraphs: true`가 필요합니다.
- **첫 릴리스**: `@langchain/langgraph` 1.6.0.

## LangChain

### 미들웨어의 모델 호출이 messages와 events 스트림에서 제외

[`SummarizationMiddleware`](https://docs.langchain.com/oss/python/langchain/middleware/built-in#summarization), [`LLMToolSelectorMiddleware`](https://docs.langchain.com/oss/python/langchain/middleware/built-in#llm-tool-selector), [`LLMToolEmulator`](https://docs.langchain.com/oss/python/langchain/middleware/built-in#llm-tool-emulator)는 요약을 작성하거나 도구를 고르거나 도구 결과를 에뮬레이션하려고 자체적으로 모델을 호출합니다. 이런 호출에는 이제 [`nostream`](https://docs.langchain.com/oss/python/langgraph/streaming#omit-messages-from-the-stream) 태그가 붙으므로, 토큰이 에이전트가 작성한 것처럼 `stream_mode="messages"`에 나타나지 않습니다. Agent Server도 `messages` 모드가 이미 그랬던 것처럼 `nostream` 태그가 붙은 실행을 이제 `events` 스트림 모드에서 제외합니다. JS 그래프에서는 `langsmith:nostream`에 대해서도 똑같이 처리합니다. 이런 호출은 여전히 LangSmith 트레이스에 나타나며, `astream_events`를 직접 호출할 때도 나타납니다.

- **알아차리는 대상**: 이런 토큰을 보여 주던 채팅 UI와, 예를 들어 진행 중인 요약 단계를 보여 주려고 스트림에서 이 토큰을 읽던 앱입니다. Agent Server에서 `events`를 스트리밍하는 앱은 `nostream` 태그를 붙인 자체 호출도 더 이상 볼 수 없습니다. LangChain.js는 `langchain` npm 패키지 1.5.6부터 이런 호출을 `messages` 스트림에서 제외해 왔습니다. JS 개발 서버는 `@langchain/langgraph-cli` 1.8.0부터 이를 `events` 스트림 모드에서 제외합니다.
- **첫 릴리스**: `messages` 스트림 모드는 `langchain` 1.4.10, `events` 스트림 모드는 Agent Server v0.18.0.

## JS 개발 서버

### 사용 중인 스레드의 실행이 큐에서 대기

`npx @langchain/langgraph-cli dev`로 시작한 JS 개발 서버에서 사용 중인 스레드에 만든 실행은 이제 큐에서 기다립니다. 요청에 `multitask_strategy`를 설정하지 않았을 때 적용되며, Agent Server의 기본값인 [`enqueue`](double-texting.md#enqueue-default)와 일치합니다. 이전에는 서버가 422 응답으로 실행을 거부했습니다.

- **알아차리는 대상**: 스레드가 아직 다른 실행을 처리하는 동안 실행을 만드는 로컬 앱과 테스트입니다. 이전 동작을 유지하려면 `multitask_strategy`를 `reject`로 설정하세요.
- **첫 릴리스**: `@langchain/langgraph-cli` 1.5.7. 이 버전은 `@langchain/langgraph-api` 1.5.7을 실행합니다.

## 함께 보기

- [스트리밍 API](streaming.md)
- [Agent Server 변경 이력](https://docs.langchain.com/langsmith/agent-server-changelog)
- [LangGraph 스트리밍](https://docs.langchain.com/oss/python/langgraph/streaming)
