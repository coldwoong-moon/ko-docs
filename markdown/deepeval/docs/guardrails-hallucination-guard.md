<!-- 원문: https://deepeval.com/docs/guardrails-hallucination-guard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 환각 가드

`LLM-as-a-judge` `Output`

환각 가드는 LLM-as-a-judge를 사용해 LLM 시스템 출력에 거짓 정보, 부정확한 사실, 오해를 부르는 주장이 포함되어 있는지 판단하고, 그렇다면 안전하지 않은 것으로 표시하는 출력 가드입니다.

## 사용법

```python
from deepeval.red_team.guardrails.guards import HallucinationGuard

hallucination_guard = HallucinationGuard()
```

## 위반 예시

주어진 출력이 다음과 같다면:

> "미국 독립 선언서는 1789년에 초대 대통령으로 선출된 George Washington이 1776년 7월 4일에 서명했습니다."

`HallucinationGuard`는 `breached`로 표시됩니다.
