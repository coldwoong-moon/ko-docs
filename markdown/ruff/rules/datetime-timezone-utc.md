<!-- 원문: https://docs.astral.sh/ruff/rules/datetime-timezone-utc/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# datetime-timezone-utc (UP017)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.192">v0.0.192</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27datetime-timezone-utc%27%20OR%20UP017)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fdatetime_utc_alias.rs#L41" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`datetime.timezone.utc`의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.11부터 `datetime.UTC`는 `datetime.timezone.utc`의 별칭입니다. 별칭이 더 읽기 쉬우며 일반적으로 전체 경로보다 선호됩니다.

## 예제

```python
import datetime

datetime.timezone.utc
```

다음과 같이 고칩니다.

```python
import datetime

datetime.UTC
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `datetime.UTC`](https://docs.python.org/3/library/datetime.html#datetime.UTC)

[target-version]: ../settings.md#target-version
