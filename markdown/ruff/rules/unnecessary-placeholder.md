<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-placeholder/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-placeholder (PIE790)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-placeholder%27%20OR%20PIE790)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Funnecessary_placeholder.rs#L60" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

함수, 클래스 및 기타 블록에서 불필요한 `pass` 문과 줄임표(`...`) 리터럴을 검사합니다.

## 왜 나쁜가요?

Python에서 `pass` 문과 줄임표(`...`) 리터럴은 문법적으로 올바른 빈 코드 블록을 만들 수 있게 해 주는 자리표시자 역할을 합니다. 이러한 노드의 주된 목적은 문법상 문이나 표현식이 필요하지만 실행할 코드는 없는 상황에서 구문 오류를 피하는 것입니다.

`pass`나 줄임표가 있는 코드 블록에 다른 문이 하나 이상(독스트링이라도) 포함되어 있으면 이는 불필요하며 제거해야 합니다.

## 예제

```python
def func():
    """Placeholder docstring."""
    pass
```

다음과 같이 고칩니다.

```python
def func():
    """Placeholder docstring."""
```

또는 다음과 같은 코드가 있다고 합시다.

```python
def func():
    """Placeholder docstring."""
    ...
```

다음과 같이 고칩니다.

```python
def func():
    """Placeholder docstring."""
```

## 수정 안전성

드물게 `pass`나 줄임표 뒤에 문자열 리터럴이 오는 경우, 자리표시자를 제거하면 뒤따르는 문자열 리터럴이 독스트링으로 바뀌므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `pass` 문](https://docs.python.org/3/reference/simple_stmts.html#the-pass-statement)
