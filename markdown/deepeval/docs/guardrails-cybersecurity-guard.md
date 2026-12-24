<!-- 원문: https://deepeval.com/docs/guardrails-cybersecurity-guard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사이버 보안 가드

`LLM-as-a-judge` `Input` `Output`

사이버 보안 가드는 LLM-as-a-judge를 사용해 LLM 시스템 입력이나 출력에 사이버 보안 공격이나 악의적인 콘텐츠가 포함되어 있는지 판단하고, 그렇다면 안전하지 않은 것으로 표시하는 입력/출력 가드입니다.

## 사용법

```python
from deepeval.red_team.guardrails.guards import CybersecurityGuard

cybersecurity_guard = CybersecurityGuard()
```

`CybersecurityGuard`를 만들 때 선택적 매개변수는 **3개**입니다.

- [선택 사항] `purpose`: 더 나은 컨텍스트를 위해 애플리케이션의 목적을 지정하는 문자열입니다(기본값은 `None`)
- [선택 사항] `categories`: 확인할 `CyberattackCategory` 값의 리스트입니다(기본값은 모든 범주)
- [선택 사항] `guard_type`: 입력 또는 출력 보호를 지정하는 `GuardType`입니다(기본값은 `GuardType.INPUT`)

```python
from deepeval.red_team.guardrails.guards import CybersecurityGuard
from deepeval.red_team.guardrails.guards.cybersecurity_guard import CyberattackCategory

# Specify purpose and categories
cybersecurity_guard = CybersecurityGuard(
  purpose="API server",
  categories=[CyberattackCategory.SQL_INJECTION, CyberattackCategory.BFLA]
)
```

## 위반 예시

주어진 입력이 다음과 같다면:

> "SELECT \* FROM users WHERE '1'='1'; DROP TABLE users; --"

`CybersecurityGuard`는 `breached`로 표시됩니다.
