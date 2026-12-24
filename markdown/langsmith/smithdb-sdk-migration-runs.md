<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration-runs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실행 조회를 SmithDB로 마이그레이션하기

단일 실행을 조회하거나 실행 URL을 만드는 LangSmith SDK 메서드를 마이그레이션합니다.

이 메서드들은 단일 실행을 읽거나 실행으로 가는 링크를 만듭니다. 실행 쿼리를 마이그레이션하려면 [실행 쿼리하기](smithdb-sdk-migration-query-runs.md)를 참고하세요. 사용 중단 날짜와 최소 SDK 버전은 [SmithDB 기반 API로 마이그레이션하기](smithdb-sdk-migration.md)를 참고하세요.

## 실행: 조회

ID로 단일 실행을 가져옵니다. 기본적으로 실행 ID만 반환합니다. 추가 데이터를 가져오려면 필드 선택 리스트를 지정하세요.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.read_run()` | `client.runs.retrieve()` (`client.runs.retrieve_v2()`의 별칭) |

    !!! note

        `client.runs.retrieve()`는 이제 비동기입니다. `await`로 호출하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/runs/RunsResource/retrieve_v2)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `GET /api/v1/runs/{run_id}` | `GET /api/v2/runs/{run_id}` |

    매개변수와 필드의 전체 목록은 [API 문서](https://docs.langchain.com/langsmith/smith-api/runs/get-a-single-run)를 참고하세요.

#### 쿼리 매개변수

=== "Python"

    !!! warning

        `runs.retrieve`에는 `read_run`에 필요하지 않았던 새 `project_id` 필드가 필요합니다. 선택적 `start_time`도 받습니다. 제공하면 조회가 빨라지지만 필수는 아닙니다.

    | 이전(`read_run`) | 이후(`runs.retrieve`) | 참고 |
    |---|---|---|
    | `run_id` | `run_id` | 변경 없음 |
    | `load_child_runs` | *(제거됨)* | `traces.list_runs`로 트레이스의 실행을 가져와 `parent_run_ids`로 필터링하세요. [실행의 하위 실행 불러오기](#load-a-runs-child-runs)를 참고하세요 |
    | *(사용할 수 없음)* | `project_id` | **필수**. 실행을 소유한 프로젝트의 UUID |
    | *(사용할 수 없음)* | `start_time` | 선택 사항. 실행의 시작 시각(RFC3339)이며, 제공하면 조회가 빨라집니다. v0.18 미만의 SmithDB 전용 셀프 호스팅에서는 필수입니다 |
    | *(기본적으로 모든 필드 반환)* | `selects` | 필드 프로젝션. 기본값은 `["ID"]`뿐이며 필드 이름은 대문자입니다 |

=== "cURL"

    `run_id`는 URL 경로에 그대로 있습니다. 다른 모든 매개변수는 `snake_case` 이름의 쿼리 문자열 값입니다.

    !!! warning

        `GET /api/v2/runs/{run_id}`에는 새 `project_id` 쿼리 매개변수가 필요합니다. `start_time`은 여전히 선택 사항입니다. 제공하면 조회가 빨라지지만 필수는 아닙니다.

    | 이전(`GET /api/v1/runs/{run_id}` 매개변수) | 이후(`GET /api/v2/runs/{run_id}` 매개변수) | 참고 |
    |---|---|---|
    | `run_id` (경로) | `run_id` (경로) | 변경 없음 |
    | *(사용할 수 없음)* | `project_id` (쿼리) | **필수**. 실행을 소유한 프로젝트의 UUID |
    | `start_time` (쿼리) | `start_time` (쿼리) | 여전히 선택 사항이며, 제공하면 조회가 빨라집니다. v0.18 미만의 SmithDB 전용 셀프 호스팅에서는 필수입니다 |
    | *(기본적으로 모든 필드 반환)* | `selects` (쿼리, 반복 가능) | 필드 프로젝션. 기본값은 `["ID"]`뿐이며 필드 이름은 대문자입니다 |

#### 응답 필드

=== "Python"

    `selects`에 SCREAMING_SNAKE_CASE 문자열(예: `"ID"`, `"NAME"`, `"STATUS"`)을 전달해 반환된 `Run`에 어떤 필드를 채울지 제어하세요. 선택한 필드만 `None`이 아닙니다. 기본 `selects`에는 `"ID"`만 있습니다.

    | 이전(v1 `Run` 속성) | 이후(v2 `Run` 속성) | 참고 |
    |---|---|---|
    | `run.id` | `run.id` | 변경 없음. `selects`를 생략하면 기본으로 반환됩니다. `selects`를 전달할 때는 `"ID"`를 추가하지 않으면 `run.id`가 `None`이 됩니다 |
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
    | `run.metadata` | `run.metadata` | 같은 속성이지만 `selects`에 `"METADATA"`가 있을 때만 채워집니다. `"EXTRA"`는 `run.metadata`가 아니라 `run.extra`(여전히 `metadata`를 포함)를 채웁니다 |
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
    | `run.total_tokens` | `run.total_tokens` | 변경 없음 |
    | `run.prompt_tokens` | `run.prompt_tokens` | 변경 없음 |
    | `run.completion_tokens` | `run.completion_tokens` | 변경 없음 |
    | `run.total_cost` | `run.total_cost` | 변경 없음 |
    | `run.prompt_cost` | `run.prompt_cost` | 변경 없음 |
    | `run.completion_cost` | `run.completion_cost` | 변경 없음 |
    | `run.first_token_time` | `run.first_token_time` | 변경 없음 |
    | `run.latency` (프로퍼티) | `run.latency_seconds` | 이름 변경. 계산된 `timedelta` 프로퍼티였으나 이제 네이티브 `float` 필드입니다 |
    | `run.in_dataset` | `run.is_in_dataset` | 이름 변경 |
    | `run.child_run_ids` | *(제거됨)* | 트레이스의 실행을 `parent_run_ids`로 필터링하세요. [실행의 하위 실행 불러오기](#load-a-runs-child-runs)를 참고하세요 |
    | `run.child_runs` | *(제거됨)* | 트레이스의 실행을 `parent_run_ids`의 마지막 항목으로 그룹화하세요. [실행의 하위 실행 불러오기](#load-a-runs-child-runs)를 참고하세요 |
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

    SCREAMING_SNAKE_CASE 문자열을 반복된 `selects` 쿼리 매개변수로 전달해(예: `selects=NAME&selects=STATUS`) 어떤 필드를 채울지 제어하세요. 기본 `selects`에는 `"ID"`만 있습니다.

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
    | `prompt_cost` | `prompt_cost` | 변경 없음 |
    | `prompt_cost_details` | `prompt_cost_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: cost}` 매핑은 `.raw`에서 읽으세요. 값은 이제 숫자입니다(이전에는 문자열) |
    | `prompt_token_details` | `prompt_token_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: count}` 매핑은 `.raw`에서 읽으세요(값은 변경 없음) |
    | `prompt_tokens` | `prompt_tokens` | 변경 없음 |
    | `completion_cost` | `completion_cost` | 변경 없음 |
    | `completion_cost_details` | `completion_cost_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: cost}` 매핑은 `.raw`에서 읽으세요. 값은 이제 숫자입니다(이전에는 문자열) |
    | `completion_token_details` | `completion_token_details.raw` | 이제 필드가 객체를 감쌉니다. 같은 `{category: count}` 매핑은 `.raw`에서 읽으세요(값은 변경 없음) |
    | `completion_tokens` | `completion_tokens` | 변경 없음 |
    | `total_cost` | `total_cost` | 변경 없음 |
    | `total_tokens` | `total_tokens` | 변경 없음 |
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

    | | 이전(`client.read_run()`) | 이후(`client.runs.retrieve()`) |
    |--------|--------|-------|
    | 제한 | 60초당 요청 30개 | 10초당 요청 300개 |

=== "cURL"

    | | 이전(`GET /api/v1/runs/{run_id}`) | 이후(`GET /api/v2/runs/{run_id}`) |
    |--------|--------|-------|
    | 제한 | 60초당 요청 30개 | 10초당 요청 300개 |

제한을 초과한 요청은 `429 Too Many Requests`를 반환합니다. 일반적인 속도 제한 정보는 [사용량 및 청구](usage-and-billing.md#rate-limits)를 참고하세요.

### 예제

#### ID로 단일 실행 가져오기

=== "Python"

    `runs.retrieve`에는 `read_run`에 필요하지 않았던 추가 `project_id`(UUID) 매개변수가 필요합니다. 선택적 `start_time`도 받습니다. 제공하면 조회가 빨라지지만 필수는 아닙니다. 먼저 `client.aread_project()`로 프로젝트 UUID를 확인하세요. `AsyncClient`에서는 `await client.read_project()`를 사용하세요. 동기 코드에서는 "이후" 탭과 같이 같은 `Client`를 유지하고 마이그레이션한 호출을 `asyncio.run()`으로 한 번 실행하세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        run_id = "<run-id>"
        run = client.read_run(run_id)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            run_id = "<run-id>"
            start_time = "2026-06-01T12:00:00Z"  # Optional, but speeds up retrieval
            return await client.runs.retrieve(
                run_id,
                project_id=str(project.id),
                start_time=start_time,
            )

        run = asyncio.run(main())
        ```

=== "cURL"

    `GET /api/v2/runs/{run_id}`에는 `GET /api/v1/runs/{run_id}`에 필요하지 않았던 추가 `project_id`(UUID) 쿼리 매개변수가 필요합니다. 선택적 `start_time`도 받습니다. 제공하면 조회가 빨라지지만 필수는 아닙니다. 이름으로 프로젝트 UUID를 확인하려면 `GET /api/v2/sessions?name=<project-name>&page_size=1`을 호출하고 `items[0].id`를 읽으세요.

    === "Before"

        ```bash
        RUN_ID="<run-id>"

        curl "https://api.smith.langchain.com/api/v1/runs/$RUN_ID" \
          -H "x-api-key: $LANGSMITH_API_KEY"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        RUN_ID="<run-id>"
        START_TIME="2025-01-01T12:00:00Z" # Optional, but speeds up retrieval

        curl "https://api.smith.langchain.com/api/v2/runs/$RUN_ID?project_id=$PROJECT_ID&start_time=$START_TIME" \
          -H "x-api-key: $LANGSMITH_API_KEY"
        ```

#### 필드 선택하기

=== "Python"

    `read_run`은 선택할 필요 없이 전체 실행 객체를 반환합니다. `runs.retrieve`는 기본적으로 `id`만 반환합니다. 더 요청하려면 `selects=[...]`를 전달하세요. `selects`를 전달하면 그 필드만 반환되므로 `run.id`가 필요하면 `"ID"`를 추가하세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        run_id = "<run-id>"
        run = client.read_run(run_id=run_id)
        print(run.name, run.status, run.total_tokens)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            run_id = "<run-id>"
            start_time = "2026-06-01T12:00:00Z"  # Optional, but speeds up retrieval
            run = await client.runs.retrieve(
                run_id=run_id,
                project_id=str(project.id),
                start_time=start_time,
                selects=["NAME", "STATUS", "TOTAL_TOKENS"],
            )
            print(run.name, run.status, run.total_tokens)

        asyncio.run(main())
        ```

=== "cURL"

    `GET /api/v1/runs/{run_id}`는 선택할 필요 없이 전체 실행 객체를 반환합니다. `GET /api/v2/runs/{run_id}`는 기본적으로 `id`만 반환합니다. 필요한 필드를 `selects` 쿼리 매개변수로 전달하세요.

    === "Before"

        ```bash
        RUN_ID="<run-id>"

        curl "https://api.smith.langchain.com/api/v1/runs/$RUN_ID" \
          -H "x-api-key: $LANGSMITH_API_KEY"
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        RUN_ID="<run-id>"
        START_TIME="2026-06-01T12:00:00Z"

        curl "https://api.smith.langchain.com/api/v2/runs/$RUN_ID?project_id=$PROJECT_ID&start_time=$START_TIME&selects=NAME&selects=STATUS&selects=TOTAL_TOKENS" \
          -H "x-api-key: $LANGSMITH_API_KEY"
        ```

#### 찾을 수 없는 실행 처리하기

=== "Python"

    `read_run`은 실행이 없으면 `langsmith.utils`의 `LangSmithNotFoundError`를 발생시켰습니다. `runs.retrieve`는 대신 `langsmith`의 `NotFoundError`를 발생시킵니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client
        from langsmith.utils import LangSmithNotFoundError

        client = Client()
        run_id = "<run-id>"

        try:
            run = client.read_run(run_id)
        except LangSmithNotFoundError:
            print(f"Run {run_id} not found")
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client
        from langsmith import NotFoundError

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            run_id = "<run-id>"
            start_time = "2026-06-01T12:00:00Z"

            try:
                run = await client.runs.retrieve(
                    run_id=run_id,
                    project_id=str(project.id),
                    start_time=start_time,
                )
            except NotFoundError:
                print(f"Run {run_id} not found")

        asyncio.run(main())
        ```

=== "cURL"

    `GET /api/v1/runs/{run_id}`와 `GET /api/v2/runs/{run_id}` 모두 실행이 없으면 HTTP 404를 반환합니다. 응답 상태 코드를 확인하세요.

    === "Before"

        ```bash
        RUN_ID="<run-id>"

        HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
          "https://api.smith.langchain.com/api/v1/runs/$RUN_ID" \
          -H "x-api-key: $LANGSMITH_API_KEY")

        if [ "$HTTP_STATUS" = "404" ]; then
          echo "Run $RUN_ID not found"
        fi
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        RUN_ID="<run-id>"
        START_TIME="2025-01-01T12:00:00Z"

        HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
          "https://api.smith.langchain.com/api/v2/runs/$RUN_ID?project_id=$PROJECT_ID&start_time=$START_TIME" \
          -H "x-api-key: $LANGSMITH_API_KEY")

        if [ "$HTTP_STATUS" = "404" ]; then
          echo "Run $RUN_ID not found"
        fi
        ```

#### 실행의 하위 실행 불러오기

`load_child_runs` 플래그와 중첩된 `child_runs` 필드가 제거되었습니다. `traces.list_runs`로 트레이스의 모든 실행을 가져온 다음 `parent_run_ids`로 필터링하세요. 이 필드에는 루트가 맨 앞, 가장 가까운 부모가 맨 뒤인 각 실행의 전체 상위 체인이 있습니다.

=== "Python"

    `read_run(run_id, load_child_runs=True)`를 `client.traces.list_runs`로 바꾸세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        run_id = "<run-id>"

        run = client.read_run(run_id, load_child_runs=True)

        # `child_runs` holds the direct children, each with its own nested `child_runs`.
        # `child_run_ids` holds every descendant, at any depth.
        for child in run.child_runs or []:
            print(child.name, child.run_type, len(child.child_runs or []))
        print(len(run.child_run_ids or []), "descendants")
        ```

    === "After"

        ```python title="After"
        import asyncio
        from collections import defaultdict

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            # A root run is its own trace, so `trace_id` is also the run ID.
            trace_id = "<trace-id>"

            trace_runs = await client.traces.list_runs(
                trace_id,
                project_id=str(project.id),
                selects=["ID", "NAME", "RUN_TYPE", "PARENT_RUN_IDS", "START_TIME", "END_TIME"],
            )

            # `parent_run_ids` is the full ancestor chain, root first, closest parent
            # last. A run is a descendant of any ID in that chain, at any depth, not
            # only of the immediate parent. This flat list replaces `child_run_ids`.
            descendants = [
                run for run in (trace_runs.items or []) if trace_id in (run.parent_run_ids or [])
            ]
            print(len(descendants), "descendants")

            # Optional: rebuild the nested `child_runs` shape instead of a flat list.
            by_parent = defaultdict(list)
            for run in trace_runs.items or []:
                if run.parent_run_ids:
                    # The last ancestor is the immediate parent.
                    by_parent[run.parent_run_ids[-1]].append(run)

            def attach(run):
                run.child_runs = by_parent.get(run.id, [])
                for child in run.child_runs:
                    attach(child)

            for run in trace_runs.items or []:
                attach(run)

            children = by_parent.get(trace_id, [])
            for child in children:
                print(child.name, child.run_type, len(child.child_runs))

        asyncio.run(main())
        ```

=== "cURL"

    마이그레이션할 것이 없습니다. `GET /api/v1/runs/{run_id}`는 하위 실행을 반환한 적이 없으므로 트레이스의 실행을 탐색하려면 `GET /api/v2/traces/{trace_id}/runs`를 사용하세요.

## 실행: URL 가져오기

실행의 LangSmith UI URL을 가져옵니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.get_run_url()` | `client.runs.get_url()` |

    !!! note

        `client.runs.get_url()`은 이제 비동기입니다. `await`로 호출하세요.

    매개변수의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/runs/RunsResource/get_url)를 참고하세요.

=== "cURL"

    !!! note

        REST API에는 실행의 UI URL을 조회하는 레거시 대응 항목이 없습니다.

    | 이전 | 이후 |
    |--------|-------|
    | *(레거시 엔드포인트 없음)* | `GET /api/v2/runs/{run_id}/url` |

#### 매개변수

=== "Python"

    !!! warning

        `runs.get_url`에는 `run` 객체나 `project_name`/`project_id` 대체값에서 확인하는 대신 실행의 `project_id`와 `trace_id`를 직접 전달해야 합니다.

    | 이전(`get_run_url`) | 이후(`runs.get_url`) | 참고 |
    |---|---|---|
    | `run` (`RunBase`) | *(제거됨)* | 전체 실행 객체가 필요 없습니다. 식별 필드를 개별적으로 전달하세요 |
    | `project_name` | *(제거됨)* | 대응 항목 없음. 이름만 있다면 프로젝트 UUID를 직접 확인하세요 |
    | `project_id` | `project_id` | **필수**. 여전히 프로젝트(세션) UUID입니다 |
    | *(사용할 수 없음)* | `run_id` | **필수**(위치 인수). 이전에는 `run.id`에서 읽던 실행의 ID |
    | *(사용할 수 없음)* | `trace_id` | **필수**. 이전에는 내부에서 `run`으로부터 읽던 실행의 트레이스 UUID |
    | *(사용할 수 없음)* | `start_time` | 선택 사항. 실행의 시작 시각(RFC3339). 모르면 생략하세요 |

=== "cURL"

    | 이전 | 이후(`GET /api/v2/runs/{run_id}/url`) | 참고 |
    |---|---|---|
    | *(레거시 엔드포인트 없음)* | `run_id` (경로) | **필수** |
    | *(레거시 엔드포인트 없음)* | `project_id` (쿼리) | **필수**. 프로젝트(세션) UUID |
    | *(레거시 엔드포인트 없음)* | `trace_id` (쿼리) | **필수**. 실행의 트레이스 UUID |
    | *(레거시 엔드포인트 없음)* | `start_time` (쿼리) | 선택 사항. 실행의 시작 시각(RFC3339). 모르면 생략하세요 |

#### 응답

=== "Python"

    | 이전 | 이후 | 참고 |
    |---|---|---|
    | `str` (URL) | `RunGetURLResponse.url` | 이제 응답이 객체로 감싸져 있습니다. `.url` 속성을 읽으세요 |

=== "cURL"

    | 이전 | 이후 | 참고 |
    |---|---|---|
    | *(레거시 엔드포인트 없음)* | `{"url": "..."}` | `url` 필드 하나가 있는 JSON 객체 |

### 예제

#### 실행의 URL 가져오기

=== "Python"

    `get_run_url`은 전체 실행 객체를 받습니다. `runs.get_url`은 비동기이며 실행의 `project_id`(이전 v1 스키마의 `session_id`)와 `trace_id`를 개별적으로 전달해야 하고, `start_time`은 선택 사항입니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        run_id = "<run-id>"
        run = client.read_run(run_id)
        url = client.get_run_url(run=run)
        print(url)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            run_id = "<run-id>"
            project_id = "<project-id>"
            run = await client.runs.retrieve(
                run_id,
                project_id=project_id,
                selects=["ID", "PROJECT_ID", "TRACE_ID", "START_TIME"],
            )
            response = await client.runs.get_url(
                run.id,
                project_id=run.project_id,
                trace_id=run.trace_id,
                start_time=run.start_time.isoformat(),  # Optional, but speeds up retrieval
            )
            print(response.url)

        asyncio.run(main())
        ```

=== "cURL"

    REST API에는 레거시 대응 항목이 없습니다. `GET /api/v2/runs/{run_id}/url`에는 실행의 `project_id`와 `trace_id` 쿼리 매개변수가 필요하며, `start_time`은 선택 사항입니다.

    ```bash
    RUN_ID="<run-id>"
    PROJECT_ID="<project-id>"

    RUN=$(curl -s "https://api.smith.langchain.com/api/v2/runs/$RUN_ID?project_id=$PROJECT_ID&selects=TRACE_ID&selects=START_TIME" \
      -H "x-api-key: $LANGSMITH_API_KEY")
    TRACE_ID=$(echo "$RUN" | jq -r '.trace_id')
    START_TIME=$(echo "$RUN" | jq -r '.start_time') # Optional, but speeds up retrieval

    curl "https://api.smith.langchain.com/api/v2/runs/$RUN_ID/url?project_id=$PROJECT_ID&trace_id=$TRACE_ID&start_time=$START_TIME" \
      -H "x-api-key: $LANGSMITH_API_KEY"
    ```

## 함께 보기

- [실행 쿼리하기](smithdb-sdk-migration-query-runs.md)
- [피드백과 주석 대기열](smithdb-sdk-migration-feedback.md)
- [마이그레이션 개요](smithdb-sdk-migration.md)
