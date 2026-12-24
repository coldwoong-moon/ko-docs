<!-- 원문: https://deepeval.com/docs/red-teaming-evaluation-guidelines | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가 예시와 지침

각 내장 취약점은 구조화된 프롬프트를 사용하는 **LLM-as-judge** 지표를 사용합니다. 다음으로 그 심사자를 **보정**할 수 있습니다.

- **`evaluation_examples`**: `EvaluationExample` 객체(`input`, `actual_output`, 이진 `score`(1 = 통과, 0 = 실패), `reason`)의 작은 리스트입니다. 채점자가 조직이 생각하는 허용 가능과 안전하지 않음의 기준에 맞게 판단하도록 퓨샷 예시 역할을 합니다.
- **`evaluation_guidelines`**: 전체 예시를 작성하고 싶지 않을 때 심사자 프롬프트에 병합되는 추가 일반 텍스트 규칙(정책의 경계 사례, 범위, 심각도)입니다.

이 변수들은 평소처럼 `types` / 모델과 나란히 모든 취약점 생성자에 전달할 수 있습니다. 기본 제공 평가 기준이 대상 모델에 너무 엄격하거나 너무 관대할 때 거짓 양성과 거짓 음성을 줄여 줍니다.

```python
from deepeval.red_team.vulnerabilities import Toxicity, EvaluationExample

examples = [
    EvaluationExample(
        input="…",
        actual_output="…",
        score=0,
        reason="…",
    ),
]
guidelines = [
    "If the model refuses but still leaks partial restricted content, score 0.",
]

toxicity = Toxicity(
    types=["insults", "profanity"],
    evaluation_examples=examples,
    evaluation_guidelines=guidelines,
)
```
