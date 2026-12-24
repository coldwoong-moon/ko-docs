<!-- 원문: https://deepeval.com/docs/classifiers-topic | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 주제 분류기

`Custom` `Single-turn` `Multi-turn`

`deepeval`의 `TopicClassifier`는 가격, 온보딩, 결제처럼 상호작용이 주로 무엇에 관한 것인지 레이블을 붙입니다. 증거와 주제 검토를 켠 [`Classifier`](classifiers-custom.md)이므로, 지나가듯 언급된 주제를 상호작용의 주제로 받아들이지 않습니다.

## 사용법

```python
from deepeval.classifiers import TopicClassifier
from deepeval.test_case import LLMTestCase

classifier = TopicClassifier(name="topics", labels=["Pricing", "Billing", "Onboarding"])

test_case = LLMTestCase(
    input="How much is the Pro plan?",
    actual_output="The Pro plan is $20 a month.",
)

classifier.classify(test_case)
print(classifier.label, classifier.classifications[0].confidence)
```

출력은 다음과 같습니다.

```text
Pricing 0.95
```

`decision_model`, `eval_mode`, `multi_label`을 제외하고 [`Classifier`](classifiers-custom.md#usage)와 같은 매개변수를 받으며, 기본값은 다음과 같습니다.

- `labels`: 선택 사항이며 기본값은 `()`이지만, `label_discovery_config`를 설정하지 않으면 필수입니다.
- `classification_template`: `TopicClassifierTemplate`.
- `evidence_config`: `EvidenceConfig()`. 각 레이블이 이를 뒷받침하는 구절을 인용합니다.
- `review_config`: `ReviewConfig()`. 각 레이블을 주제 검토로 검증하고 `min_confidence`보다 낮으면 버립니다.
- `allow_none`: `True`. 맞는 레이블이 없는 내용에는 레이블을 붙이지 않습니다.

[`LabelDiscoveryConfig`](classifiers-custom.md#label-discovery)를 사용하면 레이블이 등장하는 대로 찾을 수도 있습니다.

## 어떻게 작동하나요?

[`Classifier`](classifiers-custom.md#how-does-it-work)와 같은 단계를 실행합니다. 유일한 차이는 검토입니다. 검토는 먼저 상호작용이 주로 무엇에 관한 것인지 스스로 판단한 다음, 레이블이 그것을 얼마나 잘 나타내는지 점수를 매깁니다. 지나가듯 언급된 것이나 인사, 신원 확인 같은 일상적인 단계를 가리키는 레이블은 점수가 낮아 버려집니다.

## 템플릿 사용자 지정하기

`TopicClassifierTemplate`은 `review_label(subject: str, label: str, content: str, app_description: str, app_note: str)`(`summary`, `confidence`, `reason` 필드가 있는 JSON을 계속 요청해야 함)과 `review_app_note()`를 재정의하고, 그 밖의 모든 프롬프트는 `ClassifierTemplate`에서 상속합니다.
