<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-legacy-callable-form/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-legacy-callable-form (RUF061)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-legacy-callable-form%27%20OR%20RUF061)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fpytest_legacy_callable_form.rs#L49" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`pytest.raises`, `pytest.warns`, `pytest.deprecated_call`을 컨텍스트 관리자가 아닌 방식으로 사용하는 것을 검사합니다.

## 왜 나쁜가요?

컨텍스트 관리자 형태가 더 읽기 쉽고 확장하기 쉬우며 추가 키워드 인수를 지원합니다.

## 예제

```python
import pytest


excinfo = pytest.raises(ValueError, int, "hello")
pytest.warns(UserWarning, my_function, arg)
pytest.deprecated_call(my_deprecated_function, arg1, arg2)
```

다음과 같이 고칩니다.

```python
import pytest


with pytest.raises(ValueError) as excinfo:
    int("hello")
with pytest.warns(UserWarning):
    my_function(arg)
with pytest.deprecated_call():
    my_deprecated_function(arg1, arg2)
```

## 참고 자료

- [`pytest` 문서: `pytest.raises`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)
- [`pytest` 문서: `pytest.warns`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-warns)
- [`pytest` 문서: `pytest.deprecated_call`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-deprecated-call)
