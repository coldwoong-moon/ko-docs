<!-- 원문: https://docs.langchain.com/langsmith/annotation-queues-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프로그램으로 피드백과 주석 대기열 관리하기

LangSmith SDK를 사용해 피드백 설정과 [주석 대기열](evaluation-concepts.md#human) 루브릭을 프로그램으로 관리하고, 검토할 실행과 스레드를 대기열에 추가합니다. 재사용할 수 있는 피드백 스키마(정확도 점수나 통과/실패 판단 등)를 워크스페이스 수준에서 정의한 다음, 사용자 지정 지침과 함께 특정 대기열에 배정합니다. 이렇게 하면 버전 관리, 에이전트 전반의 자동화, 일관성을 확보할 수 있으며, CI/CD 파이프라인이나 여러 환경에 평가 설정을 복제할 때 특히 유용합니다.

!!! info

    이 안내에서는 Python과 TypeScript SDK를 사용합니다. 설치와 설정은 [Python SDK 문서](https://reference.langchain.com/python/langsmith)와 [TypeScript SDK 문서](https://reference.langchain.com/javascript/langsmith)를 참고하세요.

!!! note

    반복되는 문제에 대해 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)이 제안하는 자유 형식의 인수 기준을 검토하려면 [어서션 사용하기](assertions.md)를 참고하세요.

## 피드백 계층

LangSmith는 구조화된 사람 피드백에 3계층 아키텍처를 사용합니다.

1. **피드백 설정**: 평가 지표의 스키마를 정하는, 워크스페이스 전체에 적용되는 피드백 키 정의입니다. 예를 들어 "accuracy"를 0~1의 연속형 점수로, "correctness"를 통과/실패의 범주형 선택으로 정의할 수 있습니다. 이 설정은 워크스페이스의 모든 주석 대기열에서 재사용할 수 있습니다.
1. **주석 대기열 루브릭 항목**: 특정 대기열에서 [실행](observability-concepts.md#runs)을 검토할 때 주석 작성자가 어떤 피드백 설정을 작성해야 하는지 결정하는 대기열별 배정입니다. 각 루브릭 항목에는 사용자 지정 설명, 특정 점수 값에 대한 안내, 피드백의 필수 여부, 앞선 답변에 따라 항목을 표시하거나 필수로 만드는 조건을 포함할 수 있습니다.
1. **피드백**: 주석 작성자가 특정 [실행](observability-concepts.md#runs)에 제출하는 개별 점수와 값입니다. 정의한 스키마를 사용해 수집한 실제 평가 데이터입니다. [LangSmith의 피드백](observability-concepts.md#feedback)에 대해 자세히 알아보세요.

## 피드백 설정

### 피드백 설정 만들기

피드백 설정은 피드백 키의 스키마를 정의합니다. 연속형 점수, 범주형 선택, 자유 형식 텍스트 중 하나입니다. 고유한 키가 워크스페이스 안에서 각 설정을 식별하며, 주석 작성자가 그 지표에 대한 피드백을 어떻게 제출할 수 있는지를 지정합니다.

!!! note

    이미 있는 동일한 설정으로 [`create_feedback_config`](https://reference.langchain.com/python/langsmith/client/Client/create_feedback_config)를 호출하면 기존 설정을 반환합니다. 같은 키에 다른 설정이 이미 있으면 시스템이 400 오류를 발생시킵니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    # Continuous score
    client.create_feedback_config(
        "accuracy",
        feedback_config={
            "type": "continuous",
            "min": 0,
            "max": 1,
        },
        is_lower_score_better=False,
    )

    # Categorical
    client.create_feedback_config(
        "correctness",
        feedback_config={
            "type": "categorical",
            "categories": [
                {"value": 1, "label": "Pass"},
                {"value": 0, "label": "Fail"},
            ],
        },
    )

    # Freeform text
    client.create_feedback_config(
        "notes",
        feedback_config={"type": "freeform"},
    )
    ```

- **연속형**(`"accuracy"`): 0에서 1까지의 숫자 척도를 정의합니다. `is_lower_score_better` 매개변수는 값이 낮을수록 더 좋은 성능을 나타내는지를 가리킵니다. 평점 척도나 백분율 기반 지표에 연속형 설정을 사용하세요.
- **범주형**(`"correctness"`): 연관된 값이 있는 미리 정의된 선택지를 제공합니다. 각 범주에는 `value`(점수 매기기와 분석에 사용)와 `label`(주석 작성자에게 표시)이 필요합니다. 이진 선택이나 다중 클래스 분류에 범주형 설정을 사용하세요.
- **자유 형식**(`"notes"`): 미리 정의된 구조 없이 개방형 텍스트를 입력할 수 있습니다. 정성적 관찰이나 설명에 자유 형식 설정을 사용하세요.

### 피드백 설정 나열하기

[`list_feedback_configs`](https://reference.langchain.com/python/langsmith/client/Client/list_feedback_configs)로 피드백 설정을 조회해 워크스페이스에서 사용할 수 있는 평가 기준을 확인합니다. 모든 설정을 나열하거나 특정 키로 필터링할 수 있습니다. 반환된 각 설정 객체에는 키, 타입, 구성 세부 정보(`min`/`max` 또는 `categories` 등), `is_lower_score_better` 같은 메타데이터가 포함됩니다.

=== "Python"

    ```python
    # List all configs
    for config in client.list_feedback_configs():
        print(f"{config.feedback_key}: {config.feedback_config}")

    # Filter by specific keys
    for config in client.list_feedback_configs(
        feedback_key=["accuracy", "correctness"]
    ):
        print(config.feedback_key)
    ```

### 피드백 설정 업데이트하기

[`update_feedback_config`](https://reference.langchain.com/python/langsmith/client/Client/update_feedback_config)로 특정 필드를 업데이트해 기존 피드백 설정을 수정합니다. 이 메서드는 제공한 필드만 변경하며 나머지는 그대로 유지됩니다. 다른 구성 설정을 보존하는 부분 업데이트입니다.

=== "Python"

    ```python
    client.update_feedback_config(
        "accuracy",
        is_lower_score_better=True,
    )
    ```

`feedback_config`를 전달하면 범주 목록을 포함한 설정 전체가 대체됩니다. 다중 선택 설정을 다중 선택으로 유지하려면 새 설정에 `allows_multiple_categories`를 포함하세요.

#### 범주 추가 또는 제거하기

큰 범주 목록을 다시 보내지 않고 변경하려면 `add_feedback_categories`와 `remove_feedback_categories`로 개별 범주를 추가하거나 제거합니다. 두 메서드 모두 설정의 다른 범주와 `allows_multiple_categories` 설정을 유지합니다.

!!! note

    이 메서드를 사용하려면 `langsmith>=0.15.0`(Python) 또는 `langsmith>=0.12.0`(TypeScript)이 필요합니다. 셀프 호스팅 LangSmith에는 v0.18 이상이 필요합니다. 이전 버전은 변경을 무시하고 설정을 변경 없이 반환합니다.

=== "Python"

    ```python
    # Add categories. Values and labels must not match existing ones.
    client.add_feedback_categories(
        "topics",
        [{"value": 3, "label": "warranty"}],
    )

    # Remove categories by value, not label.
    client.remove_feedback_categories("topics", [2])
    ```

범주를 제거해도 그 값으로 이미 기록된 피드백은 바뀌지 않습니다. 범주형 설정은 범주를 두 개 이상 유지해야 하므로, 제거 후 두 개 미만이 남으면 422 오류로 실패합니다.

### 피드백 설정 삭제하기

[`delete_feedback_config`](https://reference.langchain.com/python/langsmith/client/Client/delete_feedback_config)로 워크스페이스에서 피드백 설정을 제거합니다. 이는 설정을 삭제된 것으로 표시하지만 시스템에서 영구히 제거하지는 않는 소프트 삭제입니다. 필요하면 나중에 같은 키로 설정을 다시 만들 수 있습니다.

=== "Python"

    ```python
    client.delete_feedback_config("accuracy")
    ```

## 주석 대기열 루브릭 항목

루브릭 항목은 특정 주석 대기열에 피드백 설정을 배정합니다. 그 대기열에서 [실행](observability-concepts.md#runs)을 검토할 때 주석 작성자에게 어떤 피드백 양식이 표시되는지, 각 양식이 필수인지 선택인지를 제어합니다.

### 루브릭 항목이 있는 대기열 만들기

[`create_annotation_queue`](https://reference.langchain.com/python/langsmith/client/Client/create_annotation_queue)로 주석 대기열을 만들고 루브릭 항목을 통해 피드백 설정을 배정합니다. 각 루브릭 항목은 키로 피드백 설정을 참조하며, 이 특정 대기열에서 주석 작성자에게 어떻게 표시되는지를 사용자 지정합니다.

이 예제는 루브릭 항목이 세 개 있는 대기열을 만듭니다. 대기열 수준의 `rubric_instructions`는 주석 인터페이스 위쪽에 표시되는 일반적인 안내를 제공합니다.

=== "Python"

    ```python
    queue = client.create_annotation_queue(
        name="QA Review Queue",
        description="Review LLM outputs for accuracy and correctness",
        rubric_instructions="Score each response. Add notes for anything unusual.",
        rubric_items=[
            {
                "feedback_key": "accuracy",
                "description": "How accurate is the response?",
                "score_descriptions": {
                    "0": "Completely wrong",
                    "1": "Perfectly accurate",
                },
                "is_required": True,
            },
            {
                "feedback_key": "correctness",
                "description": "Did the response pass or fail?",
                "value_descriptions": {
                    "Pass": "Factually correct",
                    "Fail": "Contains errors",
                },
                "is_required": True,
            },
            {
                "feedback_key": "notes",
                "description": "Any additional observations",
                "is_required": False,
            },
        ],
    )
    ```

- `feedback_key`: 기존 피드백 설정의 키입니다(먼저 만들어야 합니다).
- `description`: 이 지표에 관해 주석 작성자에게 제공하는 대기열별 안내입니다.
- `score_descriptions` / `value_descriptions`: 특정 값의 의미를 설명하는 선택적 레이블입니다(연속형 설정에는 `score_descriptions`, 범주형에는 `value_descriptions` 사용).
- `is_required`: 주석 작성자가 제출하기 전에 이 피드백을 반드시 완료해야 하는지 여부입니다.

### 기존 대기열의 루브릭 항목 업데이트하기

[`update_annotation_queue`](https://reference.langchain.com/python/langsmith/client/Client/update_annotation_queue)로 주석 대기열에 배정된 루브릭 항목을 수정합니다. 이 작업은 루브릭 항목 목록 전체를 대체하므로 유지하려는 모든 항목을 포함해야 합니다. 포함하지 않은 항목은 제거됩니다.

대기열 ID가 필요하며, 대기열을 만들 때 또는 대기열을 나열해 얻을 수 있습니다.

!!! note

    루브릭 항목을 업데이트하면 전체 목록이 대체됩니다. 유지하려는 모든 항목을 포함하세요.

=== "Python"

    ```python
    client.update_annotation_queue(
        queue.id,
        rubric_items=[
            {"feedback_key": "accuracy", "is_required": True},
            {"feedback_key": "correctness", "is_required": True},
            {
                "feedback_key": "tone",
                "description": "Is the tone appropriate?",
                "is_required": False,
            },
        ],
    )
    ```

업데이트에서 항목의 `required_if`나 `visible_if`를 생략하면 항목은 현재 조건을 유지합니다. 조건을 지우려면 `None`(Python) 또는 `null`(TypeScript)을 전달하세요.

### 루브릭 항목에 조건 추가하기

조건을 사용하면 루브릭 항목이 앞선 항목의 답변에 따라 달라지므로, 검토자에게는 해당되는 경우에만 후속 질문이 표시됩니다. 각 루브릭 항목은 두 가지 선택적 조건 필드를 받습니다.

- **`required_if`**: 항목이 항상 표시되며, 조건이 성립하는 동안에만 필수입니다.
- **`visible_if`**: 조건이 성립할 때까지 항목이 숨겨집니다. 표시된 뒤에는 `is_required`를 따릅니다.

!!! note

    루브릭 항목 조건에는 `langsmith>=0.15.0`(Python) 또는 `langsmith>=0.12.0`(TypeScript)이 필요합니다.

각 조건 객체에는 `"all"` 또는 `"any"`인 `join`과 `rules` 목록이 있습니다. 각 규칙은 같은 루브릭에서 앞에 있는 항목의 `key`, `op`, 일치시킬 범주 `values`를 지정합니다.

- **`is`**: 앞선 항목의 답변이 주어진 하나의 값입니다.
- **`is_one_of`**: 앞선 항목의 답변이 주어진 값 중 하나입니다.
- **`is_empty`**: 앞선 항목에 답변이 없습니다. 값을 받지 않습니다.
- **`is_not_empty`**: 앞선 항목에 답변이 있습니다. 값을 받지 않습니다.

규칙의 값은 레이블이 아니라 범주 값입니다. 다중 선택 항목의 경우 선택된 범주 중 하나라도 일치하면 `is`와 `is_one_of`가 성립합니다.

다음 예제는 검토자가 응답을 실패로 표시한 경우에만 실패 이유를 묻습니다.

=== "Python"

    ```python
    client.update_annotation_queue(
        queue.id,
        rubric_items=[
            {"feedback_key": "correctness", "is_required": True},
            {
                "feedback_key": "failure_reason",
                "description": "Why did the response fail?",
                "is_required": True,
                "visible_if": {
                    "join": "all",
                    "rules": [{"key": "correctness", "op": "is", "values": [0]}],
                },
            },
        ],
    )
    ```

규칙은 루브릭에서 앞에 나타나는 항목만 참조할 수 있습니다. 뒤에 있는 항목이나 항목 자신을 참조하는 규칙은 422 오류로 실패합니다. 조건은 LangSmith가 저장하고 검토 보기가 적용합니다. 피드백을 직접 기록하는 경우 API는 조건을 강제하지 않습니다.

### 다른 대기열로 루브릭 복사하기

`read_annotation_queue`는 대기열의 루브릭 항목을 순서대로, 각각 사용하는 피드백 설정과 함께 반환합니다. 루브릭을 복사하려면 그 항목들을 다른 대기열의 `rubric_items`에 그대로 전달합니다.

!!! note

    피드백 설정과 함께 루브릭 항목을 읽으려면 `langsmith>=0.15.0`(Python) 또는 `langsmith>=0.12.0`(TypeScript)이 필요합니다.

=== "Python"

    ```python
    source = client.read_annotation_queue(source_queue_id)

    client.update_annotation_queue(
        target_queue_id,
        rubric_instructions=source.rubric_instructions,
        rubric_items=source.rubric_items,
    )
    ```

업데이트는 루브릭 항목 목록 전체를 대체하므로, 대상 대기열의 루브릭이 대체됩니다. 대상의 기존 항목을 유지하려면 업데이트하기 전에 두 목록을 합치세요.

## 대기열에 실행과 스레드 추가하기

주석 대기열 `items` 리소스를 사용해 단일 실행 주석 대기열에 [실행](observability-concepts.md#runs)과 [스레드](observability-concepts.md#threads)를 추가합니다. 요청 하나에 실행 항목과 스레드 항목을 섞어 묶을 수 있으므로, 이 방법으로 UI [추가 흐름](annotation-queues.md#assign-runs-and-threads-to-a-single-run-queue)이 지원하는 모든 것을 할 수 있습니다.

!!! note

    `items` 리소스에는 `langsmith>=0.10.13`(Python) 또는 `langsmith>=0.8.8`(TypeScript)과 버전 `0.16.14` 이상의 LangSmith 백엔드가 필요합니다.

각 항목은 `item_type`을 `RUN` 또는 `THREAD`로 설정합니다.

- **RUN 항목**에는 `run_id`가 필요합니다. 실행의 위치를 직접 특정하는 `project_id`와 `start_time`도 함께 제공하세요.
- **THREAD 항목**에는 `thread_id`와 `project_id`가 필요합니다.

SDK로 이 ID들을 확인합니다.

- **`project_id`**: 에이전트 환경의 `tracer_session_id`입니다. `client.sessions.resolve()`로 [에이전트 환경을 확인](resolve-an-agent.md#resolve-an-agent-and-query-its-runs)하고 반환된 `session_id`를 사용합니다.
- **`run_id`**: `client.runs.query()`로 실행을 쿼리합니다. 각 실행은 RUN 항목에 필요한 필드인 `id`, `project_id`, `start_time`을 제공합니다.
- **`thread_id`**: `client.threads.query()`로 스레드를 쿼리합니다. 각 결과는 `thread_id`를 제공합니다.

!!! note

    에이전트 환경을 확인하려면 최신 SDK와 LangSmith 버전이 필요하며, BYOC 데이터 플레인에서는 사용할 수 없습니다. 요구 사항과 BYOC 대안은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

[LangSmith UI](https://smith.langchain.com)에서도 이 ID들을 찾을 수 있습니다.

- **`project_id`**: 에이전트 환경의 `tracer_session_id`입니다. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 환경 이름 옆의 **ID** 배지를 클릭하고 **Tracing Project ID**를 복사합니다. 이 API들이 프로젝트 ID를 받는 이유는 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.
- **`run_id`**: [세부 정보 보기](view-traces.md#details-view)에서 실행을 열고 실행 이름 옆의 **ID** 배지를 클릭해 실행 ID를 복사합니다.
- **`thread_id`**: 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택한 다음 **Threads** 탭을 엽니다. **Thread ID** 열의 값을 복사합니다.

추가한 실행 항목의 트레이스 보존을 연장하려면 `extend_trace_retention=True`를 전달합니다. 조직이나 워크스페이스에서 [확장 트레이스 보존을 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)했다면 보존을 연장하지 않고 항목이 추가됩니다. 응답은 추가된 항목마다 하나의 요소가 있는 `items` 배열을 담은 봉투(envelope)입니다.

!!! note

    Python에서 `annotation_queues.items.create`는 비동기이므로 이벤트 루프 안에서 `await`하세요.

=== "Python"

    ```python
    import asyncio

    async def main():
        queue_name = "<queue_name>"
        project_id = "<project_id>"
        run_id = "<run_id>"
        thread_id = "<thread_id>"

        # Look up the annotation queue by name to get its ID.
        queue = next(client.list_annotation_queues(name=queue_name), None)
        if queue is None:
            raise SystemExit(f"No annotation queue named {queue_name!r}")

        # Fetch the run to add by id + project_id. runs.retrieve() requires
        # `selects` (uppercase RunSelectField names) to return fields like
        # start_time.
        run = await client.runs.retrieve(
            run_id=run_id,
            project_id=project_id,
            selects=["ID", "PROJECT_ID", "START_TIME"],
        )

        response = await client.annotation_queues.items.create(
            str(queue.id),
            items=[
                {
                    "item_type": "RUN",
                    "run_id": run_id,
                    "project_id": project_id,
                    "start_time": run.start_time,
                },
                {
                    "item_type": "THREAD",
                    "thread_id": thread_id,
                    "project_id": project_id,
                },
            ],
        )

        # response.items contains one entry per added item.
        for item in response.items or []:
            print(item.id, item.item_type)

    asyncio.run(main())
    ```

!!! note

    실행만 추가하는 경우 [`add_runs_to_annotation_queue`](https://reference.langchain.com/python/langsmith/client/Client/add_runs_to_annotation_queue)도 여전히 동작하며, 스레드를 추가하지 않을 때는 가장 간단한 방법입니다. 스레드를 추가하거나 실행과 스레드를 섞어 추가하는 새 코드에서는 `items` 리소스를 사용해야 합니다.

## 피드백 설정 타입(상세)

### 연속형

연속형 설정은 최솟값과 최댓값이 있는 숫자 평점 척도를 정의합니다. 주석 작성자는 범위 안의 어떤 값이든 선택할 수 있으므로, 정확도, 품질, 관련성 같은 차원을 숫자 척도로 점수 매기는 데 적합합니다.

=== "Python"

    ```python
    # Simple continuous score
    client.create_feedback_config(
        "accuracy",
        feedback_config={
            "type": "continuous",
            "min": 0,
            "max": 1,
        },
    )

    # Continuous with labeled points on the scale
    client.create_feedback_config(
        "quality",
        feedback_config={
            "type": "continuous",
            "min": 1,
            "max": 5,
            "categories": [
                {"value": 1, "label": "Poor"},
                {"value": 3, "label": "Average"},
                {"value": 5, "label": "Excellent"},
            ],
        },
    )
    ```

첫 번째 예제는 레이블이 없는 0~1 척도를 보여 줍니다. 두 번째 예제는 주석 작성자가 각 값의 의미를 이해하도록 척도에 레이블이 붙은 기준점("Poor", "Average", "Excellent" 등)이 있는 `categories`를 추가하는 방법을 보여 줍니다. 이 레이블은 선택 사항이지만 주석 작성자가 척도를 해석하는 방식의 일관성을 높일 수 있습니다.

### 범주형

범주형 설정은 주석 작성자가 고를 수 있는 미리 정의된 이산적 선택지를 제공합니다. 각 범주에는 `value`(점수 매기기와 분석에 사용하는 숫자 식별자)와 `label`(주석 작성자에게 표시되는 텍스트)이 있어야 합니다. 범주를 최소 2개 정의해야 합니다.

이진 결정(통과/실패, 정답/오답), 다중 클래스 분류(감성, 주제 범주) 또는 고정된 이산적 선택지가 있는 모든 평가에 범주형 설정을 사용하세요. 범주형 설정에는 `min`이나 `max`를 설정하지 마세요.

=== "Python"

    ```python
    # Binary pass/fail
    client.create_feedback_config(
        "correctness",
        feedback_config={
            "type": "categorical",
            "categories": [
                {"value": 1, "label": "Pass"},
                {"value": 0, "label": "Fail"},
            ],
        },
    )

    # Multi-class
    client.create_feedback_config(
        "sentiment",
        feedback_config={
            "type": "categorical",
            "categories": [
                {"value": 0, "label": "Negative"},
                {"value": 1, "label": "Neutral"},
                {"value": 2, "label": "Positive"},
            ],
        },
    )
    ```

첫 번째 예제는 이진 통과/실패 설정을 보여 줍니다. 두 번째 예제는 선택지가 세 개인 감성 다중 클래스 설정을 보여 줍니다. 숫자 값이 있으므로 범주형 피드백에 대해서도 집계 점수를 계산할 수 있습니다.

#### 여러 개 선택 허용하기

검토자가 한 항목에서 둘 이상의 범주를 고를 수 있게 하려면 `allows_multiple_categories`를 설정합니다. 대화가 다루는 모든 주제에 태그를 붙이는 것처럼 다중 레이블 분류 체계에 사용하세요. 이 플래그의 기본값은 `false`이며 범주형 설정에만 적용됩니다.

!!! note

    `allows_multiple_categories`에는 `langsmith>=0.15.0`(Python) 또는 `langsmith>=0.12.0`(TypeScript)이 필요합니다.

=== "Python"

    ```python
    client.create_feedback_config(
        "topics",
        feedback_config={
            "type": "categorical",
            "categories": [
                {"value": 0, "label": "billing"},
                {"value": 1, "label": "shipping"},
                {"value": 2, "label": "returns"},
            ],
            "allows_multiple_categories": True,
        },
    )
    ```

검토자가 검토 창에서 범주를 여러 개 고르면 LangSmith는 각 선택을 설정의 키 아래에 별도의 피드백 항목으로 저장하며, 범주 레이블은 `value`로, 범주 값은 `score`로 저장합니다. 선택을 해제하면 해당 항목이 삭제됩니다. SDK로 다중 선택 답변을 기록하려면 범주마다 피드백 항목을 하나씩 만드세요.

다중 선택 키 아래에는 실행 하나에 점수가 여러 개 있을 수 있으므로, 복합 평가자에는 다중 선택 키를 포함할 수 없습니다.

### 자유 형식

자유 형식 설정을 사용하면 주석 작성자가 미리 정의된 구조나 제약 없이 개방형 텍스트 피드백을 제공할 수 있습니다. 이 타입에는 `min`, `max`, `categories` 필드가 없으며 주석 작성자는 원하는 텍스트를 무엇이든 입력할 수 있습니다.

자유 형식 피드백은 미묘한 통찰을 포착하는 데 유용하지만, 구조화된 피드백 타입에 비해 집계하고 분석하기가 어렵습니다.

=== "Python"

    ```python
    client.create_feedback_config(
        "notes",
        feedback_config={"type": "freeform"},
    )
    ```

## 유효성 검사 규칙

| 타입 | min/max | categories | 제약 |
|------|---------|-----------|-------------|
| `continuous` | 선택 | 선택(레이블이 붙은 척도 지점) | `min < max`, 범주 값은 [`min`, `max`] 범위 안 |
| `categorical` | 설정하면 안 됨 | 필수, 최소 2개 | 고유한 값과 레이블 |
| `freeform` | 설정하면 안 됨 | 설정하면 안 됨 | 해당 없음 |

## 레퍼런스

### 피드백 설정 타입

| 타입 | 필드 | 설명 |
|------|--------|-------------|
| `continuous` | `min`, `max` | 범위 안의 숫자 점수 |
| `categorical` | categories(`{value, label}`의 목록) | 미리 정의된 선택지에서 선택 |
| `freeform` | 없음 | 자유 텍스트 입력 |

### 루브릭 항목 필드

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `feedback_key` | `string` | 필수. 기존 피드백 설정 키와 일치해야 합니다. |
| `description` | `string` | 주석 작성자에게 이 항목에 대한 안내를 표시합니다. |
| `score_descriptions` | `Record<string, string>` | 특정 점수 값의 레이블(연속형). |
| `value_descriptions` | `Record<string, string>` | 특정 범주 값의 레이블(범주형). |
| `is_required` | `boolean` | 주석 작성자가 제출하기 전에 이 항목을 반드시 완료해야 하는지 여부. 기본값은 false입니다. |
| `required_if` | `object` | 앞선 항목에 대한 조건. 조건이 성립하는 동안에만 항목이 필수입니다. [루브릭 항목에 조건 추가하기](#add-conditions-to-rubric-items)를 참고하세요. |
| `visible_if` | `object` | 앞선 항목에 대한 조건. 조건이 성립할 때까지 항목이 숨겨집니다. [루브릭 항목에 조건 추가하기](#add-conditions-to-rubric-items)를 참고하세요. |

### 피드백 설정 필드

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `allows_multiple_categories` | `boolean` | 범주형 전용. 검토자가 둘 이상의 범주를 선택할 수 있는지 여부. 기본값은 false입니다. |
