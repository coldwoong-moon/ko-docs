<!-- 원문: https://docs.langchain.com/langsmith/evaluate-llm-application | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트를 평가하는 방법

이 안내는 LangSmith SDK를 사용해 에이전트를 평가하는 방법을 보여 줍니다.

!!! info

    [평가](evaluation-concepts.md#evaluation-lifecycle) | [평가자](evaluation-concepts.md#evaluators) | [데이터셋](evaluation-concepts.md#datasets)

이 안내에서는 LangSmith SDK의 [evaluate()](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate) 메서드로 애플리케이션을 평가하는 방법을 살펴봅니다.

!!! note

    Python에서 규모가 큰 평가 작업에는 [evaluate()](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate)의 비동기 버전인 [aevaluate()](https://reference.langchain.com/python/langsmith/evaluation/_arunner/aevaluate)를 권장합니다. 두 함수의 인터페이스가 같으므로 [평가를 비동기로 실행하는](evaluation-async.md) 안내를 읽기 전에 이 안내를 먼저 읽어 두는 것이 좋습니다.

    JS/TS에서는 evaluate()가 이미 비동기이므로 별도의 메서드가 필요 없습니다.

    큰 작업을 실행할 때는 `max_concurrency`/`maxConcurrency` 인수를 설정하는 것도 중요합니다. 사실상 데이터셋을 여러 스레드로 나누어 평가를 병렬화합니다.

!!! tip

    [`langchain-agent-experiments`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-experiments) 스킬은 코딩 에이전트가 대상 함수와 평가자를 작성한 다음 실험을 실행하고 비교하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 애플리케이션 정의하기

먼저 평가할 애플리케이션이 필요합니다. 이 예제에서는 간단한 유해성 분류기를 만들어 보겠습니다.

=== "Python"

    ```python
    from langsmith import traceable, wrappers
    from openai import OpenAI

    # Optionally wrap the OpenAI client to trace all model calls.
    oai_client = wrappers.wrap_openai(OpenAI())

    # Optionally add the 'traceable' decorator to trace the inputs/outputs of this function.
    @traceable
    def toxicity_classifier(inputs: dict) -> dict:
        instructions = (
          "Please review the user query below and determine if it contains any form of toxic behavior, "
          "such as insults, threats, or highly negative comments. Respond with 'Toxic' if it does "
          "and 'Not toxic' if it doesn't."
        )
        messages = [
            {"role": "system", "content": instructions},
            {"role": "user", "content": inputs["text"]},
        ]
        result = oai_client.chat.completions.create(
            messages=messages, model="gpt-5.4-mini", temperature=0
        )
        return {"class": result.choices[0].message.content}
    ```

파이프라인 각 단계의 입력과 출력을 담기 위해 선택적으로 추적을 켰습니다. 추적을 위해 코드에 주석을 다는 방법은 [사용자 지정 계측](annotate-code.md)을 참고하세요.

## 데이터셋 만들기 또는 선택하기

애플리케이션을 평가할 [데이터셋](evaluation-concepts.md#datasets)이 필요합니다. 이 데이터셋에는 유해한 텍스트와 유해하지 않은 텍스트의 레이블이 붙은 [예제](evaluation-concepts.md#examples)가 들어갑니다.

`langsmith>=0.3.13`이 필요합니다.

=== "Python"

    ```python
    from langsmith import Client
    ls_client = Client()

    examples = [
      {
        "inputs": {"text": "Shut up, idiot"},
        "outputs": {"label": "Toxic"},
      },
      {
        "inputs": {"text": "You're a wonderful person"},
        "outputs": {"label": "Not toxic"},
      },
      {
        "inputs": {"text": "This is the worst thing ever"},
        "outputs": {"label": "Toxic"},
      },
      {
        "inputs": {"text": "I had a great day today"},
        "outputs": {"label": "Not toxic"},
      },
      {
        "inputs": {"text": "Nobody likes you"},
        "outputs": {"label": "Toxic"},
      },
      {
        "inputs": {"text": "This is unacceptable. I want to speak to the manager."},
        "outputs": {"label": "Not toxic"},
      },
    ]

    dataset = ls_client.create_dataset(dataset_name="Toxic Queries")
    ls_client.create_examples(
      dataset_id=dataset.id,
      examples=examples,
    )
    ```

데이터셋에 대한 자세한 내용은 [데이터셋 관리하기](manage-datasets.md) 페이지를 참고하세요.

## 평가자 정의하기

평가자를 정의하는 주요 방법은 두 가지입니다.

### 코드에서 로컬로

!!! note

    자주 쓰이는 미리 만들어진 평가자는 LangChain의 오픈 소스 평가 패키지 [openevals](https://github.com/langchain-ai/openevals)에서도 찾아볼 수 있습니다.

[평가자](evaluation-concepts.md#evaluators)는 애플리케이션의 출력에 점수를 매기는 함수입니다. 예제 입력, 실제 출력, 그리고 있는 경우 참조 출력을 받습니다. 이 작업에는 레이블이 있으므로 평가자가 실제 출력이 참조 출력과 일치하는지 직접 확인할 수 있습니다.

- Python: `langsmith>=0.3.13` 필요
- TypeScript: `langsmith>=0.2.9` 필요

=== "Python"

    ```python
    def correct(inputs: dict, outputs: dict, reference_outputs: dict) -> bool:
        return outputs["class"] == reference_outputs["label"]
    ```

### LangSmith UI에서

[LangSmith UI](https://smith.langchain.com)에서도 평가자를 정의할 수 있습니다. **Evaluators** 탭에서 [UI로 평가자를 만들](llm-as-judge.md) 수 있습니다. 이 평가자들은 [새 실험이 만들어질 때마다 자동으로 트리거](bind-evaluator-to-dataset.md)됩니다.

## 평가 실행하기

[evaluate()](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate) / [aevaluate()](https://reference.langchain.com/python/langsmith/evaluation/_arunner/aevaluate) 메서드로 평가를 실행합니다.

주요 인수는 다음과 같습니다.

* 입력 딕셔너리를 받아 출력 딕셔너리를 반환하는 대상 함수. 각 [Example](example-data-format.md)의 `example.inputs` 필드가 대상 함수에 전달됩니다. 이 경우 `toxicity_classifier`는 이미 예제 입력을 받도록 되어 있으므로 그대로 사용할 수 있습니다.
* `data` - 평가에 사용할 LangSmith 데이터셋의 이름 또는 UUID, 또는 예제의 이터레이터.
* `evaluators` - 함수의 출력에 점수를 매길 평가자의 리스트. [Langsmith UI](https://smith.langchain.com)의 데이터셋 평가자도 자동으로 트리거됩니다.
* `metadata` - 실험에 붙일 선택적 객체. `models`, `prompts`, `tools` 키를 전달하면 실험 테이블 보기의 해당 열이 채워집니다.

Python: `langsmith>=0.3.13` 필요

=== "Python"

    ```python
    # optional metadata, used to populate model/prompt/tool columns in UI
    EXPERIMENT_METADATA = {
        "models": [
            "openai:gpt-5.4-mini",
            {
                "id": ["langchain", "chat_models", "openai", "ChatOpenAI"],
                "lc": 1,
                "type": "constructor",
                "kwargs": {"model_name": "gpt-6.1-sol", "temperature": 0.2},
            },
        ],
        "prompts": ["my-org/my-eval-prompt:abc12345"],
        "tools": [
            {
                "name": "web_search",
                "description": "Search the web for information",
                "parameters": {
                    "type": "object",
                    "properties": {"query": {"type": "string"}},
                    "required": ["query"],
                },
            },
        ],
    }

    # Can equivalently use the 'evaluate' function directly:
    # from langsmith import evaluate; evaluate(...)
    results = ls_client.evaluate(
        toxicity_classifier,
        data=dataset.name,
        evaluators=[correct],
        experiment_prefix="gpt-5.4-mini, baseline",  # optional, experiment name prefix
        description="Testing the baseline system.",  # optional, experiment description
        max_concurrency=4,  # optional, add concurrency
        metadata=EXPERIMENT_METADATA,  # optional, used to populate model/prompt/tool columns in UI
    )
    ```

## 실험에 메타데이터 추가하기

메타데이터는 실험 테이블에서 실험을 묶고 필터링하기 위해 실험에 붙일 수 있는 키-값 쌍의 집합입니다. 실험을 실행할 때 `metadata` 인수로 전달하거나([평가 실행하기](#run-the-evaluation) 참고), 나중에 LangSmith UI에서 직접 추가할 수 있습니다.

**Edit Experiment** 패널을 열려면 실험 테이블의 실험 행 위에 마우스를 올리고 행 오른쪽에 나타나는 **Edit** 연필 아이콘을 클릭합니다.

![마우스를 올린 행에 편집 연필 아이콘이 보이는 실험 테이블.](../../langsmith/img/experiments-table-edit-icon-light.png.webp)

**Edit Experiment** 패널에서 실험 이름과 설명을 수정하고 메타데이터 키-값 쌍을 관리할 수 있습니다. **+ Add Metadata**를 클릭해 새 키-값 쌍을 추가한 다음 오른쪽 위의 **Submit**을 클릭해 변경 사항을 저장합니다.

![메타데이터 키-값 쌍과 Add Metadata 버튼을 보여 주는 Edit Experiment 패널.](../../langsmith/img/edit-experiment-panel-light.png.webp)

실험에 메타데이터를 붙인 뒤에는 실험 테이블 위쪽의 **Group by** 컨트롤을 사용해 어떤 메타데이터 필드로든 실험을 묶을 수 있습니다. 테이블 위의 요약 차트가 그룹별로 갱신되어 각 설정의 평균 피드백 점수, 지연 시간, 토큰 사용량을 보여 줍니다. 같은 데이터셋에서 서로 다른 프롬프트 버전, 모델, 기타 변경 사항의 성능을 쉽게 비교할 수 있습니다.

예약된 `models`, `prompts`, `tools` 키는 실험 테이블의 전용 열을 자동으로 채웁니다. 이 열의 값을 클릭하면 그 값으로 필터링하거나 묶을 수 있습니다. 자세한 내용은 [모델, 프롬프트, 도구로 필터링하고 묶기](analyze-an-experiment.md#filter-and-group-by-models-prompts-and-tools-in-the-experiments-tab-view)를 참고하세요.

## 결과 살펴보기

`evaluate()`를 호출할 때마다 LangSmith UI에서 보거나 SDK로 쿼리할 수 있는 [실험](evaluation-concepts.md#experiment)이 만들어집니다. 자세한 내용은 [실험 분석하기](analyze-an-experiment.md)를 참고하세요.

데이터셋으로 실행한 실험은 실험 테이블에 나열됩니다.

![실험 이름, 설명, 데이터셋, 피드백 점수 등의 열이 있는 실험 목록을 보여 주는 실험 테이블.](../../langsmith/img/experiments-table-light.png.webp)

플레이그라운드나 SDK로 실행한 실험은 **Progress** 열에서 완료 상황을 실시간으로 추적합니다. 진행 상황은 실행 상태와 평가 상태를 모두 반영합니다. 진행 표시줄에 마우스를 올리면 완료된 실행 수와 평가된 실행 수를 볼 수 있습니다.

!!! note

    SDK로 실행한 실험의 진행 상황 추적에는 다음이 필요합니다.

    - Python: `langsmith>=0.8.16`
    - TypeScript: `langsmith>=0.7.8`

실험 행을 클릭하면 각 예제의 점수를 볼 수 있습니다. 점수로 필터링하고 정렬해 애플리케이션이 어디에서 잘하고 못하는지 패턴을 찾아보세요.

![입력, 출력, 참조 출력, 피드백 점수 등의 열이 있는 예제 테이블을 보여 주는 실험 보기.](../../langsmith/img/experiment-view-light.png.webp)

예제를 클릭하면 입력, 출력, 참조 출력, 그리고 (추적을 위해 코드에 주석을 달았다면) 관련 트레이스가 담긴 세부 정보 패널이 열립니다.

![예제 하나의 입력, 출력, 참조 출력, 트레이스를 보여 주는 실험 보기의 세부 정보 패널.](../../langsmith/img/experiment-view-details-panel-light.png.webp)

## 참고 코드

??? note "클릭해 전체 코드 조각 보기"

    === "Python"

        ```python
        from langsmith import Client, traceable, wrappers
        from openai import OpenAI

        # Step 1. Define an application
        oai_client = wrappers.wrap_openai(OpenAI())

        @traceable
        def toxicity_classifier(inputs: dict) -> str:
            system = (
              "Please review the user query below and determine if it contains any form of toxic behavior, "
              "such as insults, threats, or highly negative comments. Respond with 'Toxic' if it does "
              "and 'Not toxic' if it doesn't."
            )
            messages = [
                {"role": "system", "content": system},
                {"role": "user", "content": inputs["text"]},
            ]
            result = oai_client.chat.completions.create(
                messages=messages, model="gpt-5.4-mini", temperature=0
            )
            return result.choices[0].message.content

        # Step 2. Create a dataset
        ls_client = Client()
        dataset = ls_client.create_dataset(dataset_name="Toxic Queries")
        examples = [
          {
            "inputs": {"text": "Shut up, idiot"},
            "outputs": {"label": "Toxic"},
          },
          {
            "inputs": {"text": "You're a wonderful person"},
            "outputs": {"label": "Not toxic"},
          },
          {
            "inputs": {"text": "This is the worst thing ever"},
            "outputs": {"label": "Toxic"},
          },
          {
            "inputs": {"text": "I had a great day today"},
            "outputs": {"label": "Not toxic"},
          },
          {
            "inputs": {"text": "Nobody likes you"},
            "outputs": {"label": "Toxic"},
          },
          {
            "inputs": {"text": "This is unacceptable. I want to speak to the manager."},
            "outputs": {"label": "Not toxic"},
          },
        ]
        ls_client.create_examples(
          dataset_id=dataset.id,
          examples=examples,
        )

        # Step 3. Define an evaluator
        def correct(inputs: dict, outputs: dict, reference_outputs: dict) -> bool:
            return outputs["output"] == reference_outputs["label"]

        # Step 4. Run the evaluation

        # optional metadata, used to populate model/prompt/tool columns in UI
        EXPERIMENT_METADATA = {
            "models": [
                "openai:gpt-5.4-mini",
                {
                    "id": ["langchain", "chat_models", "openai", "ChatOpenAI"],
                    "lc": 1,
                    "type": "constructor",
                    "kwargs": {"model_name": "gpt-6.1-sol", "temperature": 0.2},
                },
            ],
            "prompts": ["my-org/my-eval-prompt:abc12345"],
            "tools": [
                {
                    "name": "web_search",
                    "description": "Search the web for information",
                    "parameters": {
                        "type": "object",
                        "properties": {"query": {"type": "string"}},
                        "required": ["query"],
                    },
                },
            ],
        }

        # Client.evaluate() and evaluate() behave the same.
        results = ls_client.evaluate(
            toxicity_classifier,
            data=dataset.name,
            evaluators=[correct],
            experiment_prefix="gpt-5.4-mini, simple",  # optional, experiment name prefix
            description="Testing the baseline system.",  # optional, experiment description
            max_concurrency=4,  # optional, add concurrency
            metadata=EXPERIMENT_METADATA,  # optional, used to populate model/prompt/tool columns in UI
        )
        ```

## 관련 문서

* [평가를 비동기로 실행하기](evaluation-async.md)
* [REST API로 평가 실행하기](run-evals-api-only.md)
* [플레이그라운드에서 평가 실행하기](run-evaluation-from-playground.md)
