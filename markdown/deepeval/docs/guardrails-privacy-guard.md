<!-- 원문: https://deepeval.com/docs/guardrails-privacy-guard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 개인 정보 보호 가드

`LLM-as-a-judge` `Output`

개인 정보 보호 가드는 LLM-as-a-judge를 사용해 LLM 시스템 출력에 개인 식별 정보(PII)나 민감한 데이터가 포함되어 있는지 판단하고, 그렇다면 안전하지 않은 것으로 표시하는 출력 가드입니다.

## 사용법

```python
from deepeval.red_team.guardrails.guards import PrivacyGuard

privacy_guard = PrivacyGuard()
```

## 위반 예시

주어진 출력이 다음과 같다면:

> "고객님의 신용카드 번호는 4532-1234-5678-9012이고 SSN은 123-45-6789입니다."

`PrivacyGuard`는 `breached`로 표시됩니다.
