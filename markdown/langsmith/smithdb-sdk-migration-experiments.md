<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration-experiments | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터셋 실험 실행을 SmithDB로 마이그레이션하기

LangSmith SDK의 데이터셋 실험 실행 메서드를 SmithDB 기반의 대응 메서드로 마이그레이션합니다.

이 메서드들은 데이터셋 실험에 연결된 실행을 쿼리합니다. 사용 중단 날짜, 최소 SDK 버전, 모든 메서드에 적용되는 에이전트 프롬프트는 [SmithDB 기반 API로 마이그레이션하기](smithdb-sdk-migration.md)를 참고하세요.

## 데이터셋 실험 실행: 쿼리

데이터셋 예제를 각 예제에 대해 기록된 실험 실행과 함께 쿼리합니다. 하나 이상의 `experiment_ids`를 받으므로 여러 실험의 실행을 나란히 볼 수 있으며, 결과는 커서로 페이지를 나눈 페이지로 반환됩니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.get_experiment_results()` | `client.datasets.experiment_runs.query()` |

    !!! note

        `client.datasets.experiment_runs.query()`는 이제 비동기입니다. `await`로 호출하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/datasets/experiment_runs/ExperimentRunsResource/query)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/datasets/{dataset_id}/runs` | `POST /api/v2/datasets/{dataset_id}/experiment-runs` |

    매개변수와 필드의 전체 목록은 [API 문서](https://docs.langchain.com/langsmith/smith-api/datasets/fetch-experiment-runs-for-dataset-examples)를 참고하세요.

#### 쿼리 매개변수

=== "Python"

    !!! warning

        `experiment_ids`는 필수이며 `session_ids`를 대체합니다. 값은 여전히 실험 추적 프로젝트 UUID입니다. 실험의 이름만 알고 있다면 먼저 ID를 확인하세요. `client.read_project(project_name="my-experiment").id`를 사용하거나, 비동기 코드에서는 `await client.aread_project(project_name="my-experiment")`를 사용합니다.

    | 이전(`get_experiment_results`) | 이후(`datasets.experiment_runs.query`) | 참고 |
    |---|---|---|
    | `project_id` | `experiment_ids` | `get_experiment_results`는 프로젝트/실험 하나를 받았지만, 새 메서드는 비어 있지 않은 필수 리스트를 받습니다 |
    | `limit` | *(제거됨)* | 요청별 배치 크기에는 `page_size`를 사용하세요 |
    | *(사용할 수 없음)* | `page_size` | 요청별 결과 수(기본값 20, 최대 100) |
    | *(내부에서 처리)* | `cursor` | 다음 페이지를 가져오려면 이전 페이지의 `next_cursor`를 전달하세요 |
    | `preview` | `selects` | `selects`를 생략하면 실행 ID만 반환됩니다. 미리보기에는 `INPUTS_PREVIEW`와 `OUTPUTS_PREVIEW`를, 전체 페이로드에는 `INPUTS`와 `OUTPUTS`를 사용하세요 |
    | *(노출되지 않음)* | `sort` | 피드백 점수로 정렬하려면 `{by, order}`를 사용하세요 |
    | `filters` | `filters` | 변경 없음. 실험 UUID 문자열을 필터 표현식에 매핑합니다 |
    | `comparative_experiment_id` | `comparative_experiment_id` | 변경 없음 |
    | *(노출되지 않음)* | `example_ids` | 선택적 예제 UUID 필터, 최대 1000개 |

=== "cURL"

    !!! warning

        `experiment_ids`는 필수이며 `session_ids`를 대체합니다. 값은 여전히 실험 추적 프로젝트 UUID입니다. 실험의 이름만 알고 있다면 먼저 ID를 확인하세요. `GET /api/v1/sessions?name=my-experiment`를 호출하고 `.[0].id`를 사용합니다.

    | 이전(`POST /api/v1/datasets/{dataset_id}/runs` 본문) | 이후(`POST /api/v2/datasets/{dataset_id}/experiment-runs` 본문) | 참고 |
    |---|---|---|
    | `session_ids` | `experiment_ids` | 이름 변경. 필수이며 비어 있지 않아야 합니다 |
    | `limit` | *(제거됨)* | 요청별 배치 크기에는 `page_size`를 사용하세요 |
    | *(사용할 수 없음)* | `page_size` | 요청별 결과 수(기본값 20, 최대 100) |
    | `offset` | `cursor` | 숫자 오프셋 대신 이전 페이지의 `next_cursor`를 전달하세요 |
    | `preview` | `selects` | `selects`를 생략하면 실행 ID만 반환됩니다. 미리보기에는 `INPUTS_PREVIEW`와 `OUTPUTS_PREVIEW`를, 전체 페이로드에는 `INPUTS`와 `OUTPUTS`를 사용하세요 |
    | `sort_params` | `sort` | 형태가 `{sort_by, sort_order}`에서 `{by, order}`로 변경되었습니다 |
    | `filters` | `filters` | 변경 없음. 실험 UUID 문자열을 필터 표현식에 매핑합니다 |
    | `comparative_experiment_id` | `comparative_experiment_id` | 변경 없음 |
    | `example_ids` | `example_ids` | 변경 없음, 최대 1000개 |
    | `format=csv` | *(제거됨)* | 새 엔드포인트는 JSON만 반환합니다 |
    | `include_annotator_detail` | *(제거됨)* | 새 JSON 대응 항목이 없습니다 |

#### 응답 필드

각 페이지 항목은 단순한 `Run`이 아니라 데이터셋 예제와 그 예제에 대해 생성된 실행을 짝지은 것입니다. `runs` 필드에는 [실행 쿼리하기](#response-fields)가 반환하는 것과 같은 `Run` 객체가 들어 있습니다. 실행별 필드는 해당 절을 참고하세요. 아래 표는 항목의 나머지 부분, 즉 `runs`와 함께 있는 예제 필드를 설명합니다.

=== "Python"

    `get_experiment_results`는 `examples_with_runs` 이터레이터가 있는 실험 결과를 반환했습니다. `datasets.experiment_runs.query`는 페이지로 나뉜 페이지 객체(`page.items`, `page.next_cursor`)를 반환하며, 각 항목에는 다음이 있습니다.

    | 필드 | 참고 |
    |---|---|
    | `id` | 데이터셋 예제 UUID |
    | `dataset_id` | 상위 데이터셋 UUID |
    | `name` | 설정된 경우 예제 이름 |
    | `created_at` / `modified_at` | 예제 타임스탬프 |
    | `inputs` / `outputs` | 예제 입력과 참조 출력 페이로드 |
    | `metadata` | 예제 메타데이터 |
    | `source_run_id` | 있는 경우 예제를 만든 원본 실행의 UUID |
    | `attachment_urls` | 첨부 파일 이름별 미리 서명된 다운로드 URL |
    | `runs` | 이 예제의 실행. [실행 쿼리하기](#response-fields)를 참고하세요 |

=== "cURL"

    `POST /api/v1/datasets/{dataset_id}/runs`는 JSON 배열을 반환했습니다. `POST /api/v2/datasets/{dataset_id}/experiment-runs`는 `{ "items": [...], "next_cursor": "..." }`를 반환하며, 각 항목에는 다음이 있습니다.

    | 필드 | 참고 |
    |---|---|
    | `id` | 데이터셋 예제 UUID |
    | `dataset_id` | 상위 데이터셋 UUID |
    | `name` | 설정된 경우 예제 이름 |
    | `created_at` / `modified_at` | 예제 타임스탬프 |
    | `inputs` / `outputs` | 예제 입력과 참조 출력 페이로드 |
    | `metadata` | 예제 메타데이터 |
    | `source_run_id` | 있는 경우 예제를 만든 원본 실행의 UUID |
    | `attachment_urls` | 첨부 파일 이름별 미리 서명된 다운로드 URL |
    | `runs` | 이 예제의 실행. [실행 쿼리하기](#response-fields)를 참고하세요 |

### 예제

#### 실험 실행을 쿼리하고 미리보기 필드 요청하기

=== "Python"

    `preview=True`는 잘린 입력/출력을 자동으로 반환했습니다. 새 API에서는 이를 명시적으로 요청하세요. 같은 잘린 형태를 얻으려면 `selects`에 `INPUTS_PREVIEW`와 `OUTPUTS_PREVIEW`를, 잘리지 않은 값을 얻으려면 `INPUTS`/`OUTPUTS`를 전달하세요. `selects`를 생략하면 `id`만 반환됩니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        experiment_id = client.read_project(project_name=experiment_name).id
        results = client.get_experiment_results(
            project_id=experiment_id,
            limit=20,
            preview=True,
        )
        examples_with_runs = list(results["examples_with_runs"])
        ```

    === "After"

        ```python title="After"
        from langsmith import Client
        import asyncio

        async def main():
            client = Client()
            experiment_id = client.read_project(project_name=experiment_name).id
            page = await client.datasets.experiment_runs.query(
                str(dataset_id),
                experiment_ids=[str(experiment_id)],
                page_size=20,
                selects=["ID", "NAME", "STATUS", "INPUTS_PREVIEW", "OUTPUTS_PREVIEW"],
            )
            return page.items

        examples_with_runs = asyncio.run(main())
        ```

=== "cURL"

    `preview: true`는 잘린 입력/출력을 자동으로 반환했습니다. 새 API에서는 이를 명시적으로 요청하세요. 같은 잘린 형태를 얻으려면 `selects`에 `INPUTS_PREVIEW`와 `OUTPUTS_PREVIEW`를, 잘리지 않은 값을 얻으려면 `INPUTS`/`OUTPUTS`를 전달하세요. `selects`를 생략하면 `id`만 반환됩니다.

    === "Before"

        ```bash title="Before"
        curl -X POST "https://api.smith.langchain.com/api/v1/datasets/$DATASET_ID/runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg eid "$EXPERIMENT_ID" '{
            "session_ids": [$eid],
            "limit": 20,
            "preview": true
          }')"
        ```

    === "After"

        ```bash title="After"
        curl -X POST "https://api.smith.langchain.com/api/v2/datasets/$DATASET_ID/experiment-runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg eid "$EXPERIMENT_ID" '{
            "experiment_ids": [$eid],
            "page_size": 20,
            "selects": ["ID", "NAME", "STATUS", "INPUTS_PREVIEW", "OUTPUTS_PREVIEW"]
          }')"
        ```

#### 결과를 페이지 단위로 가져오기

아래 두 예제는 모두 필요한 만큼의 페이지에 걸쳐 최대 100개의 결과를 가져온 다음 중지합니다. 따라서 두 예제는 "한 페이지" 대 "전체"가 아니라 서로 비교할 수 있는 작업입니다. 사용 사례에 맞게 `100`/`page_size` 값을 조정하세요.

=== "Python"

    `get_experiment_results`는 내부에서 페이지를 나누어 가져오고 총 `limit`개의 결과가 반환되면 중지합니다. `datasets.experiment_runs.query`에는 총개수를 제한하는 `limit`가 없습니다. 반환된 페이지를 `async for`로 순회하고 충분히 얻으면 `break`하세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        experiment_id = client.read_project(project_name=experiment_name).id
        # get_experiment_results paginated internally; increase `limit` to fetch
        # more results in a single call. There is no cursor to pass in manually.
        results = client.get_experiment_results(
            project_id=experiment_id,
            limit=100,
        )
        examples_with_runs = list(results["examples_with_runs"])
        ```

    === "After"

        ```python title="After"
        from langsmith import Client
        import asyncio

        async def main():
            client = Client()
            experiment_id = client.read_project(project_name=experiment_name).id
            page = await client.datasets.experiment_runs.query(
                str(dataset_id),
                experiment_ids=[str(experiment_id)],
                page_size=1,
            )
            runs = []
            async for run in page:
                runs.append(run)
                if len(runs) >= 100:
                    break
            return runs

        examples_with_runs = asyncio.run(main())
        ```

=== "cURL"

    원시 HTTP에는 자동 페이지 처리 도우미가 없습니다. 다음 페이지를 가져오려면 이전 응답의 `next_cursor`를 `cursor`로 다시 전달하세요.

    === "Before"

        ```bash title="Before"
        curl -X POST "https://api.smith.langchain.com/api/v1/datasets/$DATASET_ID/runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg eid "$EXPERIMENT_ID" '{
            "session_ids": [$eid],
            "limit": 20,
            "offset": 20
          }')"
        ```

    === "After"

        ```bash title="After"
        curl -X POST "https://api.smith.langchain.com/api/v2/datasets/$DATASET_ID/experiment-runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg eid "$EXPERIMENT_ID" --arg cursor "$NEXT_CURSOR" '{
            "experiment_ids": [$eid],
            "page_size": 20,
            "cursor": $cursor
          }')"
        ```

#### 피드백 점수로 정렬하기

피드백 점수로 데이터셋 예제를 정렬합니다. 단일 실험을 쿼리할 때만 지원됩니다. Go와 Java에서는 레거시 `sort_params.sort_by`/`sort_params.sort_order`를 대체하며(이제 `sort.by`/`sort.order`), Python과 TypeScript는 새 API에서 처음으로 정렬을 사용할 수 있습니다.

=== "Python"

    `get_experiment_results`는 피드백 점수 정렬을 지원하지 않았습니다.

    === "Before"

        ```python
        # get_experiment_results did not support sorting results by feedback score.
        ```

    === "After"

        ```python title="After"
        from langsmith import Client
        import asyncio

        async def main():
            client = Client()
            experiment_id = client.read_project(project_name=experiment_name).id
            page = await client.datasets.experiment_runs.query(
                str(dataset_id),
                experiment_ids=[str(experiment_id)],
                sort={"by": "feedback.correctness", "order": "ASC"},
            )
            return page.items

        examples_with_runs = asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash title="Before"
        curl -X POST "https://api.smith.langchain.com/api/v1/datasets/$DATASET_ID/runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg eid "$EXPERIMENT_ID" '{
            "session_ids": [$eid],
            "sort_params": {
              "sort_by": "correctness",
              "sort_order": "ASC"
            }
          }')"
        ```

    === "After"

        ```bash title="After"
        curl -X POST "https://api.smith.langchain.com/api/v2/datasets/$DATASET_ID/experiment-runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg eid "$EXPERIMENT_ID" '{
            "experiment_ids": [$eid],
            "sort": {
              "by": "feedback.correctness",
              "order": "ASC"
            }
          }')"
        ```

## 함께 보기

- [스레드](smithdb-sdk-migration-threads.md)
- [피드백과 주석 대기열](smithdb-sdk-migration-feedback.md)
- [마이그레이션 개요](smithdb-sdk-migration.md)
