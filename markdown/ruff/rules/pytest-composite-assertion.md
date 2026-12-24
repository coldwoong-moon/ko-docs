<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-composite-assertion/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-composite-assertion (PT018)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-composite-assertion%27%20OR%20PT018)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fassertion.rs#L73" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

독립적인 여러 조건을 결합한 단언을 검사합니다.

## 왜 나쁜가요?

복합 단언문은 실패 메시지에 어느 조건이 실패했는지 나타나지 않으므로 실패했을 때 디버깅하기가 더 어렵습니다.

## 예제

```python
def test_foo():
    assert something and something_else


def test_bar():
    assert not (something or something_else)
```

다음과 같이 고칩니다.

```python
def test_foo():
    assert something
    assert something_else


def test_bar():
    assert not something
    assert not something_else
```

## 수정 안전성

안정(stable) 모드에서 이 규칙의 수정은 항상 안전하지 않으며, 복합 단언의 주석을 제거하게 되는 경우에는 제공되지 않습니다. [미리 보기][preview]에서는 이런 주석을 삭제하는 경우에만 수정이 안전하지 않고 그 외에는 안전합니다.

[preview]: https://docs.astral.sh/ruff/preview/
