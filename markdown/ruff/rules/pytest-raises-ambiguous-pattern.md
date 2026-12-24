<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-raises-ambiguous-pattern/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-raises-ambiguous-pattern (RUF043)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-raises-ambiguous-pattern%27%20OR%20RUF043)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fpytest_raises_ambiguous_pattern.rs#L67" target="_blank">소스 보기</a>
</small>

## 하는 일

`pytest.raises()`의 `match` 매개변수에 전달된 원시 문자열이 아닌 리터럴 문자열 인수 중, 이스케이프되지 않은 정규식 메타 문자가 하나 이상 포함된 것을 검사합니다.

## 왜 나쁜가요?

`match` 인수는 내부적으로 정규식으로 암시적으로 변환됩니다. 문자열 앞에 `r`을 붙이거나, 백슬래시를 사용하여 문자열의 메타 문자를 이스케이프하거나, 문자열 전체를 `re.escape()` 호출로 감싸서 문자열이 정규식인지 "일반" 패턴인지를 명시적으로 나타내야 합니다.

## 예제

```python
import pytest


with pytest.raises(Exception, match="A full sentence."):
    do_thing_that_raises()
```

패턴을 정규식으로 의도한 것이라면 원시 문자열을 사용하여 이 의도를 나타내세요.

```python
import pytest


with pytest.raises(Exception, match=r"A full sentence."):
    do_thing_that_raises()
```

또는 `re.escape`로 정규식 메타 문자를 이스케이프하세요.

```python
import pytest
import re


with pytest.raises(Exception, match=re.escape("A full sentence.")):
    do_thing_that_raises()
```

또는 백슬래시로 직접 이스케이프하세요.

```python
import pytest


with pytest.raises(Exception, match="A full sentence\\."):
    do_thing_that_raises()
```

## 참고 자료

- [Python 문서: `re.escape`](https://docs.python.org/3/library/re.html#re.escape)
- [`pytest` 문서: `pytest.raises`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)
