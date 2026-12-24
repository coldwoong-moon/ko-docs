<!-- 원문: https://docs.langchain.com/langsmith/analyze-an-experiment | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험 분석하기

이 페이지는 LangSmith에서 [*실험*](evaluation-concepts.md#experiment)을 다룰 때 꼭 필요한 작업을 설명합니다.

- **[실험 하나 분석하기](#analyze-a-single-experiment)**: 실험 결과를 보고 해석하고, 열을 사용자 지정하고, 데이터를 필터링하고, 실행을 비교합니다.
- **[Experiments 탭 보기에서 기준 설정하기](#set-a-baseline-in-the-experiments-tab-view)**: 넘어서고 싶은 데이터셋의 기준을 설정합니다.
- **[Experiments 탭 보기에서 모델, 프롬프트, 도구로 필터링하고 묶기](#filter-and-group-by-models-prompts-and-tools-in-the-experiments-tab-view)**: **Models**, **Prompts**, **Tools** 열을 사용해 **Experiments** 탭 보기의 실험을 필터링하고 묶습니다.
- **[실험 결과를 CSV로 내려받기](#download-experiment-results-as-a-csv)**: 외부 분석과 공유를 위해 실험 데이터를 내보냅니다.
- **[실험 이름 바꾸기](#rename-an-experiment)**: 플레이그라운드와 실험 보기에서 실험 이름을 바꿉니다.

## 실험 하나 분석하기

실험을 실행한 뒤 LangSmith의 실험 보기를 사용해 결과를 분석하고 실험의 성능에 대한 통찰을 얻을 수 있습니다.

### 실험 보기 열기

실험 보기를 열려면 다음과 같이 합니다.

1. **Dataset & Experiments** 페이지에서 해당 [*데이터셋*](evaluation-concepts.md#datasets)을 선택하면 **Experiments** 탭 보기가 열립니다.
2. 보려는 실험의 행을 클릭합니다.

![실험 보기 열기](../../langsmith/img/select-experiment.png.webp)

### 실험 결과 보기

#### 열 사용자 지정하기

기본적으로 실험 보기에는 데이터셋의 각 [예제](evaluation-concepts.md#examples)에 대한 입력, 출력, 참조 출력, 평가의 피드백 점수, 그리고 비용, 토큰 수, 지연 시간, 상태 같은 실험 지표가 표시됩니다.

보기 오른쪽 위의 **Columns** 아이콘을 클릭해 실험 결과를 해석하기 쉽도록 열을 사용자 지정할 수 있습니다.

- **입력, 출력, 참조 출력의 필드를** 별도의 열로 **분리합니다**. 입력/출력/참조 출력이 길고 중요한 필드만 드러내고 싶을 때 특히 유용합니다.
- **열을 숨기고 순서를 바꿔** 분석에 집중할 수 있는 보기를 만듭니다.
- **피드백 점수의 소수점 정밀도를 제어합니다**. 기본적으로 LangSmith는 수치 피드백 점수를 소수점 둘째 자리까지 표시하지만, 최대 여섯째 자리까지 설정할 수 있습니다.
- 실험의 수치 피드백 점수에 대해 **히트맵 임계값을** 높음, 중간, 낮음으로 **설정합니다**. 이 값은 점수 칩이 빨간색 또는 초록색으로 표시되는 기준에 영향을 줍니다.

![열 히트맵 설정](../../langsmith/img/column-heat-map.png.webp)

!!! tip

    데이터셋 전체의 기본 설정을 지정하거나 자신에게만 적용되도록 설정을 임시 저장할 수 있습니다.

#### 정렬과 필터링

피드백 점수로 행을 정렬하려면 열 머리글의 **Sort by** 아이콘을 클릭합니다.

![열 정렬](../../langsmith/img/column-sort.png.webp)

행을 필터링하려면 열 머리글의 아이콘을 클릭하고 필터 설정을 구성합니다.

![열 필터링](../../langsmith/img/column-filter.png.webp)

#### 테이블 보기

실험 보기 오른쪽 위에 있는 세 가지 테이블 보기 아이콘 중 하나를 선택합니다.

- **Compact**: 점수를 빠르게 비교할 수 있도록 각 실행을 한 행으로 표시합니다.
- **Full**: 각 실행의 전체 출력을 표시합니다.
- **Diff**: 각 실행의 참조 출력과 출력 사이의 텍스트 차이를 표시합니다.

![Diff 보기](../../langsmith/img/diff-mode.png.webp)

#### 트레이스 보기

실험 보기에서 아무 행이나 클릭하면 세부 정보 패널이 열리고, 그 실행의 피드백, 입력, 출력, 어트리뷰트와 함께 트레이스가 표시됩니다.

![트레이스 보기](../../langsmith/img/view-trace.png.webp)

실험 뒤에 있는 트레이스를 보려면 실험 보기 오른쪽 위의 **View project** 아이콘을 클릭합니다.

#### 평가자 실행 보기

평가자 점수에 마우스를 올리면 그 평가자 실행에 대한 추가 세부 정보를 볼 수 있습니다. [LLM-as-a-judge 평가자](llm-as-judge.md)는 **Source** 링크를 클릭해 사용된 프롬프트를 보거나, **Evaluator trace**를 클릭해 새 브라우저 탭에서 트레이스를 열 수 있습니다. [반복](repetition.md)이 있는 실험에서는 집계된 평균 점수를 클릭해 모든 개별 실행의 링크를 볼 수 있습니다.

![평가자 실행 보기](../../langsmith/img/evaluator-run.png.webp)

#### 실험 진행 상황 추적하기

플레이그라운드나 SDK로 실행한 실험은 실험 머리글의 진행 표시줄이 완료 상황을 실시간으로 추적합니다. 같은 진행 상황이 실험 테이블의 **Progress** 열에도 나타납니다. 진행 상황은 실행 상태와 평가 상태를 모두 반영합니다. 진행 표시줄에 마우스를 올리면 완료된 실행 수와 평가된 실행 수를 볼 수 있습니다.

!!! note

    SDK로 실행한 실험의 진행 상황 추적에는 다음이 필요합니다.

    - Python: `langsmith>=0.8.16`
    - TypeScript: `langsmith>=0.7.8`

### 메타데이터로 결과 묶기

예제에 메타데이터를 추가해 분류하고 정리할 수 있습니다. 예를 들어 질의응답 데이터셋에서 사실 정확성을 평가한다면 각 질문이 속한 주제 영역을 메타데이터에 넣을 수 있습니다. 메타데이터는 [UI로](manage-datasets-in-application.md#edit-example-metadata) 또는 [SDK로](manage-datasets-programmatically.md#update-single-example) 추가할 수 있습니다.

메타데이터별로 결과를 분석하려면 실험 보기 오른쪽 위의 **Group by** 아이콘을 사용해 원하는 메타데이터 키를 선택합니다. 각 메타데이터 그룹의 평균 피드백 점수, 지연 시간, 총 토큰 수, 비용이 표시됩니다.

!!! info

    2025년 2월 20일 이후에 만든 실험에서만 예제 메타데이터로 묶을 수 있습니다. 그 전에 만든 실험도 메타데이터로 묶을 수 있지만, 메타데이터가 실험 트레이스 자체에 있을 때만 가능합니다.

### 반복

[*반복*](repetition.md)을 사용해 실험을 실행했다면 아무 행이나 클릭해 세부 정보 패널을 엽니다. **Repetition Summary**에는 지표 테이블과 모든 피드백 점수가 표시되며, 출력을 전환하거나 개별 반복을 트레이스와 함께 볼 수 있습니다.

![반복](../../langsmith/img/repetitions.png.webp)

### 다른 실험과 비교하기

실험 보기 오른쪽 위에서 비교할 다른 실험을 선택할 수 있습니다. 두 실험이 어떻게 비교되는지 볼 수 있는 비교 보기가 열립니다. 비교 보기에 대한 자세한 내용은 [실험 결과를 비교하는 방법](compare-experiment-results.md)을 참고하세요.

## Experiments 탭 보기에서 기준 설정하기

테스트를 수십 번 실행하더라도 보통은 넘어서려는 특정 벤치마크가 있습니다. *기준(baseline)*을 설정하면 결과가 이 기준점에 고정되므로, 복잡한 실험 목록에서 개선이나 회귀를 찾아낼 수 있습니다.

기준을 지정하면 다음을 할 수 있습니다.

- 기준 강조하기: 성능이 가장 좋은 실행을 명시적으로 표시해, 반복하는 동안 **Experiments** 탭 보기의 맨 위에 계속 보이게 합니다.
- 차이를 바로 보기: 모든 실험의 성능 차이를 자동으로 표시하므로 직접 나란히 선택할 필요가 없습니다.
- 평가 속도 높이기: 새로운 반복이 현재 성능 기준을 충족하거나 넘는지 빠르게 판단합니다.

![테이블 맨 위에 기준으로 표시된 실험이 있는 Experiments 탭 보기. 다른 실험의 행에는 기준과 비교한 점수가 표시됩니다.](../../langsmith/img/baseline-experiment-view-light.png.webp)

데이터셋의 기준을 설정하려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)의 왼쪽 메뉴에서 **Datasets & Experiments**로 이동합니다.
1. 테이블에서 작업할 데이터셋을 선택합니다.
1. **Experiments** 탭 보기에서 실험 행에 마우스를 올리면 행의 오른쪽 끝에 **Set baseline** 버튼이 나타납니다. 클릭해 기준 실험을 선택합니다.

기준 실험은 테이블 맨 위에 고정되고 이름 옆에 **Baseline** 태그가 붙습니다. 실험을 기준으로 설정하면 테이블의 각 열에 각 실험의 기준 대비 점수가 표시됩니다. 비교할 실험을 여러 개 선택할 때는 기준 실험이 기본 비교 기준이 됩니다.

## Experiments 탭 보기에서 모델, 프롬프트, 도구로 필터링하고 묶기

실험 테이블에는 각 실험에 사용된 모델, 프롬프트, 도구를 보여 주는 **Models**, **Prompts**, **Tools** 열이 있어, 실행 사이에 무엇이 바뀌었는지 한눈에 파악하기 쉽습니다.

플레이그라운드에서 실험을 실행하면 이 열들이 자동으로 채워집니다. SDK로 실험을 실행할 때는 `evaluate()`에 `models`, `prompts`, `tools` 키가 담긴 `metadata` 객체를 전달하세요.

```python
results = client.evaluate(
    target,
    data="my-dataset",
    evaluators=[...],
    metadata={
        "models": "openai:gpt-5.4-mini",
        "prompts": ["my-org/my-prompt:abc12345"],
        "tools": [{"name": "web_search", "description": "Search the web for information"}],
    },
)
```

메타데이터를 사용하는 예제는 [LLM 애플리케이션을 평가하는 방법](evaluate-llm-application.md#run-the-evaluation)을 참고하세요.

이 열들은 데이터셋의 실험 중 하나 이상에 해당 필드가 설정되어 있을 때만 나타납니다. 채워진 뒤에는 열의 값을 클릭해 실험을 필터링하거나 묶을 수 있습니다.

![모델, 프롬프트, 도구 메타데이터 열이 있는 Experiments 탭 보기.](../../langsmith/img/metadata-columns-light.png.webp)

**Experiments** 탭 보기 왼쪽 위에서 모델, 모델 제공자, 프롬프트, 프롬프트 커밋, 도구, 기타 실험 메타데이터로 필터링하고 묶을 수도 있습니다.

![모델, 프롬프트, 도구 메타데이터 열이 있는 Experiments 탭 보기.](../../langsmith/img/metadata-group-by-light.png.webp)

## 실험 결과를 CSV로 내려받기

LangSmith에서는 외부 분석과 공유를 위해 실험 결과를 CSV 파일로 내려받을 수 있습니다. 실험 보기 오른쪽 위의 **Download as CSV** 아이콘을 클릭합니다.

!!! note

    실험 보기에서 적용한 열 사용자 지정, 정렬, 필터링과 관계없이 CSV 내보내기에는 항상 모든 열이 포함됩니다. 열 표시 설정은 화면 표시에만 영향을 주며 내려받은 파일에는 반영되지 않습니다.

!!! note

    실험 결과 내려받기에는 5,000행 제한이 있습니다.

## 실험 이름 바꾸기

!!! note

    실험 이름은 워크스페이스 안에서 고유해야 합니다.

LangSmith UI의 다음 위치에서 실험 이름을 바꿀 수 있습니다.

- **실험 보기**: 실험 이름 옆의 연필 아이콘을 사용해 이름을 바꿉니다.

    ![실험 보기에서 이름 편집](../../langsmith/img/rename-in-experiment-view.png.webp)

- **플레이그라운드**: `pg::prompt-name::model::uuid` 형식의 기본 이름(예: `pg::gpt-5.4-mini::897ee630`)이 자동으로 지정됩니다. 실험을 실행한 직후 플레이그라운드 테이블 머리글에서 이름을 편집해 바꿀 수 있습니다.

    ![플레이그라운드에서 이름 편집](../../langsmith/img/rename-in-playground.png.webp)
