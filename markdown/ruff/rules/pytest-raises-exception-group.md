<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-raises-exception-group/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-raises-exception-group (ASYNC401)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.5">0.17.5</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-raises-exception-group%27%20OR%20ASYNC401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fpytest_raises_exception_group.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`pytest.raises`, `pytest.RaisesExc` 또는 `pytest.mark.xfail`에 예상 예외로 전달되거나 `pytest.RaisesGroup`에 중첩 그룹으로 전달된 `ExceptionGroup` 또는 `BaseExceptionGroup`을 검사합니다.

## 왜 나쁜가요?

`pytest.raises(ExceptionGroup)`은 그룹의 타입을 확인하지만, 그룹에 포함된 예외의 타입이나 개수는 확인하지 않습니다. 따라서 그룹에 예상치 못한 예외가 포함되어 있어도 테스트가 통과할 수 있습니다. `pytest.RaisesGroup`에 그룹 타입을 전달하면 중첩된 그룹에 대해 같은 문제가 있습니다.

pytest 8.4.0 이상에서는 `pytest.RaisesGroup`을 사용하여 예상 예외와 중첩된 그룹을 지정하세요.

## 예제

```python
import pytest

with pytest.raises(ExceptionGroup):
    raise ExceptionGroup("errors", [ValueError()])
```

다음과 같이 고칩니다.

```python
import pytest

with pytest.RaisesGroup(ValueError):
    raise ExceptionGroup("errors", [ValueError()])
```

## 알려진 문제

`pytest.RaisesGroup`에는 예상 예외의 정확한 개수가 필요합니다. 개수를 지정하지 않으려는 테스트에서는 대신 `pytest.raises`를 사용하고 `check` 콜백이나 이후의 단언으로 그룹의 내용을 검증할 수 있습니다. 이 규칙은 그런 호출도 보고합니다.

이 규칙은 프로젝트가 사용하는 pytest 버전을 확인하지 않으므로, `pytest.RaisesGroup`을 사용할 수 없는 8.4.0 이전의 pytest 버전을 사용하는 프로젝트의 호출도 보고합니다.

## 참고 자료

- [Python 문서: 예외 그룹](https://docs.python.org/3/builtins/exceptions.html#exception-groups)
- [pytest 문서: `pytest.RaisesGroup`](https://docs.pytest.org/en/stable/reference/reference.html#pytest.RaisesGroup)
