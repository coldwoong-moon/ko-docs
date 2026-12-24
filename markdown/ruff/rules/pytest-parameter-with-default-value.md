<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-parameter-with-default-value/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-parameter-with-default-value (PT028)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-parameter-with-default-value%27%20OR%20PT028)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fpytest_parameter_with_default_value.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

기본값이 있는 테스트 함수의 매개변수를 검사합니다.

## 왜 나쁜가요?

이런 매개변수는 같은 이름의 픽스처가 정의되어 있는지와 관계없이 테스트 중에 항상 기본값을 갖습니다.

## 예제

```python
def test_foo(a=1): ...
```

다음과 같이 고칩니다.

```python
def test_foo(a): ...
```

## 수정 안전성

함수 시그니처를 수정하면 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [원본 Pytest 이슈](https://github.com/pytest-dev/pytest/issues/12693)
