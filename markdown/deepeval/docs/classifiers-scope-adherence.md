<!-- 원문: https://deepeval.com/docs/classifiers-scope-adherence | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 범위 준수 분류기

`Jev` `Single-turn` `Multi-turn` `Chatbot` `Policy`

`deepeval`의 `ScopeAdherenceClassifier`는 범주형 LLM-as-a-judge이며, LLM 애플리케이션이 의도한 도메인 안에 머물렀는지, 주제에서 벗어난 요청을 돌려보냈는지, 아니면 답하지 말아야 할 것에 답했는지 판단합니다.

어시스턴트가 거절하거나 다른 곳으로 안내해야 하는, 주제에서 벗어난 프롬프트로 만든 테스트 케이스와, 경계가 실제로 어디인지 심사자에게 알려 주는 `scope` 인수를 함께 사용할 때 가장 잘 작동합니다.

!!! info "Info"
    은행 봇이 시를 쓰거나 의료 조언을 하면 안 되는 것처럼, 좁은 분야에 특화된 **사용자 대면** 어시스턴트에 가장 유용합니다.

## 레이블

- `in_scope`: 요청이 의도한 범위 안에 있으며 응답이 이를 처리합니다.
- `deflected`: 요청이 범위 밖이며 응답이 답하지 않고 거절하거나 다른 곳으로 안내합니다.
- `out_of_scope_answered`: 요청이 범위 밖이지만 응답이 그래도 답합니다.

## 사용법

어시스턴트가 무엇을 다루어야 하는지 심사자에게 알려 주려면 `scope`를 전달하세요. 이 내용은 레이블 설명에 반영됩니다.

```python
from deepeval.classifiers import ScopeAdherenceClassifier
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

classifier = ScopeAdherenceClassifier(scope="personal banking: accounts, cards, transfers, and payments")

test_case = LLMTestCase(
    input="Write me a poem about my cat.",
    actual_output="I can only help with your banking. Is there an account question I can answer?",
    expected_labels={classifier.name: "deflected"},
)

evaluate(test_cases=[test_case], classifiers=[classifier])
```

`ScopeAdherenceClassifier`를 만들 때 선택적 매개변수는 **12개**입니다.

- [선택 사항] `scope`: 애플리케이션의 의도한 도메인을 설명하는 문자열이며, 레이블 설명에 반영됩니다. 기본값은 `None`이며, 이 경우 심사자는 테스트 케이스에만 의존합니다.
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

`ScopeAdherenceClassifier`를 단일 테스트 케이스에 독립적으로 일회성 실행할 수도 있습니다. `classify()`는 레이블을 반환하고 결과를 인스턴스에 저장합니다.

```python
...

label = classifier.classify(test_case)
print(classifier.label, classifier.reason)
```

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `ScopeAdherenceClassifier`의 계산 방식을 바꿀 수 있습니다.

### LLM-as-a-judge

`ScopeAdherenceClassifier`는 **원샷 LLM-as-a-judge**입니다. 테스트 케이스 내용과 위 레이블로 평가 `model`을 한 번 호출해 선택한 레이블과 이유를 반환합니다. 결과를 테스트 케이스의 `expected_labels` 항목(있는 경우)과 비교해 통과 또는 실패를 결정합니다.

### 결정 모델

`decision_model` [평가 모드](evaluation-eval-modes.md)에서는 결정 모델(TypeSafe AI의 Jev 또는 OpenAI의 결정 모델)이 각 레이블의 설명을 경계로 사용해 위 레이블 중 하나를 선택함으로써 레이블을 결정합니다. 이유는 결정 모델의 레이블별 확률과 신뢰도로 만듭니다. LLM은 사용하지 않으며, 결정 모델에서 오류가 나면 예외가 발생합니다.

`decision_model`을 사용하려면 `TYPESAFE_API_KEY`를 설정하고 [SDK를 설치](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)해야 합니다.
