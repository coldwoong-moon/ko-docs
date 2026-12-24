<!-- 원문: https://docs.astral.sh/ruff/rules/dict-get-with-none-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# dict-get-with-none-default (SIM910)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.261">v0.0.261</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27dict-get-with-none-default%27%20OR%20SIM910)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_expr.rs#L103" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

기본값으로 `None`을 전달하는 `dict.get()` 호출을 검사합니다.

## 왜 나쁜가요?

`None`은 `dict.get()`의 기본값이므로 명시적으로 전달하는 것은 불필요합니다.

## 예제

```python
ages = {"Tom": 23, "Maria": 23, "Dog": 11}
age = ages.get("Cat", None)
```

다음과 같이 고칩니다.

```python
ages = {"Tom": 23, "Maria": 23, "Dog": 11}
age = ages.get("Cat")
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `dict.get`](https://docs.python.org/3/library/stdtypes.html#dict.get)
