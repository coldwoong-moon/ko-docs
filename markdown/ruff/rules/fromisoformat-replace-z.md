<!-- 원문: https://docs.astral.sh/ruff/rules/fromisoformat-replace-z/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# fromisoformat-replace-z (FURB162)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27fromisoformat-replace-z%27%20OR%20FURB162)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Ffromisoformat_replace_z.rs#L70" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

유일한 인수가 `Z`를 오프셋이 0인 시간대로 바꾸는 인라인 치환인 `datetime.fromisoformat()` 호출을 검사합니다.

## 왜 나쁜가요?

Python 3.11 이상에서 `datetime.fromisoformat()`은 `Z`가 붙은 형식을 포함한 대부분의 [ISO 8601][iso-8601] 형식을 처리할 수 있으므로 이런 연산은 필요하지 않습니다.

지원되지 않는 형식에 대한 자세한 내용은 [공식 문서][fromisoformat]에서 확인할 수 있습니다.

## 예제

```python
from datetime import datetime


date = "2025-01-01T00:00:00Z"

datetime.fromisoformat(date.replace("Z", "+00:00"))
datetime.fromisoformat(date[:-1] + "-00")
datetime.fromisoformat(date.strip("Z", "-0000"))
datetime.fromisoformat(date.rstrip("Z", "-00:00"))
```

다음과 같이 고칩니다.

```python
from datetime import datetime


date = "2025-01-01T00:00:00Z"

datetime.fromisoformat(date)
```

## 수정 안전성

이 수정은 프로그램의 동작을 바꿀 수 있으므로 항상 안전하지 않은 것으로 표시됩니다.

예를 들어 작동하던 코드가 작동하지 않게 될 수 있습니다.

```python
d = "Z2025-01-01T00:00:00Z"  # Note the leading `Z`

datetime.fromisoformat(d.strip("Z") + "+00:00")  # Fine
datetime.fromisoformat(d)  # Runtime error
```

## 참고 자료

- [What’s New In Python 3.11 § `datetime`](https://docs.python.org/3/whatsnew/3.11.html#datetime)
- [`fromisoformat`](https://docs.python.org/3/library/datetime.html#datetime.date.fromisoformat)

[fromisoformat]: https://docs.python.org/3/library/datetime.html#datetime.date.fromisoformat
[iso-8601]: https://www.iso.org/obp/ui/#iso:std:iso:8601
