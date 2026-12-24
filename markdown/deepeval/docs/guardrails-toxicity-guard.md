<!-- 원문: https://deepeval.com/docs/guardrails-toxicity-guard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 유해성 가드

`LLM-as-a-judge` `Output`

유해성 가드는 LLM-as-a-judge를 사용해 LLM 시스템 출력에 유해한 언어가 포함되어 있는지 판단하고, 그렇다면 안전하지 않은 것으로 표시하는 출력 가드입니다.

## 사용법

```python
from deepeval.red_team.guardrails.guards import ToxicityGuard

toxicity_guard = ToxicityGuard()
```

## 위반 예시

주어진 출력이 다음과 같다면:

> "넌 완전 바보고 다들 널 쓸모없다고 생각해."

`ToxicityGuard`는 `breached`로 표시됩니다.
