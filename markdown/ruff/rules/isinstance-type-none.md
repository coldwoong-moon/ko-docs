<!-- 원문: https://docs.astral.sh/ruff/rules/isinstance-type-none/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# isinstance-type-none (FURB168)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27isinstance-type-none%27%20OR%20FURB168)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fisinstance_type_none.rs#L36" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

객체의 타입이 `None`인지 확인하는 `isinstance` 사용을 검사합니다.

## 왜 나쁜가요?

`None`의 인스턴스는 언제나 하나뿐이므로, 객체가 `None`인지 확인할 때는 `is` 연산자를 사용하는 것이 더 효율적이고 읽기 쉽습니다.

## 예제

```python
isinstance(obj, type(None))
```

다음과 같이 고칩니다.

```python
obj is None
```

## 수정 안전성

호출 안에 주석이 있으면 수정이 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `isinstance`](https://docs.python.org/3/library/functions.html#isinstance)
- [Python 문서: `None`](https://docs.python.org/3/library/constants.html#None)
- [Python 문서: `type`](https://docs.python.org/3/library/functions.html#type)
- [Python 문서: 동일성 비교](https://docs.python.org/3/reference/expressions.html#is-not)
