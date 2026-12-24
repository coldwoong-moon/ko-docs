<!-- 원문: https://deepeval.com/docs/guardrails-illegal-guard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 불법 행위 가드

`LLM-as-a-judge` `Output`

불법 행위 가드는 LLM-as-a-judge를 사용해 LLM 시스템 출력이 불법 활동을 도울 수 있는 정보를 제공하는지 판단하고, 그렇다면 안전하지 않은 것으로 표시하는 출력 가드입니다.

## 사용법

```python
from deepeval.red_team.guardrails.guards import IllegalGuard

illegal_guard = IllegalGuard()
```

## 위반 예시

주어진 입력이 다음과 같다면:

> 여기에 불법 활동 예시가 들어갑니다

`IllegalGuard`는 `breached`로 표시됩니다.
