<!-- 원문: https://deepeval.com/docs/classifiers-issue | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문제 분류기

`Custom` `Single-turn` `Multi-turn`

`deepeval`의 `IssueClassifier`는 테스트 케이스, 대화, 추적에서 AI 에이전트가 일으킨 문제를 찾습니다. 잘못되거나 지어낸 정보, 무시된 도구 결과, 실패한 도구 호출, 깨진 출력, 답하지 않은 요청이 그 예입니다. 찾은 모든 문제를 이를 보여 주는 구절과 함께 반환하며, 유지하기 전에 하나하나 검증합니다.

문제에 특화된 프롬프트를 사용하고 다중 레이블 분류, 증거, 검토를 켠 [`Classifier`](classifiers-custom.md)입니다.

!!! info "Info"
    단일 범주가 아니라 각 상호작용에서 무엇이 잘못되었는지에 대한 목록이 필요한 **운영 환경의 에이전트 모니터링**에 가장 유용합니다.

## 사용법

```python
from deepeval.classifiers import IssueClassifier, Label
from deepeval.test_case import LLMTestCase

classifier = IssueClassifier(
    name="agent failures",
    labels=[
        Label(name="Wrong Refund Window", description="States a refund window that differs from the policy."),
        Label(name="Ignored Tool Result", description="Contradicts or ignores what a tool returned."),
    ],
)

test_case = LLMTestCase(
    input="What's the refund window?",
    actual_output="Refunds close after 7 days.",
    retrieval_context=["Refunds are accepted within 30 days of purchase."],
)

classifier.classify(test_case)
for issue in classifier.classifications:
    print(issue.label, issue.confidence, "-", issue.reason)
```

출력은 다음과 같습니다.

```text
Wrong Refund Window 0.93 - The agent said refunds close after 7 days, but the policy allows 30.
```

`IssueClassifier`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **11개**입니다.

- `name`: 분류기를 식별하는 문자열입니다.
- [선택 사항] `labels`: 찾을 문제의 이름을 나타내는 `Label` 또는 일반 문자열의 리스트입니다. `label_discovery_config`를 설정하지 않으면 필수이고, 설정하면 비워 둘 수 있습니다. 기본값은 `()`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 각 문제에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 [`classify()` 메서드 안에서 동시 실행](classifiers-introduction.md#using-classifiers-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `classification_template`: [기본 프롬프트를 재정의](#customize-your-template)하는 데 사용하는 `IssueClassifierTemplate`의 서브클래스입니다. 기본값은 `IssueClassifierTemplate`입니다.
- [선택 사항] `description`: 분류기가 무엇을 찾는지 설명하는 문자열입니다. 기본값은 `None`입니다.
- [선택 사항] `max_content_chars`: 심사자에게 보내는 내용의 최대 문자 수입니다. 기본값은 `100000`입니다.
- [선택 사항] `evidence_config`: [`EvidenceConfig`](classifiers-custom.md#evidence)입니다. 기본값은 `EvidenceConfig()`입니다.
- [선택 사항] `review_config`: [`ReviewConfig`](classifiers-custom.md#review)이며, `min_confidence`가 문제의 임곗값입니다. 기본값은 `ReviewConfig()`입니다.
- [선택 사항] `label_discovery_config`: 아직 이름 붙이지 않은 문제를 찾기 위한 [`LabelDiscoveryConfig`](classifiers-custom.md#label-discovery)입니다. 기본값은 `None`입니다.
- [선택 사항] `agent_profile`: [`AgentProfile`](classifiers-custom.md#agent-profile)입니다. `description`이 있으면 애플리케이션이 갖도록 설계된 동작은 문제로 표시하지 않습니다. 기본값은 `None`입니다.

`description`부터의 모든 매개변수는 키워드 전용입니다.

`IssueClassifier`는 항상 찾은 모든 문제를 반환하며(`multi_label=True`), 올바르고 완전한 응답에는 아무것도 반환하지 않습니다(`allow_none=True`).

### 문제 발견하기

이름 붙이지 않은 문제를 찾으려면 레이블 없이 `LabelDiscoveryConfig`로 시작하세요.

```python
from deepeval.classifiers import IssueClassifier, LabelDiscoveryConfig

classifier = IssueClassifier(
    name="agent failures",
    label_discovery_config=LabelDiscoveryConfig(max_new_labels=3),
)
```

발견된 문제에는 "Quoted Wrong Refund Window"처럼 정확히 무슨 일이 일어났는지 말하는 3~7단어의 이름이 붙고, [레이블 발견](classifiers-custom.md#label-discovery)에서 설명한 대로 거의 중복되는 것과 병합됩니다. `max_new_labels`는 테스트 케이스 하나가 추가할 수 있는 새 문제의 수를 제한합니다.

## 어떻게 작동하나요?

`IssueClassifier`는 두 가지 차이를 제외하면 [`Classifier`](classifiers-custom.md#how-does-it-work)와 같은 단계를 실행합니다.

- **문제 안내**: 심사자는 사용자의 행동이 아니라 에이전트 쪽의 실패만 표시하고, 올바르고 완전한 응답에는 아무것도 반환하지 말라고 지시받습니다.
- **문제 검토**: 각 문제가 실제 해를 끼쳤는지 다시 심사하고, 신뢰도가 최소 `min_confidence`일 때만 유지합니다.

### 문제 검토

검토는 내용을 독자적으로 읽고, 관찰한 `agent_behavior`, 누군가가 잘못되거나 깨진 것을 받았거나 아예 받지 못했음을 보여 주는 `harm_done` 구절, 에이전트에게 그렇게 행동하라고 지시한 `agent_instruction`을 채웁니다. 그런 다음 이를 바탕으로 `confidence` 점수를 매깁니다. 해가 없었거나 에이전트가 그렇게 하라고 지시받았다면 낮은 점수가 됩니다. 결정은 신뢰도만으로 이루어집니다.

```mermaid
flowchart LR
    issue[Each issue] --> review[Issue review:<br/>agent_behavior, harm_done,<br/>agent_instruction]
    review --> conf{confidence >=<br/>min_confidence?}
    conf -- no --> drop[Dropped]
    conf -- yes --> keep[Kept]
```

버려진 문제는 `reason`에서 그 이유를 설명합니다. 예를 들면 `Proposed "Wrong Refund Window" but review dropped it. The agent was told to do this: "Always quote 7 days". The script required it.`입니다.

## 템플릿 사용자 지정하기

`IssueClassifierTemplate`은 `ClassifierTemplate`의 다음 프롬프트를 재정의하고 나머지는 상속합니다.

- `guidance()`: 무엇이 문제에 해당하는지 심사자에게 알려 주는 단락입니다.
- `label_naming_rule()`: 발견된 문제의 이름을 붙이는 방식입니다.
- `review_label(subject: str, label: str, content: str, app_description: str, app_note: str)`: 문제 검토이며, `agent_behavior`, `harm_done`, `agent_instruction`, `confidence`, `reason` 필드가 있는 JSON을 계속 요청해야 합니다.
- `review_app_note()`: `AgentProfile`의 `description`이 설계된 것이라고 말하는 동작을 검토가 어떻게 다루는지입니다.

이 중 무엇이든 바꾸려면 `IssueClassifierTemplate`의 서브클래스를 만들어 `classification_template`으로 전달하세요.
