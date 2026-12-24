<!-- 원문: https://docs.langchain.com/langsmith/manage-datasets | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터셋 관리하기

LangSmith는 [*데이터셋*](evaluation-concepts.md#datasets)을 관리하고 다루는 도구를 제공합니다. 이 페이지는 다음과 같은 데이터셋 작업을 설명합니다.

- 시간에 따른 변경을 추적하기 위한 [데이터셋 버전 관리](#version-a-dataset).
- 평가를 위한 데이터셋 [필터링](#evaluate-on-a-filtered-view-of-a-dataset)과 [분할](#evaluate-on-a-dataset-split).
- 공개적으로 [데이터셋 공유하기](#share-a-dataset).
- 다양한 형식으로 [데이터셋 내보내기](#export-a-dataset).

추가 분석과 반복을 위해 [실험](evaluation-concepts.md#experiment)에서 [필터링한 트레이스를 내보내](#export-filtered-traces-from-experiment-to-dataset) 데이터셋으로 되돌리는 방법도 알아봅니다.

!!! tip

    [LangSmith Engine](https://docs.langchain.com/langsmith/engine-recommendations#add-offline-examples)은 프로덕션 트레이스에서 정답 데이터셋 예제를 자동으로 생성할 수 있습니다.

!!! tip

    [`langchain-agent-experiments`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-experiments) 스킬은 코딩 에이전트가 평가 데이터셋을 만들고 유지 관리하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 데이터셋 버전 관리하기

LangSmith에서는 데이터셋의 버전이 관리됩니다. 즉 데이터셋의 예제를 추가, 수정, 삭제할 때마다 데이터셋의 새 버전이 만들어집니다.

### 데이터셋의 새 버전 만들기

데이터셋의 예제를 추가, 수정, 삭제할 때마다 데이터셋의 새 [버전](evaluation-concepts.md#dataset-organization)이 만들어집니다. 이를 통해 시간에 따른 데이터셋의 변경을 추적하고 데이터셋이 어떻게 발전해 왔는지 이해할 수 있습니다.

기본적으로 버전은 변경 시점의 타임스탬프로 정의됩니다. **Examples** 탭에서 데이터셋의 특정 버전(타임스탬프)을 클릭하면 그 시점의 데이터셋 상태를 볼 수 있습니다.

![데이터셋 버전](../../langsmith/img/version-dataset.png.webp)

데이터셋의 과거 버전을 볼 때 예제는 읽기 전용입니다. 이 버전과 최신 버전 사이에 수행된 작업도 볼 수 있습니다.

!!! note

    기본적으로 **Examples** 탭에는 데이터셋의 최신 버전이, **Tests** 탭에는 모든 버전의 실험이 표시됩니다.

**Tests** 탭에서는 서로 다른 버전의 데이터셋에서 실행한 테스트 결과를 볼 수 있습니다.

![데이터셋 버전](../../langsmith/img/version-dataset-tests.png.webp)

### 버전에 태그 붙이기

데이터셋 버전에 태그를 붙여 사람이 읽기 쉬운 이름을 줄 수도 있습니다. 데이터셋 이력에서 중요한 시점을 표시할 때 유용합니다.

예를 들어 데이터셋의 한 버전에 "prod" 태그를 붙이고 LLM 파이프라인에 대한 테스트를 실행하는 데 사용할 수 있습니다.

UI에서는 **Examples** 탭의 **+ Tag this version**을 클릭해 데이터셋 버전에 태그를 붙일 수 있습니다.

![데이터셋에 태그 붙이기](../../langsmith/img/tag-this-version.png.webp)

SDK로도 데이터셋 버전에 태그를 붙일 수 있습니다. 다음은 [Python SDK](https://reference.langchain.com/python/langsmith)로 데이터셋 버전에 태그를 붙이는 예입니다.

```python
from langsmith import Client
from datetime import datetime

client = Client()
initial_time = datetime(2024, 1, 1, 0, 0, 0) # The timestamp of the version you want to tag

# You can tag a specific dataset version with a semantic name, like "prod"
client.update_dataset_tag(
    dataset_name=toxic_dataset_name, as_of=initial_time, tag="prod"
)
```

특정 태그가 붙은 데이터셋 버전으로 평가를 실행하려면 [특정 데이터셋 버전으로 평가하기 절](#evaluate-on-a-specific-dataset-version)을 참고하세요.

## 특정 데이터셋 버전으로 평가하기

!!! note

    이 절을 읽기 전에 다음 내용을 참고하면 도움이 됩니다.

    - [데이터셋 버전 관리하기](#version-a-dataset).
    - [예제 가져오기](manage-datasets-programmatically.md#fetch-examples).

### `list_examples` 사용하기

`evaluate` / `aevaluate`에 예제의 이터러블을 전달해 데이터셋의 특정 버전으로 평가할 수 있습니다. `list_examples` / `listExamples`에서 `as_of` / `asOf`를 사용해 특정 버전 태그의 예제를 가져온 다음 `data` 인수로 전달하세요.

=== "Python"

    ```python
    from langsmith import Client

    ls_client = Client()

    # Assumes actual outputs have a 'class' key.
    # Assumes example outputs have a 'label' key.
    def correct(outputs: dict, reference_outputs: dict) -> bool:
      return outputs["class"] == reference_outputs["label"]

    results = ls_client.evaluate(
        lambda inputs: {"class": "Not toxic"},
        # Pass in filtered data here:
        data=ls_client.list_examples(
          dataset_name="Toxic Queries",
          as_of="latest",  # specify version here
        ),
        evaluators=[correct],
    )
    ```

데이터셋의 뷰를 가져오는 방법은 [프로그램으로 데이터셋 만들고 관리하기](manage-datasets-programmatically.md#fetch-datasets) 페이지에서 자세히 알아보세요.

## 데이터셋의 스플릿 / 필터링된 뷰로 평가하기

!!! note

    이 절을 읽기 전에 다음 내용을 참고하면 도움이 됩니다.

    - [예제 가져오기](manage-datasets-programmatically.md#fetch-examples).
    - [데이터셋 스플릿 만들고 관리하기](manage-datasets-in-application.md#create-and-manage-dataset-splits).

### 데이터셋의 필터링된 뷰로 평가하기

`list_examples` / `listExamples` 메서드를 사용해 데이터셋에서 평가에 사용할 예제의 부분집합을 [가져올](manage-datasets-programmatically.md#fetch-examples) 수 있습니다.

흔한 워크플로 중 하나는 특정 메타데이터 키-값 쌍을 가진 예제를 가져오는 것입니다.

=== "Python"

    ```python
    from langsmith import evaluate

    results = evaluate(
        lambda inputs: label_text(inputs["text"]),
        data=client.list_examples(dataset_name=dataset_name, metadata={"desired_key": "desired_value"}),
        evaluators=[correct_label],
        experiment_prefix="Toxic Queries",
    )
    ```

더 많은 필터링 기능은 이 [방법 안내](manage-datasets-programmatically.md#list-examples-by-structured-filter)를 참고하세요.

### 데이터셋 스플릿으로 평가하기

`list_examples` / `listExamples` 메서드를 사용해 데이터셋의 하나 이상의 [스플릿](evaluation-concepts.md#dataset-organization)으로 평가할 수 있습니다. `splits` 매개변수는 평가할 스플릿의 리스트를 받습니다.

=== "Python"

    ```python
    from langsmith import evaluate

    results = evaluate(
        lambda inputs: label_text(inputs["text"]),
        data=client.list_examples(dataset_name=dataset_name, splits=["test", "training"]),
        evaluators=[correct_label],
        experiment_prefix="Toxic Queries",
    )
    ```

데이터셋의 뷰를 가져오는 자세한 방법은 [데이터셋 가져오기](manage-datasets-programmatically.md#fetch-datasets) 안내를 참고하세요.

## 데이터셋 공유하기

### 데이터셋을 공개적으로 공유하기

!!! warning

    데이터셋을 공개적으로 공유하면 LangSmith 계정이 없는 사람을 포함해 **링크를 가진 누구나 데이터셋 예제, 실험과 관련 실행, 이 데이터셋의 피드백에 접근할 수 있습니다**. 민감한 정보를 공유하지 않는지 확인하세요.

    이 기능은 클라우드에서 호스팅되는 LangSmith에서만 사용할 수 있습니다.

**Dataset & Experiments** 탭에서 데이터셋을 선택하고, **⋮**(페이지 오른쪽 위)를 클릭한 다음 **Share Dataset**을 클릭합니다. 데이터셋 링크를 복사할 수 있는 대화 상자가 열립니다.

![데이터셋 공유](../../langsmith/img/share-dataset.gif.webp)

### 데이터셋 공유 해제하기

1. 공개적으로 공유된 데이터셋의 오른쪽 위에 있는 **Public**을 클릭한 다음 대화 상자에서 **Unshare**를 클릭합니다. ![데이터셋 공유 해제](../../langsmith/img/unshare-dataset.png.webp)

2. **Settings** -> **Shared URLs** 또는 [이 링크](https://smith.langchain.com/settings/shared)를 클릭해 조직의 공개 공유 데이터셋 목록으로 이동한 다음, 공유를 해제할 데이터셋 옆의 **Unshare**를 클릭합니다.

![트레이스 목록 공유 해제](../../langsmith/img/unshare-trace-list.png.webp)

## 데이터셋 내보내기

LangSmith UI에서 LangSmith 데이터셋을 CSV, JSONL 또는 [OpenAI 파인튜닝 형식](https://platform.openai.com/docs/guides/fine-tuning#example-format)으로 내보낼 수 있습니다. 궤적 데이터셋을 내보내지 않고 모델을 파인튜닝하려면 [Smithtune](smithtune.md)을 사용하세요.

**Dataset & Experiments** 탭에서 데이터셋을 선택하고, **⋮**(페이지 오른쪽 위)를 클릭한 다음 **Download Dataset**을 클릭합니다.

![데이터셋 내보내기 버튼](../../langsmith/img/export-dataset-button.gif.webp)

## 실험에서 필터링한 트레이스를 데이터셋으로 내보내기

LangSmith에서 [오프라인 평가](evaluation-concepts.md#offline-evaluations)를 실행한 뒤, 어떤 평가 기준을 충족한 [트레이스](observability-concepts.md#traces)를 데이터셋으로 내보내고 싶을 수 있습니다.

### 실험 트레이스 보기

![필터링한 트레이스 내보내기](../../langsmith/img/export-filtered-trace-to-dataset.png.webp)

먼저 실험 이름 옆의 화살표를 클릭합니다. 그러면 실험에서 생성된 트레이스가 담긴 프로젝트로 이동합니다.

![필터링한 트레이스 내보내기](../../langsmith/img/experiment-tracing-project.png.webp)

여기에서 평가 기준에 따라 트레이스를 필터링할 수 있습니다. 이 예에서는 정확도 점수가 0.5보다 큰 모든 트레이스를 필터링합니다.

![필터링한 트레이스 내보내기](../../langsmith/img/filtered-traces-from-experiment.png.webp)

프로젝트에 필터를 적용한 뒤 데이터셋에 추가할 실행을 여러 개 선택하고 **Add to Dataset**을 클릭합니다.

![필터링한 트레이스 내보내기](../../langsmith/img/add-filtered-traces-to-dataset.png.webp)
