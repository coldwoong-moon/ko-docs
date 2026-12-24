<!-- 원문: https://docs.langchain.com/langsmith/query-threads | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SDK로 스레드 쿼리하기

LangSmith 에이전트 환경에서 멀티턴 대화 스레드를 프로그래밍 방식으로 가져와 살펴봅니다.

대화형 에이전트나 멀티턴 애플리케이션을 만들고 있다면 LangSmith가 [실행](run-data-format.md)을 [*스레드*](observability-concepts.md#threads)로 자동 그룹화합니다. 스레드를 쿼리하면 전체 대화를 재생하고, 여러 세션에 걸친 에이전트의 동작을 감사하고, 대화 길이와 지연 시간에 대한 분석을 구축하고, [파인튜닝](smithtune.md)과 평가 같은 다운스트림 워크플로에 데이터를 공급할 수 있습니다.

SDK는 스레드를 다루는 두 가지 메서드를 제공합니다.

| 메서드 | 사용 시점 |
|--------|-------------|
| `client.threads.query()` ([Python](https://reference.langchain.com/python/langsmith/resources/threads/threads/AsyncThreadsResource/query), [TypeScript](https://reference.langchain.com/javascript/langsmith/client/Langsmith/Threads/query)) | 에이전트 환경의 스레드를 둘러보고 싶을 때 |
| `client.threads.list_traces()` / `client.threads.listTraces()` ([Python](https://reference.langchain.com/python/langsmith/resources/threads/threads/AsyncThreadsResource/list_traces), [TypeScript](https://reference.langchain.com/javascript/langsmith/client/Langsmith/Threads/listTraces)) | 스레드 ID를 이미 알고 있고 그 트레이스가 필요할 때 |

두 메서드 모두 `project_id`를 받습니다. 아래 예제에서는 이 값을 얻기 위해 [에이전트 환경을 확인](resolve-an-agent.md)합니다. Python에서는 두 메서드 모두 비동기입니다.

!!! note

    에이전트 환경, 실험, 평가자의 스레드를 쿼리하려면 [대상을 확인](resolve-an-agent.md)하고 반환된 `session_id`를 `project_id`로 전달하세요. 대상을 확인하려면 최신 SDK와 LangSmith 버전이 필요하며, BYOC 데이터 플레인에서는 사용할 수 없습니다. 요구 사항과 BYOC 대안은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

!!! note

    이 메서드는 사용 중단된 `list_threads` / `listThreads`와 `read_thread` / `readThread`를 대체합니다. LangSmith Cloud는 2027년 2월 15일에, 셀프 호스팅 LangSmith는 v0.19에서 이들을 제거합니다. 새 메서드에는 `langsmith>=0.10.15`(Python) 또는 `langsmith>=0.8.9`(TypeScript)가 필요하고, 셀프 호스팅 LangSmith에서는 v0.16 이상이 필요합니다. 전체 변경 목록은 [마이그레이션 안내](https://docs.langchain.com/langsmith/smithdb-sdk-migration-threads)를 참고하세요.

## 스레드의 동작 방식

생성하는 각 실행은 메타데이터에 `thread_id`를 담을 수 있습니다. LangSmith는 이를 사용해 실행을 스레드로 그룹화합니다. 백엔드는 `metadata`에서 `thread_id`를 찾습니다(없으면 `session_id`로 대체).

!!! note

    스레드 ID에는 **UUID v7**을 사용하는 것이 좋습니다. UUIDv7에는 타임스탬프가 들어 있어 스레드의 시간 순서가 올바르게 유지됩니다. LangSmith SDK는 uuid7 도우미를 내보냅니다(Python v0.4.43+, JS v0.3.80+).

    - **Python**: `from langsmith import uuid7`
    - **JS/TS**: `import { uuid7 } from 'langsmith'`

[추적 통합](integrations.md)을 사용한다면 실행 메타데이터에 `thread_id`를 전달하세요.

=== "Python"

    ```python
    from langsmith import traceable, uuid7

    THREAD_ID = str(uuid7())

    @traceable(metadata={"thread_id": THREAD_ID})
    def my_agent(user_message: str) -> str:
        ...
    ```

## 에이전트 환경의 스레드 나열하기

`threads.query`는 에이전트 환경에서 볼 수 있는 스레드마다 한 행을 반환합니다. SDK는 커서를 사용해 모든 페이지를 순회합니다.

[루트 실행 조건이 트레이스 접근을 제한](https://docs.langchain.com/langsmith/abac#threads-under-trace-conditions)하면 각 행에는 `thread_id`만 들어 있습니다. 다음 예제에서는 트레이스 접근에 제한이 없다고 가정합니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        # Replace with your agent ID and environment
        project = await client.sessions.resolve(**agent_address("support-agent", "production"))

        async for thread in client.threads.query(project_id=project.session_id):
            print(thread.thread_id)
            print(f"  {thread.count} traces")
            print(f"  last active: {thread.max_start_time}")

    asyncio.run(main())
    ```

```text title="Output"
conv-abc123
  3 traces
  last active: 2026-02-25T10:05:42+00:00
conv-def456
  1 traces
  last active: 2026-02-25T09:30:00+00:00
```

### 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `project_id` | `string` | — | **필수.** 프로젝트 ID. |
| `min_start_time` | `datetime` / ISO `string` | 1일 전 | 이 시각 이후에 시작한 트레이스가 있는 스레드만 포함합니다. 더 오래된 스레드를 보려면 범위를 넓히세요. |
| `max_start_time` | `datetime` / ISO `string` | 현재 | 이 시각 이전에 시작한 트레이스가 있는 스레드만 포함합니다. |
| `filter` | `string` | — | 제한 없는 스레드 목록을 위한 필터 표현식. [LangSmith 트레이스 쿼리 구문](trace-query-syntax.md)을 사용합니다. [루트 실행 조건이 트레이스 접근을 제한](https://docs.langchain.com/langsmith/abac#threads-under-trace-conditions)하면 지원되지 않습니다. |
| `trace_filter` | `string` | — | 루트 실행이 이 표현식(예: `status:error`)과 일치하는 트레이스가 하나 이상 있는 스레드만 반환합니다. 조건이 적용된 스레드 목록에서 지원됩니다. |
| `page_size` | `int` | — | 페이지당 스레드 수. |
| `cursor` | `string` | — | 직접 페이지를 넘길 때 사용하는 다음 페이지의 커서. |

### 반환 값

`Thread` 객체의 비동기 이터레이터입니다. 트레이스 접근에 제한이 없으면 다음 필드가 포함됩니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `thread_id` | `string` | 스레드 식별자. |
| `count` | `int` | 이 스레드의 트레이스 수. |
| `min_start_time` | `datetime` (Python) / `string` (TypeScript) | 가장 이른 트레이스의 타임스탬프. |
| `max_start_time` | `datetime` (Python) / `string` (TypeScript) | 가장 최근 트레이스의 타임스탬프. |
| `first_trace_id`, `last_trace_id` | `string` | 쿼리 범위 안에서 스레드의 첫 트레이스와 마지막 트레이스. |
| `first_inputs`, `last_outputs` | `string` | 첫 입력과 마지막 출력을 잘라낸 미리보기. |
| `last_error`, `num_errored_turns` | `string`, `int` | 마지막 오류 메시지와 오류가 난 트레이스 수. |
| `total_tokens`, `total_cost` | `int`, `number` | 스레드 전체의 토큰 및 비용 합계. |
| `latency_p50`, `latency_p99` | `number` | 스레드의 트레이스 전반에 걸친 지연 시간 백분위수. |
| `feedback_stats` | `object` | 스레드에 대한 집계된 피드백. |

`Thread`에는 실행이 포함되어 있지 않습니다. 실행을 가져오려면 `thread_id`로 `threads.list_traces`를 호출하세요.

## 단일 스레드의 트레이스 읽기

`thread_id`를 이미 알고 있으면 `threads.list_traces` / `threads.listTraces`를 사용합니다. 스레드에서 볼 수 있는 트레이스(루트 실행)를 `start_time` 오름차순으로 반환합니다. 루트 실행 조건이 접근을 제한하면 응답에서 원래 턴 번호가 생략됩니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        # Replace with your agent ID and environment
        project = await client.sessions.resolve(**agent_address("support-agent", "production"))

        async for trace in client.threads.list_traces(
            "conv-abc123",
            project_id=project.session_id,
            selects=["TRACE_ID", "NAME", "START_TIME"],
        ):
            print(trace.trace_id, trace.name, trace.start_time)

    asyncio.run(main())
    ```

각 항목은 전체 실행이 아니라 가벼운 `ThreadTrace`입니다. `selects`에 나열한 필드만 채워지며, `selects`가 없으면 `trace_id`만 얻습니다. 트레이스의 자식 실행(도구 호출, 하위 체인)을 가져오려면 [`traces.list_runs`](https://docs.langchain.com/langsmith/smithdb-sdk-migration-traces)를 사용하세요.

### 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `thread_id` | `string` | — | **필수.** 읽을 스레드(첫 번째 위치 인수). |
| `project_id` | `string` | — | **필수.** 프로젝트 ID. |
| `selects` | `string[]` | `["TRACE_ID"]` | 반환할 필드. 다른 필드와 함께 필요하면 `TRACE_ID`도 나열하세요. 예: `NAME`, `START_TIME`, `END_TIME`, `LATENCY`, `INPUTS`, `OUTPUTS`, `INPUTS_PREVIEW`, `OUTPUTS_PREVIEW`, `ERROR`, `TOTAL_TOKENS`, `TOTAL_COST`. |
| `filter` | `string` | — | 각 트레이스의 루트 실행에 대해 평가되는 필터 표현식. |
| `page_size` | `int` | — | 페이지당 트레이스 수. |
| `cursor` | `string` | — | 직접 페이지를 넘길 때 사용하는 다음 페이지의 커서. |

### 반환 값

`start_time` 오름차순으로 정렬된 `ThreadTrace` 객체의 비동기 이터레이터입니다.

## 스레드 통계 필터링하기

트레이스 접근에 제한이 없으면 [스레드 통계 쿼리](https://docs.langchain.com/langsmith/smith-api/threads/query-thread-stats)를 사용해 추적 프로젝트의 통계를 집계합니다. 루트 실행에 오류가 있는 트레이스와 일치시키려면 `trace_filter`를 `status:error`로 설정하세요.

!!! note

    **셀프 호스팅 LangSmith.** 스레드 통계 쿼리에는 LangSmith v0.17 이상이 필요합니다. 배포가 ClickHouse에 쿼리한다면 같은 루트 실행 조건에 대해 `filter`를 `eq(status, "error")`로 설정하세요.

## 예제

아래 코드 조각은 위 예제에 이어집니다. Python에서는 `client`와 `project`가 이미 설정된 같은 `async def main()` 안에서 실행하세요.

### 실행 속성으로 스레드 필터링하기

!!! note

    **ClickHouse를 사용하는 셀프 호스팅 LangSmith.** [레거시 함수 스타일 필터](trace-query-syntax.md#filter-query-language)를 사용하세요. 이러한 배포에서 V2 필터는 HTTP `501`을 반환합니다.

제한 없는 스레드 목록에서는 필터 표현식을 전달해 결과를 좁힙니다. 다음 예제는 실패한 실행이 하나 이상 있는 스레드만 표시합니다. 루트 실행 조건이 읽을 수 있는 트레이스를 제한한다면 `filter`를 설정하는 대신 `trace_filter`를 `status:error`로 설정하세요.

=== "Python"

    ```python
    async for thread in client.threads.query(
        project_id=project.session_id,
        filter='status:error',
    ):
        print(thread.thread_id, thread.last_error)
    ```

### 24시간보다 더 이전 조회하기

기본적으로 `threads.query`는 지난 하루의 트레이스가 있는 스레드만 보여 줍니다. 범위를 넓히려면 `min_start_time`을 전달하세요.

=== "Python"

    ```python
    from datetime import datetime, timedelta, timezone

    async for thread in client.threads.query(
        project_id=project.session_id,
        min_start_time=datetime.now(timezone.utc) - timedelta(days=2),
    ):
        print(thread.thread_id)
    ```

### 대화 재구성하기

`threads.list_traces`는 오래된 트레이스부터 반환하므로 읽을 수 있는 턴을 순서대로 재생할 수 있습니다. 권한이 허용하는 페이로드를 가져오려면 `INPUTS`와 `OUTPUTS`를 선택하세요.

=== "Python"

    ```python
    async for trace in client.threads.list_traces(
        "conv-abc123",
        project_id=project.session_id,
        selects=["INPUTS", "OUTPUTS"],
    ):
        user_msg = (trace.inputs or {}).get("messages", [{}])[-1].get("content", "")
        assistant_msg = (trace.outputs or {}).get("content", "")
        print(f"User:      {user_msg}")
        print(f"Assistant: {assistant_msg}")
        print()
    ```
