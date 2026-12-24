<!-- 원문: https://deepeval.com/tutorials/summarization-agent/evaluation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 요약기 평가하기

이전 섹션에서는 다음을 수행하는 회의 요약 에이전트를 만들었습니다.

- 요약을 생성합니다
- 실행 항목을 생성합니다

요약 에이전트 같은 LLM 애플리케이션을 평가하기 위해 `deepeval`의 단일 턴 [`LLMTestCase`](../../docs/evaluation-test-cases.md)를 사용합니다

![입력이 선택적인 호출된 도구와 검색 컨텍스트를 거쳐 실제 출력으로 흐르고, 옆에 선택적인 참조 필드가 있는 단일 LLM 상호작용](../../../../deepeval/media/diagrams/in-house/evaluation/llm-test-case.webp)

요약 에이전트는 단일 턴 LLM 애플리케이션입니다. 즉, 회의록을 `input`으로 제공하면 에이전트가 요약과 실행 항목 목록을 출력으로 생성합니다. 코드에서 이런 단위 상호작용은 `LLMTestCase`로 표현합니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="...", # Your transcript
    actual_output="..." # The summary or action items
)
```

!!! tip "Tip"
    이 경우 요약 에이전트는 두 번의 개별 LLM 호출을 합니다.

    1. 요약 생성
    2. 실행 항목 생성

    특별한 경우이므로 요약기의 `summarize()` 호출 한 번에 대해 테스트 케이스 2개를 만들겠습니다. 즉, `LLMTestCase`는 애플리케이션의 구체적인 요구에 맞게 조정할 수 있고 그래야 합니다.

## 테스트 환경 설정하기

이와 같은 요약 에이전트를 평가할 때 사용할 수 있는 주요 방식은 하나입니다.

- **데이터셋 사용** - 데이터베이스나 데이터셋에서 이전 회의록을 가져옵니다. 회의 요약기를 만들고 있으므로 요약하려는 회의록이 이미 있을 수 있습니다. 이 회의록을 데이터베이스에 저장하고 언제든지 가져와 요약기를 평가할 수 있습니다.

### 데이터셋

회의록을 저장하기 위한 데이터베이스를 유지 관리하는 것이 어려울 수 있고, 매번 접근하는 것도 번거로울 수 있습니다. 이런 경우 `deepeval`의 [데이터셋](../../docs/evaluation-datasets.md)을 사용할 수 있습니다.
데이터셋은 클라우드에 저장하고 코드 몇 줄만으로 언제든지 가져올 수 있는 `Golden`의 모음입니다. 이를 사용하면 런타임에 LLM을 호출해 테스트 케이스를 만들 수 있습니다.

![평가 전에는 골든이 LLM 앱을 거치고 평가 중에는 테스트 케이스로 나오는 평가 데이터셋 다이어그램](../../../../deepeval/media/diagrams/in-house/datasets/goldens-to-test-cases.webp)

??? note "DeepEval의 골든에 대해 알아보려면 여기를 클릭하세요"

    데이터셋은 골든 리스트로만 만들 수 있습니다. `Golden`은 `deepeval`에서 테스트 케이스보다 더 유연한 대안이며, **골든을 사용하는 것이 데이터셋을 초기화하는 권장 방법입니다**. 테스트 케이스와 달리 `Golden`은 다음과 같습니다.

    - 만들 때 `actual_output`이 필요 없습니다
    - `expected_output`과 `expected_tools` 같은 예상 결과를 저장합니다
    - 완전한 테스트 케이스가 되기 전의 템플릿 역할을 합니다

### 골든 만들기

각각 다른 회의록에 해당하는 `input`으로 표현된 수많은 골든이 담긴 데이터셋을 만들 수 있으며, 나중에 런타임에 LLM을 호출해 `actual_output`을 채워 `LLMTestCase`를 만드는 데 사용할 수 있습니다. 폴더의 회의록을 순회하며 골든을 만드는 방법은 다음과 같습니다.

```python
import os

from deepeval.dataset import Golden

documents_path = "path/to/documents/folder"
transcripts = []

for document in os.listdir(documents_path):
    if document.endswith(".txt"):
        file_path = os.path.join(documents_path, document)
        with open(file_path, "r") as file:
            transcript = file.read().strip()
        transcripts.append(transcript)

goldens = []
for transcript in transcripts:
    golden = Golden(
        input=transcript
    )
    goldens.append(golden)
```

아래와 같이 골든이 제대로 만들어졌는지 확인할 수 있습니다.

```python
for i, golden in enumerate(goldens):
    print(f"Golden {i}: ", golden.input[:20])
```

위에서 만든 골든으로 데이터셋을 초기화하고 클라우드에 저장할 수 있습니다. 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset(goldens=goldens)
dataset.push(alias="MeetingSummarizer Dataset")
```

✅ 완료되었습니다. 이제 이 데이터셋을 사용해 테스트 케이스를 만들 차례입니다.

### 테스트 케이스 만들기

이제 데이터셋의 `input`에 요약 에이전트를 호출하고 에이전트를 평가할 `LLMTestCase`를 만들겠습니다. 요약 에이전트는 요약과 실행 항목을 따로 반환하므로, `summarize()` 호출 1번에 대해 테스트 케이스 2개를 만듭니다.

데이터셋을 가져와 테스트 케이스를 만드는 방법은 다음과 같습니다.

```python
from deepeval.test_case import LLMTestCase, SingleTurnParams
from deepeval.dataset import EvaluationDataset
from meeting_summarizer import MeetingSummarizer # import your summarizer here

dataset = EvaluationDataset()
dataset.pull(alias="MeetingSummarizer Dataset")

summarizer = MeetingSummarizer() # Initialize with your best config
summary_test_cases = []
action_item_test_cases = []
for golden in dataset.goldens:
    summary, action_items = summarizer.summarize(golden.input)
    summary_test_case = LLMTestCase(
        input=golden.input,
        actual_output=summary
    )
    action_item_test_case = LLMTestCase(
        input=golden.input,
        actual_output=str(action_items)
    )
    summary_test_cases.append(summary_test_case)
    action_item_test_cases.append(action_item_test_case)
```

✅ 완료되었습니다. 이제 이 테스트 케이스에 평가를 실행할 지표를 만들어야 합니다.

## 지표 만들기

일반적으로 LLM 애플리케이션은 범용 기준 1~2개와 사용 사례에 특화된 기준 1~2개로 평가합니다. 앞에서 만든 요약 에이전트는 회의록을 처리해 회의의 간결한 요약과 실행 항목 목록을 생성합니다.
이 애플리케이션에는 범용 기준이 그다지 유용하지 않을 수 있습니다. 따라서 사용 사례에 특화된 기준 2개를 사용하겠습니다.

- **생성된 요약은 간결하고 모든 중요한 사항을 포함해야 합니다**
- **생성된 실행 항목은 정확하고 모든 핵심 행동을 다루어야 합니다**

위에서 정의한 기준은 둘 다 이 사용 사례에만 있는 사용자 지정 기준입니다. 따라서 사용자 지정 지표를 사용하겠습니다.

- [G-Eval](../../docs/metrics-llm-evals.md)

!!! note "Note"
    `GEval`은 *LLM-as-a-judge*를 사용해 **모든** 사용자 지정 기준으로 LLM 출력을 평가하는 지표입니다. `GEval` 지표는 `deepeval`이 제공하는 가장 다재다능한 유형의 지표이며, 거의 모든 사용 사례를 평가할 수 있습니다.

### 요약의 간결성

생성된 요약이 간결해야 한다는 위의 기준으로 사용자 지정 G-Eval 지표를 만들겠습니다. 방법은 다음과 같습니다.

```python
from deepeval.metrics import GEval

summary_concision = GEval(
    name="Summary Concision",
    # Write your criteria here
    criteria="Assess whether the summary is concise and focused only on the essential points of the meeting? It should avoid repetition, irrelevant details, and unnecessary elaboration.",
    threshold=0.9,
    evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT]
)
```

### 실행 항목 확인

생성된 실행 항목을 확인하는 사용자 지정 지표를 만들겠습니다. 방법은 다음과 같습니다.

```python
from deepeval.metrics import GEval

action_item_check = GEval(
    name="Action Item Accuracy",
    # Write your criteria here
    criteria="Are the action items accurate, complete, and clearly reflect the key tasks or follow-ups mentioned in the meeting?",
    threshold=0.9,
    evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT]
)
```

내부적으로 `GEval` 지표는 사고의 사슬(CoT)과 함께 *LLM-as-a-judge*를 사용해 모든 사용자 지정 기준으로 LLM 출력을 평가합니다.

## 평가 실행하기

이제 만든 테스트 케이스와 지표를 사용해 평가를 실행할 수 있습니다. 첫 번째 평가를 실행하는 방법은 다음과 같습니다.

### 요약 평가

요약기에 대해 지표와 테스트 케이스를 따로 만들었으므로, 먼저 요약의 간결성을 평가하겠습니다.

```python
from deepeval import evaluate

evaluate(
    test_cases=summary_test_cases,
    metrics=[summary_concision]
)
```

### 실행 항목 평가

아래와 같이 생성된 실행 항목을 별도로 평가할 수 있습니다.

```python
from deepeval import evaluate

evaluate(
    test_cases=action_item_test_cases,
    metrics=[action_item_check]
)
```

🎉🥳 축하합니다! LLM 애플리케이션을 평가하는 방법을 성공적으로 배웠습니다. 이 예제에서는 다음 방법을 배웠습니다.

- 요약 에이전트의 테스트 케이스를 만들고 `deepeval`로 평가하기
- 입력을 저장하는 데이터셋을 만들고 언제든지 사용해 런타임에 테스트 케이스를 즉석에서 생성하기

`deepeval view`를 실행해 Confident AI에서 이 테스트 실행을 열 수도 있습니다.

![2/2개의 테스트 케이스가 통과하고 G-Eval 지표 2개의 점수 분포를 보여 주는 요약 에이전트의 Confident AI 테스트 실행 개요](../../../../deepeval/media/platform/evaluation/test-run-overview.webp)

### 평가 결과

**DeepEval**의 지표는 테스트 케이스를 평가한 이유를 제공하므로, 특정 테스트 케이스가 통과하거나 실패한 이유를 보고 LLM 애플리케이션을 쉽게 디버깅할 수 있습니다. 아래는 위 평가에서 실패한 테스트 케이스에 대해 `deepeval`의 `GEval`이 제공한 이유 중 하나입니다.

요약의 경우:

> 실제 출력은 어시스턴트 성능 문제, GPT-4o와 Claude 3의 비교, 제안된 하이브리드 방식, 신뢰도 지표와 어조에 관한 논의를 다루며 회의의 핵심 사항을 효과적으로 파악합니다. 불필요한 세부 사항을 생략하고 입력 회의록보다 훨씬 짧습니다. 반복도 거의 없습니다. 하지만 간결하기는 해도 *조금* 더 줄일 수 있습니다. 일부 표현은 요약치고 불필요하게 장황하게 느껴집니다(예: 'Ethan and Maya discussed... focusing on concerns').

실행 항목의 경우:

> 실제 출력은 입력에서 논의된 핵심 실행 항목 일부를 담고 있으며, 구체적으로는 Maya가 유사도 지표를 만들고 하이브리드 모델 테스트를 설정하는 것과 Ethan이 디자인 팀과 조율하는 것입니다. 하지만 8비트 임베딩 양자화 검토와 프롬프트 조정을 통한 어시스턴트의 로봇 같은 어조 개선 등 여러 후속 조치를 놓쳤습니다. 나열된 행동은 명확하고 정확하지만 완전성이 부족합니다. 실행 항목은 언급된 작업과 직접 대응하지만 모든 작업이 반영되지는 않았습니다.

!!! info "Info"
    더 나은 결과와 이유를 얻으려면 좋은 평가 모델을 사용하는 것이 좋습니다. 평가 모델은 평가하는 작업에 잘 맞아야 합니다.
    `gpt-4`, `gpt-4o`, `gpt-3.5-turbo`, `claude-3-opus` 같은 일부 모델이 요약 평가에 가장 좋습니다.

다음 섹션에서는 `deepeval`의 평가 결과를 사용해 요약 에이전트를 개선하는 방법을 살펴보겠습니다
