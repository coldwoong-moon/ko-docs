<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration-query-runs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실행 쿼리를 SmithDB로 마이그레이션하기

LangSmith SDK의 실행 쿼리 메서드를 SmithDB 기반의 대응 메서드로 마이그레이션합니다.

실행 쿼리는 마이그레이션에서 다루는 범위가 가장 넓으므로 별도의 페이지로 설명합니다. 사용 중단 날짜, 최소 SDK 버전, 평가 동작, 모든 메서드에 적용되는 에이전트 프롬프트는 [SmithDB 기반 API로 마이그레이션하기](smithdb-sdk-migration.md)를 참고하세요.

**이후** 예제는 v2 필터 구문을 사용합니다.

!!! note

    **ClickHouse를 사용하는 셀프 호스팅 LangSmith.** 이 백엔드에서 지원되는 필터는 [레거시 구문 레퍼런스](trace-query-syntax.md#filter-query-language)를 참고하세요.

## 실행: 쿼리

선택적 필터링과 필드 프로젝션으로 프로젝트의 실행을 쿼리합니다. 페이지로 나뉜 결과 집합을 반환합니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.list_runs()` | `client.runs.query()` (`client.runs.query_v2()`의 별칭) |

    !!! note

        `client.runs.query()`는 이제 비동기이며 페이지네이터를 반환합니다. 모든 페이지의 개별 실행을 얻으려면 `async for`로 순회하고, 첫 페이지를 얻으려면 `await`하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/runs/RunsResource/query_v2)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/runs/query` | `POST /api/v2/runs/query` |

    매개변수와 필드의 전체 목록은 [API 문서](https://docs.langchain.com/langsmith/smith-api/runs/query-runs)를 참고하세요.

#### 쿼리 매개변수

=== "Python"

    !!! warning

        `runs.query`에서는 `project_name`이 지원되지 않습니다. 대신 프로젝트 UUID와 함께 `project_ids`를 전달하세요. 이름으로 UUID를 조회하려면 `client.read_project(project_name="my-project")`를 사용하고, 비동기 코드에서는 `await client.aread_project(project_name="my-project")`를 사용하세요.

    !!! warning

        `min_start_time`을 생략하면 기본값은 **1일 전**입니다. `start_time`이 없는 `list_runs`는 과거의 모든 실행을 반환했지만, `min_start_time`이 없는 `runs.query`는 알림 없이 쿼리 범위를 지난 24시간으로 제한합니다. 더 넓은 범위가 필요하면 명시적인 `min_start_time`을 전달하세요.

        한 쿼리는 최대 401일(`max_start_time`에서 `min_start_time`을 뺀 값)까지 포함할 수 있으며, 더 넓은 범위는 HTTP 400을 반환합니다. `min_start_time`은 경계를 포함하고 `max_start_time`은 포함하지 않습니다. 더 긴 기록은 범위를 인접한 구간으로 나누고, 각 구간의 `max_start_time`을 다음 구간의 `min_start_time`으로 전달하세요.

    | 이전(`list_runs`) | 이후(`runs.query`) | 참고 |
    |---|---|---|
    | `project_name` | *(제거됨)* | UUID와 함께 `project_ids`를 사용하세요. 위의 경고를 참고하세요 |
    | `project_id` | `project_ids` | 이제 리스트를 받습니다. `reference_dataset_id`와 함께 사용할 수 없습니다 |
    | `run_type` | `run_type` | 대문자 SDK 값을 사용하세요: `"LLM"`, `"CHAIN"`, `"TOOL"`, `"RETRIEVER"`, `"EMBEDDING"`, `"PROMPT"`, `"PARSER"` |
    | `trace_id` | `trace_id` | 변경 없음 |
    | `reference_example_id` | `reference_examples` | 이제 UUID 리스트를 받습니다 |
    | `query` | *(제거됨)* | 대응 항목 없음 |
    | `filter` | `filter` | SmithDB 기반 배포에서 v2 구문 지원 |
    | `trace_filter` | `trace_filter` | 변경 없음 |
    | `tree_filter` | `tree_filter` | 변경 없음 |
    | `is_root` | `is_root` | 변경 없음 |
    | `parent_run_id` | *(제거됨)* | 대응 항목 없음 |
    | `start_time` | `min_start_time` | 이름 변경. 경계를 포함하는 하한이며 기본값은 1일 전입니다. 위의 경고를 참고하세요 |
    | `error` | `has_error` | 이름 변경 |
    | `run_ids` | `ids` | 이름 변경 |
    | `select` | `selects` | 필드 이름이 이제 대문자입니다(`"NAME"`, `"STATUS"` 등) |
    | `limit` | *(제거됨)* | 요청별 배치 크기에는 `page_size`를 사용하세요. 결과는 (시작 시각 기준) 최신순이므로, 페이지 크기를 N으로 하고 실행 N개 뒤에 `break`하면 "최신 N개" 코드가 계속 동작합니다 |
    | *(사용할 수 없음)* | `max_start_time` | `start_time`의 경계를 포함하지 않는 상한. 기본값은 현재입니다(`min_start_time`부터 최대 401일 범위) |
    | *(사용할 수 없음)* | `page_size` | 요청별 결과 수(기본값 100, 최대 1000) |
    | *(사용할 수 없음)* | `reference_dataset_id` | `project_ids`의 대안. 함께 사용할 수 없습니다 |
    | *(사용할 수 없음)* | `cursor` | 다음 페이지를 가져오려면 이전 응답의 `next_cursor`를 전달하세요 |

=== "cURL"

    !!! warning

        `min_start_time`을 생략하면 기본값은 **1일 전**입니다. `start_time`이 없는 `POST /api/v1/runs/query`는 과거의 모든 실행을 반환했지만, `min_start_time`이 없는 `POST /api/v2/runs/query`는 알림 없이 쿼리 범위를 지난 24시간으로 제한합니다. 더 넓은 범위가 필요하면 명시적인 `min_start_time`을 전달하세요.

        한 쿼리는 최대 401일(`max_start_time`에서 `min_start_time`을 뺀 값)까지 포함할 수 있으며, 더 넓은 범위는 HTTP 400을 반환합니다. `min_start_time`은 경계를 포함하고 `max_start_time`은 포함하지 않습니다. 더 긴 기록은 범위를 인접한 구간으로 나누고, 각 구간의 `max_start_time`을 다음 구간의 `min_start_time`으로 전달하세요.

    | 이전(v1 `POST /api/v1/runs/query` 본문 필드) | 이후(v2 `POST /api/v2/runs/query` 본문 필드) | 참고 |
    |---|---|---|
    | `session` | `project_ids` | 이름 변경. 둘 다 프로젝트 UUID 배열을 받습니다. `project_ids`는 `reference_dataset_id`와 함께 사용할 수 없습니다 |
    | `run_type` | `run_type` | 필터는 대소문자를 구분하지 않으므로 `"llm"`과 `"LLM"`은 같은 실행과 일치합니다 |
    | `trace` | `trace_id` | 이름 변경 |
    | `reference_example` | `reference_examples` | 복수형으로 이름 변경. 이제 UUID 배열을 받습니다 |
    | `query` | *(제거됨)* | 대응 항목 없음 |
    | `filter` | `filter` | SmithDB 기반 배포에서 v2 구문 지원 |
    | `trace_filter` | `trace_filter` | 변경 없음 |
    | `tree_filter` | `tree_filter` | 변경 없음 |
    | `is_root` | `is_root` | 변경 없음 |
    | `parent_run` | *(제거됨)* | 대응 항목 없음 |
    | `start_time` | `min_start_time` | 이름 변경. 경계를 포함하는 하한이며 기본값은 1일 전입니다. 위의 경고를 참고하세요 |
    | `error` | `has_error` | 이름 변경 |
    | `id` | `ids` | 복수형으로 이름 변경 |
    | `select` | `selects` | 필드 이름이 이제 대문자입니다(`"NAME"`, `"STATUS"` 등) |
    | `limit` | *(제거됨)* | 요청별 배치 크기에는 `page_size`를 사용하세요. 결과는 (시작 시각 기준) 최신순이므로, 페이지 크기를 N으로 하고 실행 N개 뒤에 `break`하면 "최신 N개" 코드가 계속 동작합니다 |
    | *(사용할 수 없음)* | `max_start_time` | `start_time`의 경계를 포함하지 않는 상한. 기본값은 현재입니다(`min_start_time`부터 최대 401일 범위) |
    | *(사용할 수 없음)* | `page_size` | 요청별 결과 수(기본값 100, 최대 1000) |
    | *(사용할 수 없음)* | `reference_dataset_id` | `project_ids`의 대안. 함께 사용할 수 없습니다 |
    | *(사용할 수 없음)* | `cursor` | 다음 페이지를 가져오려면 이전 응답의 `next_cursor`를 전달하세요 |

#### 응답 필드

응답에 `run_type`을 포함하려면 `RUN_TYPE`을 선택하세요. API는 저장된 대소문자 그대로, 일반적으로 소문자로 반환합니다. OpenAPI 스키마에는 대문자 `RunType` 값이 나열되어 있지만, 그 열거형으로 응답의 대소문자를 검증하지 마세요.

!!! warning

    토큰과 비용 필드에는 더 이상 하위 실행의 사용량이 포함되지 않습니다. v1에서는 루트 실행을 포함한 각 상위 실행이 그 아래 LLM 실행의 사용량 합계를 가지고 있었습니다. v2에서 이 필드는 실행 자체의 사용량만 보고합니다. 직접 모델을 호출하지 않은 루트나 체인 실행은 트레이스 합계가 아니라 빈 값(`None`, `null`, 또는 JSON에서 생략)을 반환합니다.

    트레이스의 총토큰과 비용을 읽으려면 [트레이스: 쿼리](smithdb-sdk-migration-traces.md)를 사용해 `trace_aggregates`에서 `total_tokens`와 `total_cost`를 읽으세요. `trace_aggregates`는 프롬프트와 완성을 구분하지 않습니다.

    프롬프트와 완성의 구분을 포함해 각 실행에 합산 값을 유지하려면 `include_subtree_usage`를 `true`로 설정하세요. 그러면 루트와 중간 실행에서 선택한 토큰 및 비용 필드에 자손 실행의 사용량이 포함되며, 필터나 시간 범위로 제외된 자손도 포함됩니다. 이 옵션은 Python, TypeScript, REST API에서는 `include_subtree_usage`, Go에서는 `IncludeSubtreeUsage`, Java에서는 `includeSubtreeUsage()`입니다. Python `langsmith>=0.14.14`, TypeScript `langsmith` 0.11.3 이상, Go `langsmith-go` v0.29.2 이상, 또는 Java `langsmith-java` 0.1.0-beta.28 이상이 필요합니다. 셀프 호스팅은 v0.18 이상에서 지원합니다.

=== "Python"

    `selects`에 SCREAMING_SNAKE_CASE 문자열(예: `"ID"`, `"NAME"`, `"STATUS"`)을 전달해 각 `Run`에 어떤 필드를 채울지 제어하세요. 선택한 필드만 `None`이 아닙니다. 기본 `selects`에는 `"ID"`만 있습니다.

    | 이전(v1 `Run` 속성) | 이후(v2 `Run` 속성) | 참고 |
    |---|---|---|
    | `run.id` | `run.id` | 변경 없음. `selects`를 생략하면 기본으로 반환됩니다 |
    | `run.name` | `run.name` | 변경 없음 |
    | `run.run_type` | `run.run_type` | API는 `"llm"`이나 `"chain"`처럼 저장된 대소문자 그대로 반환합니다 |
    | `run.status` | `run.status` | 값: `"SUCCESS"`, `"ERROR"`, `"PENDING"` |
    | `run.start_time` | `run.start_time` | 변경 없음 |
    | `run.end_time` | `run.end_time` | 변경 없음 |
    | `run.error` | `run.error` | 변경 없음 |
    | `run.inputs` | `run.inputs` | 변경 없음 |
    | `run.outputs` | `run.outputs` | 변경 없음 |
    | `run.tags` | `run.tags` | 변경 없음 |
    | `run.extra` | `run.extra` | 변경 없음 |
    | `run.metadata` | `run.metadata` | 변경 없음 |
    | `run.events` | `run.events` | 변경 없음 |
    | `run.reference_example_id` | `run.reference_example_id` | 변경 없음 |
    | `run.trace_id` | `run.trace_id` | 변경 없음 |
    | `run.dotted_order` | `run.dotted_order` | 변경 없음 |
    | `run.parent_run_id` | *(제거됨)* | `run.parent_run_ids`를 사용하세요(루트부터 나열한 모든 상위 UUID 리스트) |
    | `run.parent_run_ids` | `run.parent_run_ids` | 변경 없음 |
    | `run.session_id` | `run.project_id` | 이름 변경. `session_id`는 프로젝트 UUID였습니다 |
    | `run.feedback_stats` | `run.feedback_stats` | 변경 없음 |
    | `run.app_path` | `run.app_path` | 변경 없음 |
    | `run.attachments` | `run.attachments` | v2는 원시 바이트 대신 미리 서명된 다운로드 URL을 반환합니다 |
    | `run.total_tokens` | `run.total_tokens` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `run.prompt_tokens` | `run.prompt_tokens` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `run.completion_tokens` | `run.completion_tokens` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `run.total_cost` | `run.total_cost` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `run.prompt_cost` | `run.prompt_cost` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `run.completion_cost` | `run.completion_cost` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `run.first_token_time` | `run.first_token_time` | 변경 없음 |
    | `run.latency` (프로퍼티) | `run.latency_seconds` | 이름 변경. 계산된 `timedelta` 프로퍼티였으나 이제 네이티브 `float` 필드입니다 |
    | `run.in_dataset` | `run.is_in_dataset` | 이름 변경 |
    | `run.child_run_ids` | *(제거됨)* | 대응 항목 없음 |
    | `run.child_runs` | *(제거됨)* | 대응 항목 없음 |
    | `run.serialized` | *(제거됨)* | `run.manifest`를 사용하세요 |
    | `run.manifest_id` | *(제거됨)* | `run.manifest`를 사용하세요 |
    | *(사용할 수 없음)* | `run.is_root` | 신규 |
    | *(사용할 수 없음)* | `run.manifest` | 신규: 전체 매니페스트 객체(`serialized`와 `manifest_id`를 대체) |
    | *(사용할 수 없음)* | `run.error_preview` | 신규: 잘린 오류 발췌 |
    | *(사용할 수 없음)* | `run.inputs_preview` | 신규: 잘린 입력 미리보기 |
    | *(사용할 수 없음)* | `run.outputs_preview` | 신규: 잘린 출력 미리보기 |
    | *(사용할 수 없음)* | `run.thread_id` | 신규: 대화 스레드 UUID |
    | *(사용할 수 없음)* | `run.reference_dataset_id` | 신규: 참조 예제의 데이터셋 UUID |
    | *(사용할 수 없음)* | `run.share_url` | 신규: 공개 공유 URL(실행이 공유된 경우에만 설정됨) |
    | `run.prompt_token_details` | `run.prompt_token_details.raw` | 이제 필드가 딕셔너리를 감쌉니다. `.raw`에 접근해 `dict[str, int]`를 얻으세요(요소 타입은 변경 없음) |
    | `run.completion_token_details` | `run.completion_token_details.raw` | 이제 필드가 딕셔너리를 감쌉니다. `.raw`에 접근해 `dict[str, int]`를 얻으세요(요소 타입은 변경 없음) |
    | `run.prompt_cost_details` | `run.prompt_cost_details.raw` | 이제 필드가 딕셔너리를 감쌉니다. `.raw`에 접근해 `dict[str, float]`를 얻으세요(이전에는 `dict[str, Decimal]`) |
    | `run.completion_cost_details` | `run.completion_cost_details.raw` | 이제 필드가 딕셔너리를 감쌉니다. `.raw`에 접근해 `dict[str, float]`를 얻으세요(이전에는 `dict[str, Decimal]`) |

=== "cURL"

    JSON 응답의 필드 이름은 `snake_case`를 사용합니다.

    `selects` JSON 배열에 SCREAMING_SNAKE_CASE 문자열(예: `"ID"`, `"NAME"`, `"STATUS"`)을 전달해 어떤 필드를 채울지 제어하세요. 기본 `selects`에는 `"ID"`만 있습니다.

    | 이전(v1 응답 필드) | 이후(v2 응답 필드) | 참고 |
    |---|---|---|
    | `id` | `id` | 변경 없음 |
    | `name` | `name` | 변경 없음 |
    | `run_type` | `run_type` | API는 `"llm"`이나 `"chain"`처럼 저장된 대소문자 그대로 반환합니다 |
    | `status` | `status` | 값: `"SUCCESS"`, `"ERROR"`, `"PENDING"` |
    | `trace_id` | `trace_id` | 변경 없음 |
    | `dotted_order` | `dotted_order` | 변경 없음 |
    | `app_path` | `app_path` | 변경 없음 |
    | `start_time` | `start_time` | 변경 없음 |
    | `end_time` | `end_time` | 변경 없음 |
    | `error` | `error` | 변경 없음 |
    | `events` | `events` | 변경 없음 |
    | `extra` | `extra` | 변경 없음 |
    | `feedback_stats` | `feedback_stats` | 변경 없음 |
    | `first_token_time` | `first_token_time` | 변경 없음 |
    | `inputs` | `inputs` | 변경 없음 |
    | `inputs_preview` | `inputs_preview` | 변경 없음 |
    | `outputs` | `outputs` | 변경 없음 |
    | `outputs_preview` | `outputs_preview` | 변경 없음 |
    | `parent_run_ids` | `parent_run_ids` | 변경 없음 |
    | `price_model_id` | `price_model_id` | 변경 없음 |
    | `prompt_cost` | `prompt_cost` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `prompt_cost_details` | `prompt_cost_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: cost}` 매핑은 `.raw`에서 읽으세요. 값은 이제 숫자입니다(이전에는 문자열) |
    | `prompt_token_details` | `prompt_token_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: count}` 매핑은 `.raw`에서 읽으세요(값은 변경 없음) |
    | `prompt_tokens` | `prompt_tokens` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `completion_cost` | `completion_cost` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `completion_cost_details` | `completion_cost_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: cost}` 매핑은 `.raw`에서 읽으세요. 값은 이제 숫자입니다(이전에는 문자열) |
    | `completion_token_details` | `completion_token_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: count}` 매핑은 `.raw`에서 읽으세요(값은 변경 없음) |
    | `completion_tokens` | `completion_tokens` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `total_cost` | `total_cost` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `total_tokens` | `total_tokens` | 자체 사용량만 포함. 더 이상 하위 실행을 합산하지 않습니다 |
    | `reference_dataset_id` | `reference_dataset_id` | 변경 없음 |
    | `reference_example_id` | `reference_example_id` | 변경 없음 |
    | `tags` | `tags` | 변경 없음 |
    | `thread_id` | `thread_id` | 변경 없음 |
    | `session_id` | `project_id` | 이름 변경 |
    | `in_dataset` | `is_in_dataset` | 이름 변경 |
    | `child_run_ids` | *(제거됨)* | 대응 항목 없음 |
    | `direct_child_run_ids` | *(제거됨)* | 대응 항목 없음 |
    | `execution_order` | *(제거됨)* | 대응 항목 없음 |
    | `inputs_s3_urls` | *(제거됨)* | 내부 저장소 URL. v2에서는 노출되지 않습니다 |
    | `last_queued_at` | *(제거됨)* | 대응 항목 없음 |
    | `manifest_id` | *(제거됨)* | `manifest`를 사용하세요 |
    | `manifest_s3_id` | *(제거됨)* | 내부 저장소 URL. v2에서는 노출되지 않습니다 |
    | `messages` | *(제거됨)* | 대응 항목 없음 |
    | `outputs_s3_urls` | *(제거됨)* | 내부 저장소 URL. v2에서는 노출되지 않습니다 |
    | `parent_run_id` | *(제거됨)* | `parent_run_ids`를 사용하세요 |
    | `s3_urls` | *(제거됨)* | 내부 저장소 URL. v2에서는 노출되지 않습니다 |
    | `serialized` | *(제거됨)* | `manifest`를 사용하세요 |
    | `share_token` | *(제거됨)* | `share_url`을 사용하세요 |
    | `trace_first_received_at` | *(제거됨)* | 대응 항목 없음 |
    | `trace_max_start_time` | *(제거됨)* | 대응 항목 없음 |
    | `trace_min_start_time` | *(제거됨)* | 대응 항목 없음 |
    | `trace_tier` | *(제거됨)* | 대응 항목 없음 |
    | `trace_upgrade` | *(제거됨)* | 대응 항목 없음 |
    | `ttl_seconds` | *(제거됨)* | 대응 항목 없음 |
    | *(사용할 수 없음)* | `attachments` | 신규: 첨부 파일 이름을 미리 서명된 다운로드 URL에 매핑 |
    | *(사용할 수 없음)* | `error_preview` | 신규: 잘린 오류 발췌 |
    | *(사용할 수 없음)* | `is_root` | 신규 |
    | *(사용할 수 없음)* | `latency_seconds` | 신규: 초 단위 실제 경과 시간 |
    | *(사용할 수 없음)* | `manifest` | 신규: 전체 매니페스트 객체(`serialized`와 `manifest_id`를 대체) |
    | *(사용할 수 없음)* | `metadata` | 신규: 이전에는 `extra.metadata` 아래에 중첩되어 있었습니다 |
    | *(사용할 수 없음)* | `share_url` | 신규: 공개 공유 URL(실행이 공유된 경우에만 설정됨) |
    | *(사용할 수 없음)* | `thread_evaluation_time` | 신규 |

#### 속도 제한

SmithDB 기반 메서드에는 대체하는 메서드보다 높은 전용 속도 제한이 있습니다. 제한은 Cloud에서 API 키별로 적용됩니다.

=== "Python"

    | | 이전(`client.list_runs()`) | 이후(`client.runs.query()`) |
    |--------|--------|-------|
    | 제한 | 10초당 요청 10개 | 10초당 요청 300개 |

=== "cURL"

    | | 이전(`POST /api/v1/runs/query`) | 이후(`POST /api/v2/runs/query`) |
    |--------|--------|-------|
    | 제한 | 10초당 요청 10개 | 10초당 요청 300개 |

사용 중단된 메서드에는 쿼리 형태에 따라 달라지는 테넌트별 제한도 적용되며, 이는 [SDK로 트레이스 쿼리하기](export-traces.md#rate-limits)에 설명되어 있습니다. SmithDB 기반 메서드에는 이러한 테넌트별 제한이 적용되지 않습니다.

제한을 초과한 요청은 `429 Too Many Requests`를 반환합니다. 일반적인 속도 제한 정보는 [사용량 및 청구](usage-and-billing.md#rate-limits)를 참고하세요.

### 예제

#### 프로젝트의 모든 실행 나열하기

=== "Python"

    `runs.query`는 프로젝트 이름을 직접 받지 않습니다. 먼저 `client.aread_project()`로 프로젝트 UUID를 확인한 다음 `project_ids`에 문자열로 전달하세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        runs = client.list_runs(project_name="default")
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(project_ids=[str(project.id)])

        asyncio.run(main())
        ```

=== "cURL"

    `POST /api/v2/runs/query`는 프로젝트 이름을 직접 받지 않습니다. 먼저 `GET /api/v1/sessions` 요청으로 프로젝트 UUID를 확인한 다음 `project_ids`에 문자열로 전달하세요. 에이전트 환경, 실험, 평가자의 경우 베타 기능인 [확인 방법](resolve-an-agent.md)으로 프로젝트 UUID를 얻으세요.

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid]}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"project_ids": [$pid]}')"
        ```

#### 필드 선택하기

=== "Python"

    `list_runs`는 선택할 필요 없이 기본 필드 집합을 반환합니다. `runs.query`는 기본적으로 `id`만 반환합니다. 더 요청하려면 `selects=[...]`를 전달하세요. 필드 이름은 이제 대문자입니다(`"name"` → `"NAME"`).

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        # returns a default set of fields; no explicit selection needed
        runs = client.list_runs(project_name="default")
        for run in runs:
            print(run.id, run.name, run.run_type, run.status, run.start_time, run.inputs, run.error)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            # must explicitly list every field needed; default returns only id
            async for run in client.runs.query(
                project_ids=[str(project.id)],
                selects=["ID", "NAME", "RUN_TYPE", "STATUS", "START_TIME", "INPUTS", "ERROR"],
            ):
                print(run.id, run.name, run.run_type, run.status, run.start_time, run.inputs, run.error)

        asyncio.run(main())
        ```

=== "cURL"

    `POST /api/v1/runs/query`는 선택할 필요 없이 기본 필드 집합을 반환합니다. `POST /api/v2/runs/query`는 기본적으로 `id`만 반환합니다. 필요한 필드의 대문자 이름(예: `"NAME"`)을 `selects`로 전달하세요.

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid]}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"project_ids": [$pid], "selects": ["ID", "NAME", "RUN_TYPE", "STATUS", "START_TIME", "INPUTS", "ERROR"]}')"
        ```

#### 실행 유형과 시간 범위로 필터링하기

=== "Python"

    `start_time`의 이름이 `min_start_time`으로 바뀌었으며, 예제는 `run_type` 필터에 대문자 SDK 값 `"LLM"`을 사용합니다.

    === "Before"

        ```python title="Before"
        from datetime import datetime, timedelta

        from langsmith import Client

        client = Client()
        runs = client.list_runs(
            project_name="default",
            start_time=datetime.now() - timedelta(days=1),
            run_type="llm",
        )
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(
                project_ids=[str(project.id)],
                min_start_time=datetime.now() - timedelta(days=1),
                run_type="LLM",
            )

        asyncio.run(main())
        ```

=== "cURL"

    `start_time`의 이름이 `min_start_time`으로 바뀌었습니다. `run_type` 필터는 `"llm"`과 `"LLM"`을 모두 받습니다.

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "run_type": "llm", "start_time": "2025-01-01T00:00:00Z"}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"project_ids": [$pid], "run_type": "LLM", "min_start_time": "2025-01-01T00:00:00Z"}')"
        ```

#### 루트 실행만 필터링하기

=== "Python"

    `is_root`는 바뀌지 않았습니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        runs = client.list_runs(project_name="default", is_root=True)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(project_ids=[str(project.id)], is_root=True)

        asyncio.run(main())
        ```

=== "cURL"

    `is_root`는 바뀌지 않았습니다.

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "is_root": true}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"project_ids": [$pid], "is_root": true}')"
        ```

!!! warning

    트레이스를 나열하려면 `is_root=True` 대신 `traces.query`를 사용하세요. `runs.query`의 루트 실행에는 트레이스 전체의 토큰이나 비용 합계가 없습니다. 토큰과 비용 필드는 루트 실행 자체의 사용량만 포함하며, 루트가 모델을 호출하지 않았으면 비어 있습니다. `traces.query`는 `trace_aggregates` 아래에 트레이스 전체의 `total_tokens`와 `total_cost`를 반환합니다. [트레이스: 쿼리](smithdb-sdk-migration-traces.md)를 참고하세요.

#### ID 리스트로 실행 가져오기

=== "Python"

    `id=[...]`의 이름이 `ids=[...]`로 바뀌었습니다. 이제 실행 ID로 필터링할 때도 `project_ids`가 필수입니다. v1에서는 프로젝트 컨텍스트를 생략할 수 있었습니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        runs = client.list_runs(id=["<run-id-1>", "<run-id-2>"])
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(
                project_ids=[str(project.id)],
                ids=["<run-id-1>", "<run-id-2>"],
            )

        asyncio.run(main())
        ```

=== "cURL"

    `id`의 이름이 `ids`로 바뀌었습니다. 이제 실행 ID로 필터링할 때도 요청 본문에 `project_ids`가 필수입니다. v1에서는 프로젝트 컨텍스트를 생략할 수 있었습니다.

    === "Before"

        ```bash
        RUN_ID_1="<run-id-1>"
        RUN_ID_2="<run-id-2>"

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg r1 "$RUN_ID_1" --arg r2 "$RUN_ID_2" '{"id": [$r1, $r2]}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        RUN_ID_1="<run-id-1>"
        RUN_ID_2="<run-id-2>"

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg r1 "$RUN_ID_1" --arg r2 "$RUN_ID_2" '{"project_ids": [$pid], "ids": [$r1, $r2]}')"
        ```

#### 실행 순회하기

=== "Python"

    `list_runs`는 자동으로 페이지를 처리하며, API 호출당 최대 100개의 실행을 가져오고 `limit`개의 결과가 반환되면 중지합니다. `runs.query`는 총 `limit`를 받지 않습니다. `async for`로 순회하고 충분히 얻으면 `break`하거나, 페이지별로 직접 제어하려면 반환된 페이지의 `has_next_page()`/`get_next_page()`를 사용하세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        runs = client.list_runs(project_name="default", limit=150)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = []
            async for run in client.runs.query(
                project_ids=[str(project.id)],
            ):
                runs.append(run)
                if len(runs) >= 150:
                    break

        asyncio.run(main())
        ```

=== "cURL"

    v1 API도 커서로 페이지를 나눕니다. 응답의 `cursors.next` 값을 다음 요청 본문의 `cursor`로 전달하고 `runs` 배열에서 실행을 읽습니다. v2 API도 같은 방식으로 페이지를 나누지만, 실행이 `items`에 있고 다음 페이지 토큰이 최상위 `next_cursor` 필드라는 차이가 있습니다.

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "limit": 150}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        # Fetch pages, passing the cursor from each response's next_cursor field
        # to fetch the next page, until 150 runs are collected or pages run out.
        TOTAL=0
        CURSOR=""
        while :; do
          BODY=$(jq -n --arg pid "$PROJECT_ID" --arg cursor "$CURSOR" \
            'if $cursor == "" then {"project_ids": [$pid]} else {"project_ids": [$pid], "cursor": $cursor} end')
          RESPONSE=$(curl -s -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
            -H "x-api-key: $LANGSMITH_API_KEY" \
            -H "Content-Type: application/json" \
            -d "$BODY")
          TOTAL=$((TOTAL + $(echo "$RESPONSE" | jq '.items | length')))
          CURSOR=$(echo "$RESPONSE" | jq -r '.next_cursor // empty')
          [ "$TOTAL" -lt 150 ] && [ -n "$CURSOR" ] || break
        done
        ```

#### 오류가 있는 실행 필터링하기

=== "Python"

    `error=True/False`의 이름이 `has_error=True/False`로 바뀌었습니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        runs = client.list_runs(project_name="default", error=True)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(project_ids=[str(project.id)], has_error=True)

        asyncio.run(main())
        ```

=== "cURL"

    `error`의 이름이 `has_error`로 바뀌었습니다.

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "error": true}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"project_ids": [$pid], "has_error": true}')"
        ```

#### 메타데이터로 필터링하기

키가 있는지 확인하려면 `metadata.user_id:*`를, 특정 값과 일치시키려면 `metadata.user_id:u_123`을 사용하세요.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        filter_str = 'and(eq(metadata_key, "user_id"), eq(metadata_value, "u_123"))'
        runs = client.list_runs(project_name="default", filter=filter_str)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            filter_str = 'metadata.user_id:u_123'
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(project_ids=[str(project.id)], filter=filter_str)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        FILTER='and(eq(metadata_key, "user_id"), eq(metadata_value, "u_123"))'

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg f "$FILTER" '{"session": [$pid], "filter": $f}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        FILTER='metadata.user_id:u_123'

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg f "$FILTER" '{"project_ids": [$pid], "filter": $f}')"
        ```

#### 복잡한 불리언 필터

`AND`, `OR`, 괄호를 사용해 v2 조건을 결합하세요. `OR` 그룹에는 `feedback.correctness:* OR run_type:retriever`처럼 실행 필드와 피드백 필드를 섞을 수 있습니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        filter_str = (
            'and(gt(start_time, "2023-07-15T12:34:56Z"),'
            ' or(eq(status, "error"), eq(run_type, "llm")))'
        )
        runs = client.list_runs(project_name="default", filter=filter_str)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            filter_str = (
                'start_time:>"2023-07-15T12:34:56Z" AND (status:error OR run_type:llm)'
            )
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(project_ids=[str(project.id)], filter=filter_str)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        FILTER='and(gt(start_time, "2023-07-15T12:34:56Z"), or(eq(status, "error"), eq(run_type, "llm")))'

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg f "$FILTER" '{"session": [$pid], "filter": $f}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        FILTER='start_time:>"2023-07-15T12:34:56Z" AND (status:error OR run_type:llm)'

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg f "$FILTER" '{"project_ids": [$pid], "filter": $f}')"
        ```

#### 범위 지정 필터: filter, trace_filter, tree_filter

개별 실행을 일치시키려면 `filter`를, 루트 실행을 일치시키려면 `trace_filter`를, 트레이스의 아무 실행이나 일치시키려면 `tree_filter`를 사용하세요.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        runs = client.list_runs(
            project_name="default",
            filter='eq(name, "RetrieveDocs")',
            trace_filter='and(eq(feedback_key, "user_score"), eq(feedback_score, 1))',
            tree_filter='eq(name, "ExpandQuery")',
        )
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            runs = client.runs.query(
                project_ids=[str(project.id)],
                filter='name:RetrieveDocs',
                trace_filter='feedback.user_score.score:1',
                tree_filter='name:ExpandQuery',
            )

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        FILTER='eq(name, "RetrieveDocs")'
        TRACE_FILTER='and(eq(feedback_key, "user_score"), eq(feedback_score, 1))'
        TREE_FILTER='eq(name, "ExpandQuery")'

        curl -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n \
            --arg pid "$PROJECT_ID" \
            --arg f "$FILTER" \
            --arg tf "$TRACE_FILTER" \
            --arg treef "$TREE_FILTER" \
            '{"session": [$pid], "filter": $f, "trace_filter": $tf, "tree_filter": $treef}')"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        FILTER='name:RetrieveDocs'
        TRACE_FILTER='feedback.user_score.score:1'
        TREE_FILTER='name:ExpandQuery'

        curl -X POST "https://api.smith.langchain.com/api/v2/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n \
            --arg pid "$PROJECT_ID" \
            --arg f "$FILTER" \
            --arg tf "$TRACE_FILTER" \
            --arg treef "$TREE_FILTER" \
            '{"project_ids": [$pid], "filter": $f, "trace_filter": $tf, "tree_filter": $treef}')"
        ```

## 함께 보기

- [실행 조회하기](smithdb-sdk-migration-runs.md)
- [트레이스](smithdb-sdk-migration-traces.md)
- [마이그레이션 개요](smithdb-sdk-migration.md)
- [SDK로 AI를 사용해 대화 콘텐츠 검색하기](filter-traces.md#search-with-ai-using-the-sdk)
