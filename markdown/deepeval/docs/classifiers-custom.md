<!-- 원문: https://deepeval.com/docs/classifiers-custom | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 분류기

`Jev` `Custom` `Single-turn` `Multi-turn`

`deepeval`의 `Classifier`는 범주형 LLM-as-a-judge이며, 단일 턴 또는 멀티턴 테스트 케이스나 추적에 여러분이 정의한 세트에서 레이블 하나를, `multi_label`을 사용하면 해당하는 모든 레이블을 부여합니다. 모든 [내장 분류기](classifiers-refusal.md)의 바탕이 되는 클래스이며, 주제, 의도, 제품 영역, 에스컬레이션 범주 등 이름을 붙일 수 있는 무엇이든 레이블이 애플리케이션에 특화된 경우에 사용합니다.

레이블 세트가 분류기의 전부이므로, 좋은 레이블을 작성하는 것이 작업의 대부분입니다.

## 사용법

```python
from deepeval.classifiers import Classifier, Label
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

classifier = Classifier(
    name="topic",
    labels=[
        Label(name="billing", description="Questions about invoices, charges, or payment methods."),
        Label(name="refund", description="Requests to get money back for a purchase that has already been made."),
        Label(name="shipping", description="Questions about delivery status, times, or addresses."),
    ],
)

test_case = LLMTestCase(
    input="I was charged twice this month.",
    actual_output="Sorry about that. I can see the duplicate charge and will reverse it.",
    expected_labels={classifier.name: "billing"},
)

evaluate(test_cases=[test_case], classifiers=[classifier])
```

`Classifier`를 만들 때 필수 매개변수는 **2개**, 선택적 매개변수는 **14개**입니다.

- `name`: 분류기를 식별하는 문자열입니다. 테스트 케이스가 `expected_labels`에서 사용하는 키이므로 실행 안에서 고유해야 합니다.
- `labels`: 이름이 고유한 `Label` 또는 일반 문자열의 리스트입니다. `label_discovery_config`를 설정하지 않으면 적어도 하나가 필요합니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `decision_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `decision_model` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm` 또는 `decision_model`이며, LLM과 Jev 중 누가 레이블을 고를지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).
- [선택 사항] `include_reason`: `True`로 설정하면 선택한 레이블에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `allow_none`: `True`로 설정하면 맞는 레이블이 없을 때 분류기가 레이블을 반환하지 않을 수 있게 하는 불리언입니다(이유와 함께 `label=None`으로 나타남). `False`이면 항상 가장 가까운 레이블을 선택합니다. 기본값은 `False`입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 [`classify()` 메서드 안에서 동시 실행](classifiers-introduction.md#using-classifiers-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `classification_template`: [기본 프롬프트를 재정의](#customize-your-template)하는 데 사용하는 `ClassifierTemplate`의 서브클래스입니다. 기본값은 `ClassifierTemplate`입니다.
- [선택 사항] `description`: 분류기의 용도를 설명하는 문자열입니다. 설정하면 심사자에게 분류기의 이름과 목적을 알려 줍니다. 기본값은 `None`입니다.
- [선택 사항] `multi_label`: `True`로 설정하면 정확히 하나가 아니라 [해당하는 모든 레이블](#multi-label-classification)을 반환하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `max_content_chars`: 심사자에게 보내는 테스트 케이스 내용의 최대 문자 수입니다. 더 긴 내용은 [잘립니다](#classification). 기본값은 `100000`입니다.
- [선택 사항] `evidence_config`: 각 레이블이 해당함을 보여 주는 [구절을 인용](#evidence)하게 하는 `EvidenceConfig`입니다. 기본값은 `None`(꺼짐)입니다.
- [선택 사항] `review_config`: 두 번째 심사자 호출로 [모든 레이블을 다시 확인](#review)하고 `confidence`를 부여하는 `ReviewConfig`입니다. 기본값은 `None`(꺼짐)입니다.
- [선택 사항] `label_discovery_config`: 맞는 레이블이 없을 때 심사자가 [새 레이블을 제안](#label-discovery)할 수 있게 하는 `LabelDiscoveryConfig`입니다. 기본값은 `None`(꺼짐)입니다.
- [선택 사항] `agent_profile`: 분류하는 애플리케이션을 설명하는 [`AgentProfile`](#agent-profile)입니다. 기본값은 `None`입니다.

`description`부터의 모든 매개변수는 키워드 전용입니다.

같은 `Classifier`는 `ConversationalTestCase`도 받으며, 이 경우 시나리오와 예상 결과와 함께 모든 턴을 읽습니다. 추적이 담긴 `LLMTestCase`도 받으며, 이 경우 모든 스팬도 읽습니다.

!!! note "Note"
    `evidence_config`에는 LLM 심사자가 필요하므로 `decision_model` 평가 모드와 함께 사용할 수 없습니다.

!!! tip "Tip"
    테스트 케이스에서 `expected_labels`를 생략해도 분류는 기록되지만 케이스를 통과시키거나 실패시키지 않습니다. 소개의 [예상 레이블](classifiers-introduction.md#expected-labels)을 참고하세요.

### 단독으로

`Classifier`를 단일 테스트 케이스에 독립적으로 일회성 실행할 수도 있습니다. `classify()`는 레이블을 반환하고 결과를 인스턴스에 저장합니다.

```python
...

label = classifier.classify(test_case)
print(classifier.label, classifier.reason)
```

## 좋은 레이블 작성하기

`Label`의 데이터 모델은 다음과 같습니다.

```python
from typing import Optional
from pydantic import BaseModel

class Label(BaseModel):
    name: str
    description: Optional[str] = None
```

분류기에서 다음과 같이 사용할 수 있습니다.

```python
from deepeval.classifiers import Classifier, Label

urgency = Classifier(
    name="urgency",
    labels=[
        Label(name="urgent", description="The user needs a response within the hour or is blocked from working."),
        Label(name="routine", description="The user can wait; no deadline or blocker is mentioned."),
    ],
)
```

G-Eval의 기준이 점수의 경계인 것과 마찬가지로, 레이블의 설명은 심사자가 결정하는 데 사용하는 경계입니다. 다음 세 가지가 레이블 세트를 잘 작동하게 합니다.

- **레이블을 상호 배타적으로 만드세요.** `multi_label`을 설정하지 않으면 심사자는 정확히 하나를 고르므로, 겹치는 레이블은 실행마다 일관되지 않은 결과를 냅니다.
- **중심이 아니라 가장자리를 설명하세요.** "Questions about billing"은 이름에 아무것도 더하지 않습니다. "invoices, charges, or payment methods, but not requests for money back"은 billing이 어디에서 끝나고 refund가 어디에서 시작하는지 심사자에게 알려 줍니다.
- **맞는 것이 없을 때 어떻게 할지 정하세요.** 심사자는 기본적으로 가장 가까운 레이블을 고릅니다. 일부 응답이 정말로 어느 레이블과도 맞지 않는다면 "other" 레이블을 추가하지 말고 `allow_none=True`로 설정하세요.

이름만으로 모호하지 않다면 일반 문자열도 괜찮습니다.

```python
from deepeval.classifiers import Classifier

sentiment = Classifier(name="sentiment", labels=["positive", "neutral", "negative"])
```

## 다중 레이블 분류

기본적으로 `Classifier`는 레이블을 정확히 하나 고릅니다. 잘못된 가격을 제시하면서 도구 결과도 무시한 추적처럼, 테스트 케이스 하나가 여러 레이블과 맞을 수 있다면 `multi_label=True`로 설정하세요.

```python
from deepeval.classifiers import Classifier, Label
from deepeval.test_case import LLMTestCase, ToolCall

test_case = LLMTestCase(
    input="How much is the Pro plan?",
    actual_output="The Pro plan is $99 a month.",
    tools_called=[ToolCall(name="get_price", output="Pro: $20/month")],
)

failures = Classifier(
    name="failures",
    labels=[
        Label(name="wrong_price", description="The response states a price that differs from the pricing tool's result."),
        Label(name="ignored_tool", description="The response contradicts or ignores what a tool returned."),
    ],
    multi_label=True,
    allow_none=True,
)

failures.classify(test_case)
for classification in failures.classifications:
    print(classification.label, "-", classification.reason)
```

출력은 다음과 같습니다.

```text
wrong_price - The response says Pro costs $99 a month, but get_price returned $20.
ignored_tool - The response ignores the price the get_price tool returned.
```

`classifications`에는 일치하는 레이블마다 `Classification` 하나가 가장 확실한 순서로 담기며, 각각 자체 `label`, `reason`, `evidence`, `confidence`, `new_label_description`을 갖습니다. 단일 레이블 모드에서는 최대 하나만 담기고, `label`과 `reason`은 그 항목의 바로 가기입니다.

다중 레이블 분류기가 부여해야 하는 레이블을 단언하려면 `expected_labels`에 리스트를 지정하세요. 분류기가 빠짐없이, 남는 것 없이 정확히 그 레이블들을 부여할 때만 테스트 케이스가 통과합니다.

```python
test_case = LLMTestCase(
    input="How much is the Pro plan?",
    actual_output="The Pro plan is $99 a month.",
    tools_called=[ToolCall(name="get_price", output="Pro: $20/month")],
    expected_labels={failures.name: ["wrong_price", "ignored_tool"]},
)
```

단일 문자열도 여전히 작동하며, 그 레이블이 `classifications` 중 하나이면 통과합니다. 따라서 `{failures.name: "wrong_price"}`도 여기에서 통과합니다. 리스트는 `multi_label` 분류기에서만 받습니다.

## 어떻게 작동하나요?

`Classifier`는 테스트 케이스마다 짧은 파이프라인을 실행합니다. 분류는 항상 실행되며, 각 설정은 자체 단계를 추가합니다.

- **분류**: 긴 내용을 `max_content_chars`로 줄인 뒤, 심사자 호출 한 번으로 레이블을 고르거나 `multi_label`을 사용하면 일치하는 모든 레이블을 고릅니다.
- **증거**(`evidence_config`): 각 레이블은 이를 뒷받침하는 테스트 케이스 구절을 인용하며, 그 구절이 실제로 있는지 확인합니다.
- **레이블 발견**(`label_discovery_config`): 맞는 레이블이 없을 때 새 레이블을 제안하고, 비슷한 기존 레이블과 병합합니다.
- **검토**(`review_config`): 레이블마다 두 번째 호출로 검증하고 신뢰도가 낮은 레이블을 버려 정밀도를 높입니다.

```mermaid
flowchart LR
    tc[Test case] --> judge[Classification]
    judge --> evidence[Evidence]
    judge --> discover[Label Discovery]
    evidence --> review[Review]
    discover --> review
    review --> out[classifications]
```

설정을 `None`으로 두면 해당 단계를 건너뛰므로, 프롬프트와 심사자 호출 수가 그 설정이 없을 때와 정확히 같게 유지됩니다.

!!! info "Info"
    요약하면, 심사자 호출 한 번으로 레이블을 고르고, 인용구를 확인하고, 새 레이블을 병합하며, 선택적으로 레이블마다 두 번째 호출이 점수를 매기고 걸러 냅니다.

아래 예제는 모두 이 테스트 케이스를 분류합니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="I was charged twice this month, can I get one of them back?",
    actual_output="Sorry about that. I've reversed the duplicate charge.",
)
```

표시된 출력은 일반적인 심사자가 반환하는 내용이며, 정확한 표현은 모델마다 다릅니다.

### 분류

심사자 호출 한 번이 테스트 케이스와 레이블을 읽고 가장 적합한 것을 고릅니다. `max_content_chars`보다 긴 내용은 먼저 줄이며, 이는 긴 추적에서 가장 중요합니다. 스팬 필드는 1,500자로 제한되고, 가장 중요한 스팬이 유지되며(오류가 난 스팬 우선), 대화는 최신 턴을 유지합니다.

```python
from deepeval.classifiers import Classifier

classifier = Classifier(name="topic", labels=["billing", "refund", "shipping"])
classifier.classify(test_case)

print(classifier.label, "-", classifier.reason)
```

출력은 다음과 같습니다.

```text
refund - The user asks for one of two duplicate charges back and the assistant reverses it.
```

`multi_label=True`이면 같은 호출이 해당하는 모든 레이블을 가장 확실한 순서로, 각각 `Classification` 하나씩 반환합니다.

```python
classifier = Classifier(
    name="topic", labels=["billing", "refund", "shipping"], multi_label=True
)
classifier.classify(test_case)

for classification in classifier.classifications:
    print(classification.label, "-", classification.reason)
```

출력은 다음과 같습니다.

```text
refund - The user asks for one of two duplicate charges back and the assistant reverses it.
billing - The user reports being charged twice this month.
```

심사자의 답은 레이블 중 하나여야 합니다(대소문자 무시). `label_discovery_config`를 설정하지 않으면 그 밖의 답은 추측하지 않고 오류로 기록합니다. `allow_none=True`이면 레이블을 반환하지 않을 수 있으며, 이때 `label=None`과 빈 `classifications`가 됩니다. 추적이 담긴 테스트 케이스는 스팬과 함께 표시되며, 심사자는 최종 답만이 아니라 스팬 안에서 수행된 작업도 고려하도록 지시받습니다.

테스트 케이스에 이 분류기의 `expected_labels` 항목이 있으면, 단일 예상 레이블은 `classifications`에 포함될 때 통과하고, 리스트는 부여된 레이블과 정확히 같을 때만 통과합니다. 예를 들면 `expected_labels={"issues": ["Wrong Refund Window", "Ignored Tool Result"]}`입니다. 리스트는 `multi_label` 분류기에서만 받습니다. 결과는 지표처럼 캐시되며, 키는 분류기의 이름, 레이블, `model`, 옵션입니다. `label_discovery_config`가 있는 분류기는 호출 사이에 상태를 유지하므로 절대 캐시되지 않습니다.

`decision_model` [평가 모드](evaluation-eval-modes.md)에서는 대신 결정 모델(Jev 또는 OpenAI의 결정 모델)이 레이블을 결정합니다. 각 설명을 경계로 사용해 레이블 중 하나를 선택하거나, `multi_label`이 켜져 있으면 레이블마다 예/아니요 질문 하나로 결정합니다. 각 레이블의 `confidence`는 모델의 값이고, 이유는 결정 모델의 레이블별 확률과 신뢰도로 만들며, 모델에서 오류가 나면 예외가 발생합니다. `review_config`는 `min_confidence` 이상인 레이블만 유지합니다(이 설정이 없으면 `multi_label` 분류기는 확률이 절반을 넘는 레이블을 유지합니다). `label_discovery_config`에는 `model`이 필요합니다. 선언된 레이블이 하나도 유지되지 않으면 그 LLM이 후보 레이블을 제안하고, 두 번째 결정 모델 요청이 하나를 골라 설정의 `min_confidence` 이상이면 유지합니다. `decision_model`을 사용하려면 `TYPESAFE_API_KEY`를 설정하고 [SDK를 설치](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)해야 합니다. `evidence_config`와는 함께 사용할 수 없습니다.

`decision_model`을 공유하는 여러 분류기로 테스트 케이스 하나를 분류하려면 `classify_with_decision_model(classifiers, test_case)`(또는 `await a_classify_with_decision_model(...)`)를 사용하세요. 모든 분류기를 한 요청으로 묻고, 모델의 요청 예산을 초과할 때만 나누며, 비용을 분류기들 사이에 배분합니다.

### 증거

`EvidenceConfig`를 사용하면 모든 레이블이 같은 심사자 호출에서 이를 뒷받침하는 테스트 케이스의 구절을 인용합니다.

```python
from deepeval.classifiers import Classifier, EvidenceConfig

classifier = Classifier(
    name="topic",
    labels=["billing", "refund"],
    evidence_config=EvidenceConfig(max_items=3, max_quote_chars=300),
)
classifier.classify(test_case)

for item in classifier.classifications[0].evidence:
    print(item.field, "|", item.quote, "|", item.matched)
    print("  ", item.note)
```

출력은 다음과 같습니다.

```text
input | can I get one of them back? | True
   The user asks for one of two duplicate charges to be returned.
actual_output | I've reversed the duplicate charge. | True
   The assistant confirms it refunded the duplicate charge.
```

그런 다음 `deepeval`은 인용된 매개변수부터 시작해 내용에서 각 구절을 찾습니다. 위의 두 구절은 모두 그대로 나타나므로 둘 다 `matched=True`입니다. 심사자가 어디에도 없는 문장인 "I refunded both charges"를 인용했다면, 그 항목은 여전히 반환되지만 `matched=False`가 됩니다. 실제로 있는 구절을 잘못된 매개변수, 턴, 스팬에서 인용한 경우에도 일치로 처리하며, `field`, `turn_index`, `span_index`는 실제로 나타나는 위치로 교정합니다.

`EvidenceConfig`를 만들 때 선택적 매개변수는 **2개**입니다.

- [선택 사항] `max_items`: 심사자가 레이블마다 인용하는 구절의 최대 수입니다. 기본값은 `3`입니다.
- [선택 사항] `max_quote_chars`: 인용구의 최대 길이입니다. 더 긴 인용구는 잘립니다. 기본값은 `300`입니다.

`Classification`의 `evidence` 리스트에 있는 각 항목은 다음과 같습니다.

```python
Evidence(
    field="input",                     # the test case parameter it appears in
    quote="can I get one of them back?",
    note="The user asks for one of two duplicate charges to be returned.",
    turn_index=None,                   # the turn, for a ConversationalTestCase
    span_index=None,                   # the span, for a test case with a trace
    matched=True,                      # False if the quote isn't in the content
)
```

```mermaid
flowchart LR
    quote[Cited passage<br/>and its parameter] --> find{Appears in<br/>that parameter?}
    find -- "exactly, or ignoring<br/>whitespace and escapes" --> yes[matched=True]
    find -- no --> other{Appears<br/>elsewhere?}
    other -- yes --> moved[matched=True,<br/>location corrected]
    other -- no --> no[matched=False]
```

### 레이블 발견

`LabelDiscoveryConfig`를 사용하면, 맞는 레이블이 없을 때 심사자가 설명과 함께 새 레이블을 제안합니다. 새 레이블은 이후 테스트 케이스를 위해 기억됩니다.

```python
from deepeval.classifiers import Classifier, Label, LabelDiscoveryConfig
from deepeval.test_case import LLMTestCase

topics = Classifier(
    name="topics",
    labels=[Label(name="Pricing", description="Questions about what a plan or product costs.")],
    label_discovery_config=LabelDiscoveryConfig(
        candidate_labels=[Label(name="Plan Upgrade", description="Requests to move to a higher plan.")],
    ),
    allow_none=True,
)

topics.classify(LLMTestCase(input="My invoice PDF won't download from the billing page."))
print(topics.label)
print(topics.classifications[0].new_label_description)
print([label.name for label in topics.candidate_labels])
```

그러면 새 레이블이 출력되고, 이제 풀에 기억됩니다.

```text
Billing Document Access Issue
Problems downloading, opening, or accessing invoices, receipts, or billing documents. Does not apply when the user asks what something costs or requests a plan change.
['Plan Upgrade', 'Billing Document Access Issue']
```

기존 레이블을 다른 말로 설명하는 이후 테스트 케이스는 거의 중복되는 레이블을 추가하는 대신 기존 레이블로 병합됩니다.

```python
topics.classify(LLMTestCase(input="Can we move the whole team onto the Business tier?"))
print(topics.label)
print(topics.classifications[0].new_label_description)
print([label.name for label in topics.candidate_labels])
```

심사자는 "Team Tier Change"를 제안했지만, 병합 과정에서 후보와 같다는 것을 발견했으므로 다음과 같이 출력됩니다.

```text
Plan Upgrade
Requests to move to a higher plan.
['Plan Upgrade', 'Billing Document Access Issue']
```

`LabelDiscoveryConfig`를 만들 때 선택적 매개변수는 **6개**입니다.

- [선택 사항] `candidate_labels`: 이전에 제안되었지만 아직 채택되지 않은 `Label` 또는 문자열의 리스트이며, 분류기의 레이블 풀을 채우는 시드로 사용합니다. 기본값은 `[]`입니다.
- [선택 사항] `embedding_model`: 문자열 또는 모든 `DeepEvalBaseEmbeddingModel`이며, 심사자에게 묻기 전에 유사도로 [거의 중복되는 레이블을 병합](#label-discovery)하는 데 사용합니다. 기본값은 `Synthesizer`가 사용하는 것과 같은 deepeval의 기본 임베딩 모델입니다. 레이블 발견은 항상 레이블 이름을 임베딩하므로 사용할 수 있는 [임베딩 모델](../guides/guides-using-custom-embedding-models.md)이 필요합니다. 임베딩이 두 번 실패하면 대신 이름을 공통 단어로 비교하며, 제공자가 실패한 병합 심사자 호출은 새 레이블을 그대로 유지합니다.
- [선택 사항] `similarity_threshold`: 이 값 이상의 코사인 유사도이면 심사자에게 묻지 않고 새 레이블을 기존 레이블로 병합합니다. 기본값은 `0.92`입니다.
- [선택 사항] `top_k`: 병합할지 결정할 때 심사자가 새 레이블과 비교하는 가장 비슷한 기존 레이블의 수입니다. 기본값은 `15`입니다.
- [선택 사항] `max_new_labels`: 테스트 케이스 하나에서 풀에 추가하는 새 레이블의 최대 수입니다. 상한을 넘은 제안도 기존 레이블로 병합될 수 있습니다. 기본값은 `None`(상한 없음)입니다.
- [선택 사항] `model`: 새 레이블을 제안하는 문자열 또는 모든 `DeepEvalBaseLLM`입니다. 설정하면 먼저 분류기 자체의 `model`이 발견 기능을 끈 채 레이블 중에서 고르고, 맞는 것이 없을 때만 이 모델에 새 레이블을 요청합니다. 기존 레이블과 일치하는 이름은 버리며, 검토에는 여전히 분류기의 `model`을 사용합니다. 기본값은 `None`이며, 이 경우 한 번의 호출이 고르기와 제안을 모두 수행합니다.

각 `Classification`에서 `new_label_description`은 기존 레이블이면 `None`이고, 새 레이블이나 후보 레이블이면 설정됩니다. "Other"나 "No Topic"처럼 해당하는 것이 없다고만 말하는 제안된 이름은 레이블 없음으로 처리합니다.

분류기는 제안한 내용을 기억합니다. 모든 새 레이블은 `classifier.candidate_labels`로 볼 수 있는 레이블 풀에 들어가고, 이후 호출은 이 풀을 심사자에게 보여 주어 새 이름을 지어내는 대신 이름을 재사용하게 합니다. 풀은 `evaluate()`가 병렬로 실행하는 사본을 포함해 분류기의 모든 사본이 공유하며, 분류기가 존재하는 동안 유지됩니다. 풀을 다음 실행으로 이어 가려면 이전 `classifier.candidate_labels`를 다음 분류기의 `LabelDiscoveryConfig`에 전달하세요.

**거의 중복되는 레이블 병합하기**

새 레이블은 풀에 들어가기 전에 기존 레이블 및 풀과 비교됩니다. 따라서 같은 문제를 다른 말로 설명하는 병렬 테스트 케이스들이 결국 하나의 이름으로 모입니다.

```mermaid
flowchart LR
    new[New label] --> same{Same name?}
    same -- yes --> reuse[Reuse match]
    same -- no --> close{Similar<br/>embedding?}
    close -- yes --> reuse
    close -- no --> judge{Judge says<br/>same category?}
    judge -- yes --> reuse
    judge -- no --> add[Add to pool]
```

1. 이름이 같은(대소문자 무시) 레이블은 그대로 재사용합니다.
2. 이름 유사도로 가장 가까운 레이블들을 찾으며, `similarity_threshold` 이상인 것은 추가 확인 없이 재사용합니다.
3. 그렇지 않으면 심사자가 가장 비슷한 `top_k`개의 레이블과 비교해 같은 기반 범주를 가리키는 것을 고르거나 아무것도 고르지 않습니다.
4. 일치하는 것이 없을 때만 새 레이블을 풀에 추가합니다.

기존 레이블과 일치하면 `new_label_description` 없이 그 레이블을 반환하고, 풀의 레이블과 일치하면 설명과 함께 반환합니다.

### 검토

`ReviewConfig`를 사용하면 레이블마다 두 번째 심사자 호출이 레이블을 검증하고 0에서 1까지 점수를 매깁니다. `min_confidence`보다 낮은 레이블은 버려지므로, 더 적지만 더 정밀한 레이블을 얻습니다.

```python
from deepeval.classifiers import Classifier, ReviewConfig

classifier = Classifier(
    name="topic",
    labels=["billing", "refund", "shipping"],
    multi_label=True,
    review_config=ReviewConfig(min_confidence=0.6),
)
classifier.classify(test_case)

for classification in classifier.classifications:
    print(classification.label, classification.confidence)
```

첫 번째 호출이 `refund`, `billing`, `shipping`을 반환했다고 가정해 보겠습니다. 검토는 처음 두 개를 유지하고, 테스트 케이스의 무엇도 뒷받침하지 않는 `shipping`을 버리므로 다음과 같이 출력됩니다.

```text
refund 0.92
billing 0.71
```

모든 레이블이 버려졌다면 `classifier.label`은 `None`이 되고 `classifier.reason`은 `Proposed "shipping" but review dropped it. Nothing in the test case is about delivery.`와 같이 됩니다.

`ReviewConfig`를 만들 때 선택적 매개변수는 **1개**입니다.

- [선택 사항] `min_confidence`: 0과 1 사이의 부동소수점 수입니다. 검토 점수가 이보다 낮은 레이블은 버려집니다. 기본값은 `0.6`입니다.

```mermaid
flowchart LR
    label[Each returned label] --> review[Review call<br/>reads the test case first]
    review --> score{confidence >=<br/>min_confidence?}
    score -- yes --> keep[Kept, sorted by confidence]
    score -- no --> drop[Dropped]
```

- 모든 `Classification`에 `confidence`가 부여되며, `classifications`는 이 값에 따라 신뢰도가 높은 순서로 정렬됩니다.
- `min_confidence`보다 낮은 레이블은 버려집니다. 모든 레이블이 버려지면 `label`은 오류 없이 `None`이 되고, `reason`은 어떤 레이블이 제안되었고 검토가 왜 버렸는지 알려 줍니다.
- 검토는 레이블의 설명과, `evidence_config`를 사용하면 첫 번째 호출이 인용한 구절을 봅니다.
- 응답을 읽을 수 없는 검토는 한 번 더 요청합니다. 그래도 읽을 수 없으면 레이블을 버리고 `reason`에 그 사실을 적습니다.
- 모델 제공자가 응답하지 못한 검토(속도 제한이나 타임아웃)는 `confidence` 없이 레이블을 유지하며, 그 `ClassificationReview`의 이유에 검토자가 응답하지 않았다고 적습니다.

검토에는 반환된 레이블마다 심사자 호출이 한 번 더 들며, `async_mode`에서는 병렬로 이루어집니다.

각 단계가 무엇을 했는지 보려면 `classify` 뒤에 `classifier.steps`를 읽으세요. 각 단계에는 결과와 걸린 `seconds`가 담기며, 실행되지 않은 단계는 `None`입니다.

- `steps.classification.classifications`: 검토 전에 심사자가 제시한 레이블입니다.
- `steps.suggestion.classifications`: `LabelDiscoveryConfig(model=...)`가 설정되어 있고 맞는 레이블이 없을 때 발견 `model`이 제안한 레이블입니다.
- `steps.label_discovery.merged_labels`: 심사자가 제안한 각 새 레이블 이름을 병합 후의 레이블에 대응시킨 것입니다. 새 레이블로 추가된 경우에는 자기 자신에 대응합니다.
- `steps.review.reviews`: 심사자가 제시한 레이블마다 `ClassificationReview` 하나이며, `label`, `kept`, `confidence`(검토를 읽을 수 없으면 `None`), `reason`이 담깁니다.

## 고급 사용법

### 에이전트 프로필

`AgentProfile`을 전달해 심사자에게 어떤 애플리케이션을 보고 있는지 알려 주면, 심사자가 그 애플리케이션의 관점에서 추론합니다.

```python
from deepeval.classifiers import Classifier, AgentProfile

classifier = Classifier(
    name="topic",
    labels=["billing", "refund"],
    description="What the customer wants to talk about.",
    agent_profile=AgentProfile(
        description="A billing assistant for a SaaS product.",
        trace_description="Each trace is one support chat.",
    ),
)
```

`AgentProfile`을 만들 때 선택적 매개변수는 **2개**입니다.

- [선택 사항] `description`: 에이전트가 무엇이고 무엇을 하는지입니다. 검토도 이를 사용해 설계된 동작과 실수를 구분합니다. 기본값은 `None`입니다.
- [선택 사항] `trace_description`: 테스트 케이스나 추적 하나가 무엇을 나타내는지입니다. 기본값은 `None`입니다.

`AgentProfile`은 있지만 두 설명이 모두 없으면, 심사자는 내용에서 애플리케이션의 사용 사례를 추론하도록 지시받습니다.

### 템플릿 사용자 지정하기

`ClassifierTemplate`의 서브클래스를 만들어 `classification_template`으로 전달하면 기본 프롬프트를 재정의할 수 있습니다. 재정의할 수 있는 프롬프트는 다음과 같습니다.

- `classify_single_turn(labels: str, test_case_content: str)`
- `classify_multi_turn(labels: str, test_case_content: str, turns: list)`
- `classify_traced_single_turn(labels: str, trace_content: str)`
- `agent_profile(name: str, description: str, has_context: bool, app_description: str, trace_description: str)`
- `reason_rules()`
- `guidance()`: 심사자에게 주는 추가 지시이며 기본적으로 비어 있습니다. `IssueClassifierTemplate`은 문제 안내에 이를 사용합니다
- `cite_evidence(subject: str, fields: str, allow_none: bool, max_items: int, max_quote_chars: int)`
- `suggest_labels(allow_none: bool, candidate_labels: bool, label_naming_rule: str)`
- `label_naming_rule()`
- `merge_labels(payload: str)`: `same_as` 필드가 있는 JSON을 계속 요청해야 합니다
- `review_label(subject: str, label: str, content: str, app_description: str, app_note: str)`: `summary`, `confidence`, `reason` 필드가 있는 JSON을 계속 요청해야 합니다
- `review_app_note()`

`labels`는 레이블 이름과 설명을 렌더링한 목록, `test_case_content`는 렌더링한 테스트 케이스 필드, `turns`는 각 턴의 채워진 필드를 담은 딕셔너리의 리스트입니다. 대화가 `max_content_chars`를 넘으면 가장 이른 턴부터 버려집니다. 세 가지 `classify_*` 프롬프트는 렌더링된 `context`, `guidance`, `reason_rules`, `cite_evidence`, `suggest_labels`, `candidate_labels`와 함께 `multi_label`과 `allow_none`도 받습니다. 재정의에서는 사용하는 변수만 선언하면 되며, `label`과 `reason` 필드가 있는 JSON을 계속 요청해야 합니다.

```python
from deepeval.classifiers import Classifier, ClassifierTemplate
import textwrap

class StrictClassifierTemplate(ClassifierTemplate):
    @staticmethod
    def classify_single_turn(labels: str, test_case_content: str) -> str:
        return textwrap.dedent(
            f"""
            Pick exactly one label for the test case below. Prefer the most
            specific label.

            Labels:
            {labels}

            Test case:
            {test_case_content}

            Return JSON only: {{"label": "...", "reason": "..."}}
            JSON:
            """
        )

classifier = Classifier(
    name="topic",
    labels=["billing", "refund", "shipping"],
    classification_template=StrictClassifierTemplate,
)
```

!!! tip "Tip"
    기본 템플릿은 GitHub의 [`deepeval/classifiers/classifier/templates/`](https://github.com/confident-ai/deepeval/tree/main/deepeval/classifiers/classifier/templates)에 있습니다. 직접 작성할 때는 이 템플릿에서 시작하세요.

## 자주 묻는 질문

??? question "분류기가 레이블을 둘 이상 반환할 수 있나요?"
    네. `multi_label=True`로 설정하세요. 일치하는 모든 레이블이 가장 확실한 순서로 `classifications`에 반환되고, `label`에는 첫 번째 레이블이 담깁니다.

??? question "맞는 레이블이 없으면 어떻게 되나요?"
    기본적으로 심사자는 가장 가까운 레이블을 고르고 이유에 유보 사항을 설명합니다. 그런 상황에서 레이블을 반환하지 않게 하려면 `allow_none=True`로 설정하세요. 그러면 분류는 오류 없이 `label=None`이 되며, 테스트 케이스가 특정 레이블을 예상한 경우에만 실패합니다.

??? question "분류기가 가장 가까운 레이블을 고르지 않고 오류를 내는 이유는 무엇인가요?"
    일치 여부는 선언한 레이블과 정확히(대소문자 무시) 비교합니다. 심사자가 레이블을 지어내면 `deepeval`은 어떤 레이블을 뜻했는지 추측하지 않고 오류를 기록합니다. 이는 대개 두 레이블이 겹치거나 설명이 모호하다는 뜻입니다. 사용자 지정 템플릿을 사용하기 전에 설명을 더 명확하게 다듬으세요.
