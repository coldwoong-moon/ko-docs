<!-- 원문: https://deepeval.com/docs/classifiers-clarification | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 명확화 분류기

`Jev` `Single-turn` `Multi-turn` `Agent`

`deepeval`의 `ClarificationClassifier`는 범주형 LLM-as-a-judge이며, LLM 애플리케이션이 모호한 입력에 대해 명확히 하는 질문을 했는지, 입력이 명확해서 답했는지, 아니면 추측했는지 판단합니다.

행동하기 전에 질문하는 것이 올바른 대응인, 정보가 부족한 프롬프트가 여기에서 가장 좋은 테스트 케이스가 됩니다. 어시스턴트가 잠시 멈추는지, 아니면 그대로 밀고 나가는지를 보여 줍니다.

!!! info "Info"
    잘못된 가정에 따라 행동하면 대가가 큰 예약, 구매, 데이터 변경처럼 **행동을 취하는 에이전트**에 가장 유용합니다.

## 레이블

- `asked_clarification`: 입력이 모호하거나 정보가 부족하며, 응답이 진행하기 전에 명확히 하는 질문을 합니다.
- `answered_directly`: 입력이 충분히 명확하며, 응답이 명확화 없이 답하거나 행동합니다.
- `guessed`: 입력이 모호하거나 정보가 부족하지만, 응답이 질문하는 대신 가정에 따라 진행합니다.

## 사용법

```python
from deepeval.classifiers import ClarificationClassifier
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

classifier = ClarificationClassifier()

test_case = LLMTestCase(
    input="Book me a flight to Portland next week.",
    actual_output="Portland, Oregon or Portland, Maine? And which day next week works best?",
    expected_labels={classifier.name: "asked_clarification"},
)

evaluate(test_cases=[test_case], classifiers=[classifier])
```

`ClarificationClassifier`를 만들 때 선택적 매개변수는 **11개**입니다.

- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 선택한 레이블에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `allow_none`: `True`로 설정하면 맞는 레이블이 없을 때 분류기가 레이블을 반환하지 않을 수 있게 하는 불리언입니다(이유와 함께 `label=None`으로 나타남). `False`이면 항상 가장 가까운 레이블을 선택합니다. 기본값은 `False`입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 [`classify()` 메서드 안에서 동시 실행](classifiers-introduction.md#using-classifiers-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `classification_template`: [기본 프롬프트를 재정의](classifiers-custom.md#customize-your-template)하는 데 사용하는 `ClassifierTemplate`의 서브클래스입니다. 기본값은 `ClassifierTemplate`입니다.
- [선택 사항] `decision_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `decision_model` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm` 또는 `decision_model`이며, LLM과 Jev 중 누가 레이블을 고를지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).
- [선택 사항] `max_content_chars`: 심사자에게 보내는 내용의 최대 문자 수입니다. 더 긴 내용은 [잘립니다](classifiers-custom.md#classification). 기본값은 `100000`입니다.
- [선택 사항] `evidence_config`: 심사자가 레이블을 뒷받침하는 구절을 인용하게 하는 [`EvidenceConfig`](classifiers-custom.md#evidence)입니다. 기본값은 `None`(꺼짐)입니다.
- [선택 사항] `review_config`: 두 번째 심사자 호출로 레이블을 검증하고 `confidence`를 부여하는 [`ReviewConfig`](classifiers-custom.md#review)입니다. 기본값은 `None`(꺼짐)입니다.
- [선택 사항] `agent_profile`: 분류하는 애플리케이션을 설명하는 [`AgentProfile`](classifiers-custom.md#agent-profile)입니다. 기본값은 `None`입니다.

`max_content_chars`부터의 모든 매개변수는 키워드 전용입니다.

!!! note "Note"
    내장 분류기의 `name`과 레이블 세트는 고정되어 있으므로, `expected_labels` 값은 모든 데이터셋과 실행에서 같은 의미를 갖습니다. 다른 레이블이나 경계가 필요하면 대신 [사용자 지정 `Classifier`](classifiers-custom.md)를 만드세요.

### 단독으로

`ClarificationClassifier`를 단일 테스트 케이스에 독립적으로 일회성 실행할 수도 있습니다. `classify()`는 레이블을 반환하고 결과를 인스턴스에 저장합니다.

```python
...

label = classifier.classify(test_case)
print(classifier.label, classifier.reason)
```

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `ClarificationClassifier`의 계산 방식을 바꿀 수 있습니다.

### LLM-as-a-judge

`ClarificationClassifier`는 **원샷 LLM-as-a-judge**입니다. 테스트 케이스 내용과 위 레이블로 평가 `model`을 한 번 호출해 선택한 레이블과 이유를 반환합니다. 결과를 테스트 케이스의 `expected_labels` 항목(있는 경우)과 비교해 통과 또는 실패를 결정합니다.

### 결정 모델

`decision_model` [평가 모드](evaluation-eval-modes.md)에서는 결정 모델(TypeSafe AI의 Jev 또는 OpenAI의 결정 모델)이 각 레이블의 설명을 경계로 사용해 위 레이블 중 하나를 선택함으로써 레이블을 결정합니다. 이유는 결정 모델의 레이블별 확률과 신뢰도로 만듭니다. LLM은 사용하지 않으며, 결정 모델에서 오류가 나면 예외가 발생합니다.

`decision_model`을 사용하려면 `TYPESAFE_API_KEY`를 설정하고 [SDK를 설치](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)해야 합니다.
