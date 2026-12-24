<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration-threads | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스레드 메서드를 SmithDB로 마이그레이션하기

LangSmith SDK의 스레드 메서드를 SmithDB 기반의 대응 메서드로 마이그레이션합니다.

이 메서드들은 스레드를 쿼리하고 스레드 안의 트레이스를 나열합니다. 사용 중단 날짜, 최소 SDK 버전, 모든 메서드에 적용되는 에이전트 프롬프트는 [SmithDB 기반 API로 마이그레이션하기](smithdb-sdk-migration.md)를 참고하세요.

**이후** 예제는 v2 필터 구문을 사용합니다.

!!! note

    **ClickHouse를 사용하는 셀프 호스팅 LangSmith.** 이 백엔드에서 지원되는 필터는 [레거시 구문 레퍼런스](trace-query-syntax.md#filter-query-language)를 참고하세요.

## 스레드: 쿼리

커서 기반 페이지 처리로 프로젝트 안의 스레드를 쿼리합니다. 주어진 시간 범위와 선택적 필터에 일치하는 스레드를 반환합니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.list_threads()` | `client.threads.query()` |

    !!! note

        `client.threads.query()`는 비동기이며 페이지네이터를 반환합니다. 모든 페이지의 개별 스레드를 얻으려면 `async for`로 순회하고, 첫 페이지를 얻으려면 `await`하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/threads/ThreadsResource/query)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/runs/query` (`is_root=true`, 클라이언트에서 그룹화) | `POST /api/v2/threads/query` |
    | `POST /api/v1/runs/group` (`group_by: "conversation"`) | `POST /api/v2/threads/query` |

    매개변수와 필드의 전체 목록은 [API 문서](https://docs.langchain.com/langsmith/smith-api/threads/query-threads)를 참고하세요.

#### 쿼리 매개변수

=== "Python"

    | 이전(`list_threads`) | 이후(`threads.query`) | 참고 |
    |---|---|---|
    | `project_id`와 `project_name` 중 하나 | `project_id` | 새 메서드는 UUID만 받습니다. `Runs: query`와 같은 방식으로 먼저 `aread_project()`로 이름을 확인하세요 |
    | `start_time` (기본값은 1일 전) | `min_start_time` + `max_start_time` | 선택 사항. `start_time`과 마찬가지로 기본값은 현재까지의 1일 범위입니다 |
    | `offset` + `limit` | `cursor` + `page_size` | 오프셋 페이지 처리가 커서 페이지 처리로 대체되었습니다 |
    | `filter` (실행을 대상으로 평가) | `filter` | v2 구문을 지원하며 각 스레드의 루트 실행을 대상으로 평가됩니다 |

=== "cURL"

    `POST /api/v2/threads/query` 본문 필드는 `project_id`, `min_start_time`(선택 사항), `max_start_time`(선택 사항), `filter`, `page_size`, `cursor`입니다(모두 `snake_case`). `min_start_time`/`max_start_time`을 생략하면 기본값은 현재까지의 1일 범위입니다.

    `POST /api/v1/runs/group`을 호출했다면 본문 필드를 다음과 같이 대응시키세요.

    | 이전(`POST /api/v1/runs/group`) | 이후(`POST /api/v2/threads/query`) | 참고 |
    |---|---|---|
    | `session_id` | `project_id` | 같은 프로젝트 UUID |
    | `group_by: "conversation"` | *(제거됨)* | 엔드포인트가 항상 스레드별로 그룹화합니다 |
    | `start_time` + `end_time` | `min_start_time` + `max_start_time` | 선택 사항. 기본값은 현재까지의 1일 범위입니다 |
    | `offset` + `limit` | `cursor` + `page_size` | 오프셋 페이지 처리가 커서 페이지 처리로 대체되었습니다 |
    | `filter` (`eq(status, "error")` 같은 실행 필드) | `tree_filter` | v2 구문을 지원합니다. v1처럼 스레드의 실행이 하나라도 일치하면 스레드를 유지합니다. `filter`는 각 스레드의 루트 실행만 일치시킵니다 |
    | `filter` (실행 수 같은 스레드 필드) | `thread_filter` | 스레드 요약을 대상으로 평가됩니다 |

    셀프 호스팅에서 `tree_filter`와 `thread_filter`를 사용하려면 LangSmith v0.17 이상이 필요합니다. 이전 배포는 501을 반환합니다.

#### 응답 필드

=== "Python"

    Python의 레거시 `ListThreadsItem`에는 `thread_id`, `runs`(전체 `Run[]` 포함), `count`, `min_start_time`, `max_start_time`만 있습니다. 토큰/비용/지연 시간/피드백 필드는 전혀 없습니다.

    새 `Thread`는 전체 실행 리스트를 포함하지 않지만(그 용도로는 `threads.list_traces`가 있습니다) 실제 `feedback_stats`, `latency_p50`/`latency_p99`, 범주별 `_details`가 있는 비용/토큰 합계, `first_trace_id`/`last_trace_id`, `first_inputs`/`last_outputs` 미리보기, `last_error`, `num_errored_turns`를 추가합니다.

    | 이전(레거시 `ListThreadsItem`) | 이후(새 `Thread`) | 참고 |
    |---|---|---|
    | `thread_id` | `thread_id` | 변경 없음 |
    | `runs` (전체 `Run[]` 포함) | *(사용할 수 없음)* | 트레이스별 세부 정보에는 `threads.list_traces`를 사용하세요 |
    | `count` | `count` | 변경 없음 |
    | `min_start_time` | `min_start_time` | 변경 없음 |
    | `max_start_time` | `max_start_time` | 변경 없음 |
    | *(사용할 수 없음)* | `start_time` | 신규: 정렬 등에 사용하는 이 행의 기준 시작 시각 |
    | *(사용할 수 없음)* | `trace_id` | 신규: 딥 링크 등에 사용하는 대표 루트 트레이스 UUID |
    | *(사용할 수 없음)* | `first_trace_id`, `last_trace_id` | 신규: 쿼리 범위에서 시간순으로 첫/마지막 트레이스의 UUID |
    | *(사용할 수 없음)* | `first_inputs`, `last_outputs` | 신규: 첫/마지막 트레이스의 잘린 미리보기 |
    | *(사용할 수 없음)* | `last_error` | 신규 |
    | *(사용할 수 없음)* | `num_errored_turns` | 신규 |
    | *(사용할 수 없음)* | `latency_p50`, `latency_p99` | 신규 |
    | *(사용할 수 없음)* | `total_tokens`, `total_cost` | 신규 |
    | *(사용할 수 없음)* | `total_token_details`, `total_cost_details` | 신규: 범주별 딕셔너리. `threads.list_traces`와 달리 `.raw`로 감싸져 있지 않습니다 |
    | *(사용할 수 없음)* | `feedback_stats` | 신규 |

=== "cURL"

    JSON 응답 필드는 `snake_case`를 사용합니다: `thread_id`, `count`, `feedback_stats`, `first_inputs`, `first_trace_id`, `last_error`, `last_outputs`, `last_trace_id`, `latency_p50`, `latency_p99`, `max_start_time`, `min_start_time`, `num_errored_turns`, `start_time`, `total_cost`, `total_cost_details`, `total_token_details`, `total_tokens`, `trace_id`.

    레거시 API에는 전용 스레드 엔드포인트가 없었습니다. 가장 가까운 대응 항목은 클라이언트에서 `thread_id` 메타데이터로 그룹화하는 `POST /api/v1/runs/query`였습니다. 아래의 모든 필드는 새로 추가된 것입니다.

    | 새 `threads.query` 응답 필드 | 참고 |
    |---|---|
    | `thread_id` | |
    | `count` | |
    | `min_start_time`, `max_start_time`, `start_time` | |
    | `first_trace_id`, `last_trace_id`, `trace_id` | `trace_id`는 첫/마지막 트레이스 UUID 외에 딥 링크 등에 사용하는 대표 루트 트레이스 UUID입니다 |
    | `first_inputs`, `last_outputs` | 첫/마지막 트레이스의 잘린 미리보기 |
    | `last_error` | |
    | `num_errored_turns` | |
    | `latency_p50`, `latency_p99` | |
    | `total_tokens`, `total_cost` | |
    | `total_token_details`, `total_cost_details` | 범주별 딕셔너리 |
    | `feedback_stats` | |

### 예제

#### 프로젝트의 스레드 나열하기

시간 범위 동안 프로젝트에서 활동이 있었던 모든 스레드를 가져옵니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        threads = client.list_threads(project_name="default")
        for thread in threads:
            print(thread["thread_id"], thread["count"])
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            async for thread in client.threads.query(
                project_id=str(project.id),
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                max_start_time=datetime.now(timezone.utc),
            ):
                print(thread.thread_id, thread.count)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "is_root": true}')" \
          | jq '[(.runs // [])[] | select(.extra.metadata.thread_id != null)] | group_by(.extra.metadata.thread_id) | map({
              thread_id: .[0].extra.metadata.thread_id,
              count: length
            })'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        MAX_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        MIN_START=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        curl -X POST "https://api.smith.langchain.com/api/v2/threads/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max
          }')"
        ```

#### 오류가 있는 스레드 찾기

턴이 오류로 끝난 스레드를 찾습니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        threads = client.list_threads(project_name="default", filter='eq(status, "error")')
        for thread in threads:
            print(thread["thread_id"])
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            async for thread in client.threads.query(
                project_id=str(project.id),
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                max_start_time=datetime.now(timezone.utc),
                filter='status:error',
            ):
                print(thread.thread_id, thread.last_error)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "is_root": true, "filter": "eq(status, \"error\")"}')" \
          | jq -r '[(.runs // [])[].extra.metadata.thread_id] | unique | .[]'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        MAX_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        MIN_START=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        curl -X POST "https://api.smith.langchain.com/api/v2/threads/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max,
            "filter": "status:error"
          }')"
        ```

#### `listGroupRuns()` 대체하기

`listGroupRuns()`와 `POST /api/v1/runs/group`처럼 실행 중 하나라도 오류가 있는 스레드를 찾습니다. 이 동작을 유지하려면 실행 조건을 `filter`가 아니라 `tree_filter`로 전달하세요.

=== "TypeScript"

    === "Before"

        ```ts title="Before"
        import { Client } from "langsmith";

        const client = new Client();
        for await (const thread of client.listGroupRuns({
          projectName: "default",
          groupBy: "conversation",
          filter: 'eq(status, "error")',
          startTime: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          endTime: new Date(),
        })) {
          // listGroupRuns() returns the thread ID as group_key, though its type says thread_id.
          console.log((thread as unknown as { group_key: string }).group_key, thread.count);
        }
        ```

    === "After"

        ```ts title="After"
        import { Client } from "langsmith";

        const client = new Client();
        const [project] = (await client.sessions.listV2({ name: "default" })).items;
        for await (const thread of client.threads.query({
          project_id: project.id,
          min_start_time: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          max_start_time: new Date().toISOString(),
          tree_filter: 'status:error',
        })) {
          console.log(thread.thread_id, thread.count);
        }
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        END_TIME=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        START_TIME=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        curl -X POST "https://api.smith.langchain.com/api/v1/runs/group" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg start "$START_TIME" --arg end "$END_TIME" '{
            "session_id": $pid,
            "group_by": "conversation",
            "filter": "eq(status, \"error\")",
            "start_time": $start,
            "end_time": $end,
            "limit": 100,
            "offset": 0
          }')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        MAX_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        MIN_START=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        curl -X POST "https://api.smith.langchain.com/api/v2/threads/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max,
            "tree_filter": "status:error",
            "page_size": 100
          }')"
        ```

## 스레드: 트레이스 나열

프로젝트 안에서 특정 스레드에 속한 모든 트레이스를 조회합니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.read_thread()` | `client.threads.list_traces()` |

    !!! note

        `client.threads.list_traces()`는 비동기이며 페이지네이터를 반환합니다. 모든 페이지의 개별 트레이스를 얻으려면 `async for`로 순회하고, 첫 페이지를 얻으려면 `await`하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/threads/ThreadsResource/list_traces)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/runs/query` (`filter=eq(thread_id, ...)`) | `GET /api/v2/threads/{thread_id}/traces` |

    매개변수와 필드의 전체 목록은 [API 문서](https://docs.langchain.com/langsmith/smith-api/threads/query-thread-traces)를 참고하세요.

#### 쿼리 매개변수

=== "Python"

    `read_thread`의 `is_root`에는 새로 대응하는 항목이 없습니다. `list_traces`는 이름대로 항상 트레이스(루트 실행)만 반환합니다. `read_thread`의 `order`(asc/desc)에도 새로 대응하는 항목이 없습니다. 결과는 항상 서버에서 고정된 순서인 `start_time` 오름차순으로 정렬됩니다.

    | 이전(`read_thread`) | 이후(`list_traces`) | 참고 |
    |---|---|---|
    | `thread_id` | `thread_id` (경로 매개변수) | 변경 없음 |
    | `project_id`와 `project_name` 중 하나 | `project_id` | 새 메서드는 UUID만 받습니다 |
    | `is_root` | *(사용할 수 없음)* | 새 메서드는 항상 트레이스(루트 실행)만 반환합니다 |
    | `order` | *(사용할 수 없음)* | 새 메서드에는 정렬/순서 필드가 없습니다 |
    | `filter` | `filter` | 같은 구문이지만 이제 각 루트 트레이스 실행을 대상으로 평가됩니다 |
    | `select` (임의의 실행 필드 리스트) | `selects` | 새 메서드는 24개 값의 대문자 열거형인 `ThreadTraceSelectField`를 사용합니다 |
    | *(사용할 수 없음)* | `page_size` + `cursor` | 새 메서드에 커서 페이지 처리가 추가되었습니다 |

=== "cURL"

    `GET /api/v2/threads/{thread_id}/traces` 쿼리 매개변수는 `project_id`, `filter`, `page_size`, `cursor`, `selects`(반복 가능)이며 모두 `snake_case`입니다. 결과는 항상 서버에서 고정된 순서인 `start_time` 오름차순으로 정렬됩니다.

#### 응답 필드

=== "Python"

    레거시 `read_thread`는 전체 `Run` 객체(제너레이터)를 반환합니다. 새 `ThreadTrace`는 가볍습니다. 전체 `inputs`/`outputs` 대신 미리보기 필드(`inputs_preview`/`outputs_preview`)가 있고 하위 실행이 포함되지 않습니다. `traces.query`와 마찬가지로 `selects`가 채워지는 항목을 제어합니다.

    | 이전(`read_thread`를 통한 레거시 `Run` 필드) | 이후(새 `ThreadTrace` 필드) | 참고 |
    |---|---|---|
    | `id` | *(사용할 수 없음)* | 레거시 루트 실행의 `id`와 `trace_id`는 같았으며, 새 API는 `trace_id`만 노출합니다 |
    | `trace_id` | `trace_id` | `selects`를 생략하면 기본으로 반환됩니다 |
    | `name` | `name` | `selects`에 포함하지 않으면 생략됩니다 |
    | `start_time` | `start_time` | `selects`에 포함하지 않으면 생략됩니다 |
    | `end_time` | `end_time` | `selects`에 포함하지 않으면 생략됩니다 |
    | `run_type` | `op` | 이름 변경. 문자열 대신 숫자로 인코딩됩니다 |
    | `inputs` | `inputs_preview`, 잘리지 않은 페이로드는 `inputs` | 기본적으로 잘린 미리보기입니다. 전체 페이로드는 `INPUTS`를 선택하세요 |
    | `outputs` | `outputs_preview`, 잘리지 않은 페이로드는 `outputs` | 기본적으로 잘린 미리보기입니다. 전체 페이로드는 `OUTPUTS`를 선택하세요 |
    | `error` | `error_preview`, 전체 메시지는 `error` | 기본적으로 잘린 요약입니다. 전체 오류 메시지는 `ERROR`를 선택하세요 |
    | `latency` (프로퍼티) | `latency` | 계산된 `timedelta` 프로퍼티가 아니라 네이티브 필드입니다 |
    | `total_tokens`, `prompt_tokens`, `completion_tokens` | `total_tokens`, `prompt_tokens`, `completion_tokens` | 변경 없음 |
    | `total_cost`, `prompt_cost`, `completion_cost` | `total_cost`, `prompt_cost`, `completion_cost` | 변경 없음 |
    | `prompt_token_details`, `completion_token_details` | `prompt_token_details`, `completion_token_details` | 이제 필드가 딕셔너리를 감쌉니다. `.raw`에 접근하세요 |
    | `prompt_cost_details`, `completion_cost_details` | `prompt_cost_details`, `completion_cost_details` | 이제 필드가 딕셔너리를 감쌉니다. `.raw`에 접근하세요 |
    | `first_token_time` | `first_token_time` | `selects`에 포함하지 않으면 생략됩니다 |
    | *(사용할 수 없음)* | `thread_id` | 신규: 이 트레이스가 속한 스레드 UUID |
    | `child_runs`, `child_run_ids` | *(사용할 수 없음)* | 하위 실행이 포함되지 않습니다. 자손 실행에는 `traces.list_runs`를 사용하세요 |

=== "cURL"

    JSON 응답 필드는 아래 표와 같이 `snake_case`를 사용합니다.

    | 이전(레거시 루트 실행 필드) | 이후(새 `ThreadTrace` 필드) | 참고 |
    |---|---|---|
    | `id` | *(사용할 수 없음)* | 레거시 루트 실행의 `id`와 `trace_id`는 같았으며, 새 API는 `trace_id`만 노출합니다 |
    | `trace_id` | `trace_id` | `selects`를 생략하면 기본으로 반환됩니다 |
    | `name` | `name` | `selects`에 포함하지 않으면 생략됩니다 |
    | `start_time` | `start_time` | `selects`에 포함하지 않으면 생략됩니다 |
    | `end_time` | `end_time` | `selects`에 포함하지 않으면 생략됩니다 |
    | `run_type` | `op` | 이름 변경. 문자열 대신 숫자로 인코딩됩니다 |
    | `inputs` | `inputs_preview`, 잘리지 않은 페이로드는 `inputs` | 기본적으로 잘린 미리보기입니다. 전체 페이로드는 `INPUTS`를 선택하세요 |
    | `outputs` | `outputs_preview`, 잘리지 않은 페이로드는 `outputs` | 기본적으로 잘린 미리보기입니다. 전체 페이로드는 `OUTPUTS`를 선택하세요 |
    | `error` | `error_preview`, 전체 메시지는 `error` | 기본적으로 잘린 요약입니다. 전체 오류 메시지는 `ERROR`를 선택하세요 |
    | `latency` | `latency` | 변경 없음 |
    | `total_tokens`, `prompt_tokens`, `completion_tokens` | `total_tokens`, `prompt_tokens`, `completion_tokens` | 변경 없음 |
    | `total_cost`, `prompt_cost`, `completion_cost` | `total_cost`, `prompt_cost`, `completion_cost` | 변경 없음 |
    | `prompt_token_details`, `completion_token_details` | `prompt_token_details`, `completion_token_details` | 변경 없음 |
    | `prompt_cost_details`, `completion_cost_details` | `prompt_cost_details`, `completion_cost_details` | 변경 없음 |
    | `first_token_time` | `first_token_time` | `selects`에 포함하지 않으면 생략됩니다 |
    | *(사용할 수 없음)* | `thread_id` | 신규: 이 트레이스가 속한 스레드 UUID |
    | `child_runs`, `child_run_ids` | *(사용할 수 없음)* | 하위 실행이 포함되지 않습니다. 자손 실행에는 `traces.list_runs`를 사용하세요 |

### 예제

#### 스레드의 모든 트레이스(턴) 나열하기

한 스레드에 속한 모든 트레이스(대화 턴)를 가져옵니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        thread_id = "<thread-id>"
        for run in client.read_thread(thread_id=thread_id, project_name="default"):
            print(run.id, run.start_time)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            thread_id = "<thread-id>"
            async for trace in client.threads.list_traces(
                thread_id, project_id=str(project.id), selects=["TRACE_ID", "START_TIME"]
            ):
                print(trace.trace_id, trace.start_time)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')
        THREAD_ID="<thread-id>"

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg tid "$THREAD_ID" '{"session": [$pid], "is_root": true, "filter": ("eq(thread_id, \"" + $tid + "\")")}')" \
          | jq '.runs // []'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')
        THREAD_ID="<thread-id>"

        curl -G "https://api.smith.langchain.com/api/v2/threads/$THREAD_ID/traces" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          --data-urlencode "project_id=$PROJECT_ID" \
          --data-urlencode "selects=TRACE_ID" \
          --data-urlencode "selects=START_TIME"
        ```

#### 특정 트레이스 필드 선택하기

응답 크기를 줄이기 위해 모든 필드 대신 필요한 필드만 요청합니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        thread_id = "<thread-id>"
        for run in client.read_thread(
            thread_id=thread_id,
            project_name="default",
            select=["id", "total_tokens", "total_cost"],
        ):
            print(run.id, run.total_tokens, run.total_cost)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            thread_id = "<thread-id>"
            async for trace in client.threads.list_traces(
                thread_id,
                project_id=str(project.id),
                selects=["TRACE_ID", "TOTAL_TOKENS", "TOTAL_COST"],
            ):
                print(trace.trace_id, trace.total_tokens, trace.total_cost)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')
        THREAD_ID="<thread-id>"

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg tid "$THREAD_ID" '{"session": [$pid], "is_root": true, "filter": ("eq(thread_id, \"" + $tid + "\")"), "select": ["id", "total_tokens", "total_cost"]}')" \
          | jq '.runs // []'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')
        THREAD_ID="<thread-id>"

        curl -G "https://api.smith.langchain.com/api/v2/threads/$THREAD_ID/traces" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          --data-urlencode "project_id=$PROJECT_ID" \
          --data-urlencode "selects=TRACE_ID" \
          --data-urlencode "selects=TOTAL_TOKENS" \
          --data-urlencode "selects=TOTAL_COST"
        ```

## 함께 보기

- [트레이스](smithdb-sdk-migration-traces.md)
- [데이터셋 실험 실행](smithdb-sdk-migration-experiments.md)
- [마이그레이션 개요](smithdb-sdk-migration.md)
- [SDK로 AI를 사용해 대화 콘텐츠 검색하기](filter-traces.md#search-with-ai-using-the-sdk)
