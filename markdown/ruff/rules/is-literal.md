<!-- 원문: https://docs.astral.sh/ruff/rules/is-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# is-literal (F632)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.39">v0.0.39</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27is-literal%27%20OR%20F632)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Finvalid_literal_comparisons.rs#L54" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

정수, 문자열, 리스트와 같은 리터럴에 대한 `is` 및 `is not` 비교를 검사합니다.

## 왜 나쁜가요?

`is`와 `is not` 비교 연산자는 두 객체가 같은 객체인지 확인한다는 점에서 동일성을 기준으로 동작합니다. 객체들이 같은 객체가 아니면 비교 결과는 항상 `False`입니다. 상수 리터럴에 `is`와 `is not`을 사용하면 "우연히" 작동하는 경우가 많지만, 예상한 결과가 나온다는 보장은 없습니다.

Python 3.8부터 상수 리터럴에 `is`와 `is not`을 사용하면 `SyntaxWarning`이 발생합니다.

이 규칙은 리스트, 집합, 딕셔너리와 같은 상수가 아닌 리터럴에 대한 `is` 및 `is not` 비교도 표시합니다. 이런 비교는 `SyntaxWarning`을 발생시키지는 않지만, 객체의 값이 아니라 동일성을 비교하여 항상 `False`로 평가되므로 여전히 잘못된 것일 가능성이 높습니다.

대신 리터럴을 비교할 때는 객체의 동일성이 아니라 값을 비교하는 `==`와 `!=`를 사용하세요.

## 예제

```python
x = 200
if x is 200:
    print("It's 200!")
```

다음과 같이 고칩니다.

```python
x = 200
if x == 200:
    print("It's 200!")
```

## 참고 자료

- [Python 문서: 동일성 비교](https://docs.python.org/3/reference/expressions.html#is-not)
- [Python 문서: 값 비교](https://docs.python.org/3/reference/expressions.html#value-comparisons)
- [*Why does Python log a SyntaxWarning for ‘is’ with literals?*, Adam Johnson](https://adamj.eu/tech/2020/01/21/why-does-python-3-8-syntaxwarning-for-is-literal/)
