<!-- 원문: https://docs.langchain.com/langsmith/manage-evaluators-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SDK로 평가자 관리하기

SDK를 사용해 프로그램으로 LangSmith 평가자를 만들고, 조회하고, 업데이트하고, 나열하고, 삭제합니다.

LangSmith SDK를 사용해 [평가자](evaluation-concepts.md#evaluators)를 프로그램으로 만들고 관리하세요. SDK로 만든 평가자는 [워크스페이스 수준](administration-overview.md#workspaces) 리소스이며, [UI에서 만든 평가자](evaluators.md#create-an-evaluator-in-the-ui)와 마찬가지로 [LangSmith UI](https://smith.langchain.com)의 **Evaluators** 테이블에 표시됩니다. 데이터셋에 연결해 [오프라인 평가](evaluation-concepts.md#offline-evaluations)를 실행하고, 에이전트 환경에 연결해 [온라인 평가](evaluation-concepts.md#online-evaluations)를 실행할 수 있습니다. SDK를 사용하면 평가자 관리를 자동화하고 평가를 기존 워크플로에 통합할 수 있습니다.

## 사전 준비

SDK로 평가자를 관리하려면 다음이 필요합니다.

- Python: `langsmith>=0.9.8`(PyPI)
- TypeScript: `langsmith>=0.7.16`(npm)

!!! note

    설치와 설정은 [Python SDK 문서](https://reference.langchain.com/python/langsmith)와 [TypeScript SDK 문서](https://reference.langchain.com/javascript/modules/langsmith.html)를 참고하세요.

이 페이지의 예제는 인수 없이 클라이언트를 초기화하므로 `LANGSMITH_API_KEY`와 `LANGSMITH_ENDPOINT` 환경 변수를 읽습니다. [API 키](create-account-api-key.md)는 하드코딩하지 말고 환경 변수로 설정하세요.

다음 예제에서 `<evaluator-uuid>` 같은 자리표시자는 LangSmith의 해당 정보로 바꾸세요. 이 페이지의 모든 Python 비동기 예제는 코드 평가자 만들기 예제에서 보여 주는 것처럼 `async def main(): ... asyncio.run(main())` 안에서 실행된다고 가정합니다.

## 평가자 만들기

### 코드 평가자

코드 평가자는 직접 정의한 함수로 각 실행이나 예제에 점수를 매깁니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()

        created = await client.evaluators.create(
            name="Correctness evaluator",
            type="code",
            code_evaluator={
                "code": "def perform_eval(run, example):\n    return {'score': 1}",
                "language": "python",
            },
        )
        evaluator_id = created.evaluator.id
        print("Created evaluator:", evaluator_id)

    asyncio.run(main())
    ```

### LLM-as-a-judge 평가자

LLM-as-a-judge 평가자는 [프롬프트 허브](prompt-engineering-quickstart.md)의 프롬프트를 참조하고 실행 또는 예제 필드를 프롬프트 변수에 매핑합니다.

!!! note

    프롬프트는 구조화된 프롬프트(`StructuredPrompt` 타입)여야 합니다. `StructuredPrompt`는 프롬프트 템플릿과 출력 스키마를 결합해 모델이 정의된 구조로 데이터를 반환하게 합니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()

        created = await client.evaluators.create(
            name="LLM judge",
            type="llm",
            llm_evaluator={
                "prompt_repo_handle": "<prompt-repo-handle>",
                "commit_hash_or_tag": "<commit-hash-or-tag>",
                "variable_mapping": {
                    "input": "inputs.question",
                    "output": "outputs.answer",
                    "reference": "reference.answer",
                },
            },
        )
        evaluator_id = created.evaluator.id

    asyncio.run(main())
    ```

`prompt_repo_handle`은 프롬프트의 내부 저장소 이름이며 표시 제목이나 URL이 아닙니다. 이 값을 찾으려면 워크스페이스 프롬프트를 나열해 `repo_handle` 필드를 읽거나, LangSmith에서 식별자로 특정 프롬프트를 조회하세요. 프롬프트의 식별자는 다음 형식일 수 있습니다.

- `promptName`(비공개 프롬프트). 예: `my-prompt`.
- `owner/promptName`(공개 프롬프트). 예: `langchain-ai/correctness`.

=== "Python"

    ```python
    # List workspace prompts and read each repo handle
    for prompt in client.list_prompts(limit=10).repos:
        print("prompt-repo-handle:", prompt.repo_handle)   # value to use for prompt_repo_handle
        print("prompt-full-name:", prompt.full_name)     # display name
        print("description:", prompt.description)

    # Or retrieve a specific prompt by identifier
    prompt = client.get_prompt("<prompt-identifier>")
    print("prompt-repo-handle:", prompt.repo_handle)
    ```

## 평가자 조회하기

ID로 단일 평가자를 가져와 이름, 유형, 피드백 키, 실행 규칙을 포함한 설정을 읽습니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()
        evaluator_id = "<evaluator-uuid>"

        evaluator = await client.evaluators.retrieve(evaluator_id)
        print(evaluator.name)
        print(evaluator.type)
        print(evaluator.feedback_keys)
        print(evaluator.run_rules)

    asyncio.run(main())
    ```

## 평가자 업데이트하기

평가자 유형에 맞는 필드를 전달합니다. 코드 평가자는 `code_evaluator`, LLM-as-a-judge 평가자는 `llm_evaluator`입니다. `update`는 전달한 필드만 변경합니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()

        # Update a code evaluator
        code_evaluator_id = "<code-evaluator-uuid>"

        updated = await client.evaluators.update(
            code_evaluator_id,
            name="Updated correctness evaluator",
            code_evaluator={
                "code": "def perform_eval(run, example):\n    return {'score': 0.8}",
                "language": "python",
            },
        )
        print(updated.evaluator.name if updated.evaluator else None)

        # Update the name and prompt of an LLM-as-a-judge evaluator
        llm_evaluator_id = "<llm-evaluator-uuid>"

        await client.evaluators.update(
            llm_evaluator_id,
            name="Updated LLM judge",
            llm_evaluator={
                "prompt_repo_handle": "<prompt-repo-handle>",
                "commit_hash_or_tag": "<commit-hash-or-tag>",
            },
        )

    asyncio.run(main())
    ```

### 런타임 설정 구성하기

LLM-as-a-judge 평가자는 트레이스에 점수를 매기는 방식을 제어하는 추가 설정을 받습니다.

- **`variable_mapping`**: 실행 또는 예제 필드를 판정자 프롬프트 변수에 매핑합니다. 평가자가 실행될 때 적용됩니다.
- **`use_corrections_dataset`** 및 **`num_few_shot_examples`**: 사람의 점수 교정을 통한 퓨샷 학습을 활성화합니다. 평가자가 에이전트 환경이나 데이터셋에 연결되어 있고 교정이 제출된 경우에만 적용됩니다.

!!! note

    이 설정은 `update`를 호출할 때가 아니라 다음 평가 실행에서 적용됩니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()
        llm_evaluator_id = "<llm-evaluator-uuid>"

        await client.evaluators.update(
            llm_evaluator_id,
            llm_evaluator={
                "prompt_repo_handle": "<prompt-repo-handle>",
                "commit_hash_or_tag": "<commit-hash-or-tag>",
                "variable_mapping": {
                    "input": "inputs.question",
                    "output": "outputs.answer",
                },
                "use_corrections_dataset": True,
                "num_few_shot_examples": 3,
            },
        )

    asyncio.run(main())
    ```

## 평가자 나열하기

이름, 유형, 피드백 키, 연결된 리소스, 태그 값으로 필터링하고, 결과를 정렬하거나 페이지로 나눕니다. 반환된 객체를 직접 순회하면 `list()`가 일치하는 모든 항목을 자동으로 페이지로 넘기며 가져옵니다. `limit`은 전체 결과 수가 아니라 요청당 페이지 크기(1~100)를 설정합니다. `sort_by`는 선택 사항이며 `created_at` 또는 `updated_at`을 받고 기본값은 `created_at`입니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()

        # Read a single page of results
        page = await client.evaluators.list(
            name_contains="correctness",
            type="code",
            limit=10,
        )
        for evaluator in page.evaluators:
            print(evaluator.id, evaluator.name, evaluator.type)

        # Collect every match into a list
        evaluators = [
            evaluator
            async for evaluator in client.evaluators.list(feedback_key="correctness", limit=20)
        ]

        # Filter, sort, and paginate
        page = await client.evaluators.list(
            feedback_key="correctness",
            name_contains="judge",
            resource_id=["<environment-or-dataset-uuid>"],
            tag_value_id=["<tag-value-uuid>"],
            type="llm",
            sort_by="updated_at",  # "created_at" (default) or "updated_at"
            sort_by_desc=False,
            limit=20,
            offset=0,
        )

    asyncio.run(main())
    ```

## 평가자 지출 추적하기

평가자의 예상 USD 지출과 트레이스 수를 조회합니다.

- **`period_start`**: `2026-06-29`처럼 날짜만 있는 ISO 문자열. 날짜와 시간을 함께 전달하면 400 오류가 반환됩니다.

    - **기간**: `period_start`는 `period_start`와 그 뒤 6일을 포함하는 고정된 7일 기간을 시작합니다. 이 기간은 반열린 구간 `[period_start, period_start + 7 days)`이므로 `period_end`(`period_start`에 7일을 더한 날짜)는 제외됩니다. 예를 들어 `period_start`가 `2026-06-29`이면 `2026-06-29`부터 `2026-07-05`까지 포함하고 `2026-07-06`은 제외합니다.

- **`type`**: 결과의 범위를 단일 평가자 유형인 `llm` 또는 `code`로 지정합니다. 모든 유형을 포함하려면 생략합니다.
- **빈 결과**: 해당 기간에 기록된 지출이 없으면 반환되는 `groups` 리스트가 비어 있습니다.

!!! note

    `group_by`, `evaluator_id`, `session_id`(에이전트 환경의 `tracer_session_id`), `dataset_id` 중 정확히 하나를 전달하세요.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()
        evaluator_uuid = "<evaluator-uuid>"
        start_date = "<period-start-date>" # for example, "2026-06-29"

        # Spend for a single evaluator
        spend = await client.evaluators.spend(
            period_start=start_date,
            evaluator_id=evaluator_uuid,
        )
        for group in spend.groups or []:
            print(group.evaluator_name, group.total_spend_usd, group.total_trace_count)

        # Group spend by evaluator
        spend_by_evaluator = await client.evaluators.spend(
            period_start=start_date,
            group_by="evaluator",
            type="llm",
        )
        print("Group by evaluator")
        for group in spend_by_evaluator.groups or []:
            print(group.evaluator_name, group.total_spend_usd, group.total_trace_count)

        # Group spend by resource
        spend_by_resource = await client.evaluators.spend(
            period_start=start_date,
            group_by="resource",
            type="llm",
        )
        print("Group by resource")
        for group in spend_by_resource.groups or []:
            print(group.session_name, group.dataset_name, group.total_spend_usd, group.total_trace_count)

        # Group spend by run_rule
        spend_by_run_rule = await client.evaluators.spend(
            period_start=start_date,
            group_by="run_rule",
            type="llm",
        )
        print("Group by run_rule")
        for group in spend_by_run_rule.groups or []:
            print(group.run_rule_name, group.total_spend_usd, group.total_trace_count)

    asyncio.run(main())
    ```

## 평가자 삭제하기

에이전트 환경이나 데이터셋에 연결되어 있는 평가자는 삭제할 수 없습니다. 평가자를 삭제하기 전에 평가자를 참조하는 실행 규칙을 삭제하려면 `delete_run_rules`를 `true`로 설정하세요.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()
        evaluator_id = "<evaluator-uuid>"

        await client.evaluators.delete(
            evaluator_id,
            delete_run_rules=True, # run rules referencing the evaluator are deleted first
        )

    asyncio.run(main())
    ```

## 관련 문서

- [평가자 관리하기](evaluators.md): LangSmith UI에서 평가자를 보고 관리합니다.
- [LLM-as-a-judge 온라인 평가자 설정하기](online-evaluations-llm-as-judge.md): LangSmith UI에서 LLM-as-a-judge 온라인 평가자를 설정합니다.
- [온라인 코드 평가자 설정하기](online-evaluations-code.md): LangSmith UI에서 온라인 코드 평가자를 설정합니다.
