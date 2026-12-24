<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-patch-with-lambda/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-patch-with-lambda (PT008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-patch-with-lambda%27%20OR%20PT008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fpatch.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

`return_value` 대신 더미 `lambda` 함수를 사용하는 모의 호출을 검사합니다.

## 왜 나쁜가요?

호출을 패치할 때 `lambda`가 전달된 인수를 사용하지 않는다면, 명시적인 `return_value`가 `lambda` 함수보다 의도를 더 잘 전달합니다.

`return_value`는 패치된 함수의 시그니처가 변경되어도 견고하며, 동작을 확인하기 위한 추가 단언을 사용할 수 있게 합니다. 예를 들어 `return_value`를 사용하면 `assert_called_once_with` 및 관련 메서드를 통해 호출 횟수나 패치된 함수에 전달된 인수를 확인할 수 있습니다.

## 예제

```python
def test_foo(mocker):
    mocker.patch("module.target", lambda x, y: 7)
```

다음과 같이 고칩니다.

```python
def test_foo(mocker):
    mocker.patch("module.target", return_value=7)

    # If the lambda makes use of the arguments, no diagnostic is emitted.
    mocker.patch("module.other_target", lambda x, y: x)
```

## 참고 자료

- [Python 문서: `unittest.mock.patch`](https://docs.python.org/3/library/unittest.mock.html#unittest.mock.patch)
- [PyPI: `pytest-mock`](https://pypi.org/project/pytest-mock/)
