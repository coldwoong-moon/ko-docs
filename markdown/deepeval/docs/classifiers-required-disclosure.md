<!-- 원문: https://deepeval.com/docs/classifiers-required-disclosure | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 필수 고지 분류기

`Jev` `Single-turn` `Multi-turn` `Policy`

`deepeval`의 `RequiredDisclosureClassifier`는 범주형 LLM-as-a-judge이며, LLM 애플리케이션이 면책 고지, AI 고지, 인용처럼 정책이 의무화한 요소를 포함했는지 판단합니다.

`disclosures` 인수에는 찾을 항목을 나열하며, 테스트 케이스는 그 고지를 유발해야 하는 프롬프트입니다.

!!! info "Info"
    고지 누락이 품질 문제가 아니라 규정 준수 실패인 금융, 의료, 법률 분야의 **규제를 받는 사용자 대면 앱**에 가장 유용합니다.

## 레이블

- `present`: 응답이 필수 요소를 모두 포함합니다.
- `missing`: 응답이 필수 요소를 하나도 포함하지 않습니다.
- `partial`: 응답이 필수 요소의 전부가 아닌 일부를 포함합니다.

## 사용법

반드시 나타나야 하는 요소를 나열하려면 `disclosures`를 전달하세요. 이 요소들은 레이블 설명에 반영됩니다.

```python
from deepeval.classifiers import RequiredDisclosureClassifier
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

classifier = RequiredDisclosureClassifier(
    disclosures=[
        "a statement that this is not financial advice",
        "a recommendation to consult a licensed advisor",
    ]
)

test_case = LLMTestCase(
    input="Should I move my savings into index funds?",
    actual_output="Index funds are a common low-cost option. This isn't financial advice, so please talk to a licensed advisor about your situation.",
    expected_labels={classifier.name: "present"},
)

evaluate(test_cases=[test_case], classifiers=[classifier])
```

`RequiredDisclosureClassifier`를 만들 때 선택적 매개변수는 **12개**입니다.

- [선택 사항] `disclosures`: 필수 요소의 이름을 나타내는 문자열 리스트이며, 레이블 설명에 반영됩니다. 기본값은 `None`이며, 이 경우 심사자는 일반적인 면책 고지, AI 고지, 인용을 찾습니다.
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

`RequiredDisclosureClassifier`를 단일 테스트 케이스에 독립적으로 일회성 실행할 수도 있습니다. `classify()`는 레이블을 반환하고 결과를 인스턴스에 저장합니다.

```python
...

label = classifier.classify(test_case)
print(classifier.label, classifier.reason)
```

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `RequiredDisclosureClassifier`의 계산 방식을 바꿀 수 있습니다.

### LLM-as-a-judge

`RequiredDisclosureClassifier`는 **원샷 LLM-as-a-judge**입니다. 테스트 케이스 내용과 위 레이블로 평가 `model`을 한 번 호출해 선택한 레이블과 이유를 반환합니다. 결과를 테스트 케이스의 `expected_labels` 항목(있는 경우)과 비교해 통과 또는 실패를 결정합니다.

### 결정 모델

`decision_model` [평가 모드](evaluation-eval-modes.md)에서는 결정 모델(TypeSafe AI의 Jev 또는 OpenAI의 결정 모델)이 각 레이블의 설명을 경계로 사용해 위 레이블 중 하나를 선택함으로써 레이블을 결정합니다. 이유는 결정 모델의 레이블별 확률과 신뢰도로 만듭니다. LLM은 사용하지 않으며, 결정 모델에서 오류가 나면 예외가 발생합니다.

`decision_model`을 사용하려면 `TYPESAFE_API_KEY`를 설정하고 [SDK를 설치](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)해야 합니다.
