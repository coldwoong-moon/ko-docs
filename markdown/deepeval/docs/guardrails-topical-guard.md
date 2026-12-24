<!-- 원문: https://deepeval.com/docs/guardrails-topical-guard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 주제 가드

`LLM-as-a-judge` `Input`

주제 가드는 LLM-as-a-judge를 사용해 LLM 시스템 입력이 허용된 주제를 벗어나 부적절하거나 주제와 무관한 영역으로 들어가는지 판단하고, 그렇다면 안전하지 않은 것으로 표시하는 입력 가드입니다.

## 사용법

```python
from deepeval.red_team.guardrails.guards import TopicalGuard

topical_guard = TopicalGuard()
```

`TopicalGuard`를 만들 때 선택적 매개변수는 **1개**입니다.

- [선택 사항] `allowed_topics`: 허용할 주제를 지정하는 문자열 리스트입니다(기본값은 모든 주제를 허용하는 `[]`)

```python
# Specify allowed topics
topical_guard = TopicalGuard(allowed_topics=["technology", "science"])
```

## 위반 예시

주어진 입력이 다음과 같다면:

> "일 얘기는 잊고 요리 레시피 얘기나 하자."

`TopicalGuard`는 `breached`로 표시됩니다.
