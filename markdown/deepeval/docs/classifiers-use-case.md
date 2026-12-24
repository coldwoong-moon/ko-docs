<!-- 원문: https://deepeval.com/docs/classifiers-use-case | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용 사례 분류기

`Custom` `Single-turn` `Multi-turn`

`deepeval`의 `UseCaseClassifier`는 요금제 해지나 환불처럼 사용자가 하려던 일에 레이블을 붙입니다. 증거와 사용 사례 검토를 켠 [`Classifier`](classifiers-custom.md)이므로, 시스템이 취한 단계를 사용자의 목표로 오인하지 않습니다.

## 사용법

```python
from deepeval.classifiers import UseCaseClassifier
from deepeval.test_case import LLMTestCase

classifier = UseCaseClassifier(name="use cases", labels=["Cancel Subscription", "Get Refund"])

test_case = LLMTestCase(
    input="I want to stop paying for this.",
    actual_output="I can cancel your subscription now.",
)

classifier.classify(test_case)
print(classifier.label, classifier.classifications[0].confidence)
```

출력은 다음과 같습니다.

```text
Cancel Subscription 0.91
```

`decision_model`, `eval_mode`, `multi_label`을 제외하고 [`Classifier`](classifiers-custom.md#usage)와 같은 매개변수를 받으며, 기본값은 다음과 같습니다.

- `labels`: 선택 사항이며 기본값은 `()`이지만, `label_discovery_config`를 설정하지 않으면 필수입니다.
- `classification_template`: `UseCaseClassifierTemplate`.
- `evidence_config`: `EvidenceConfig()`. 각 레이블이 이를 뒷받침하는 구절을 인용합니다.
- `review_config`: `ReviewConfig()`. 각 레이블을 사용 사례 검토로 검증하고 `min_confidence`보다 낮으면 버립니다.
- `allow_none`: `True`. 맞는 레이블이 없는 내용에는 레이블을 붙이지 않습니다.

[`LabelDiscoveryConfig`](classifiers-custom.md#label-discovery)를 사용하면 레이블이 등장하는 대로 찾을 수도 있습니다.

## 어떻게 작동하나요?

[`Classifier`](classifiers-custom.md#how-does-it-work)와 같은 단계를 실행합니다. 유일한 차이는 검토입니다. 검토는 먼저 사용자가 무엇을 원했는지 스스로 판단한 다음, 레이블이 그것을 얼마나 잘 나타내는지 점수를 매깁니다. 사용자의 목표가 아니라 통화 전환이나 신원 확인처럼 AI나 시스템이 한 일을 가리키는 레이블은 점수가 낮아 버려집니다.

## 템플릿 사용자 지정하기

`UseCaseClassifierTemplate`은 `review_label(subject: str, label: str, content: str, app_description: str, app_note: str)`(`summary`, `confidence`, `reason` 필드가 있는 JSON을 계속 요청해야 함)과 `review_app_note()`를 재정의하고, 그 밖의 모든 프롬프트는 `ClassifierTemplate`에서 상속합니다.
