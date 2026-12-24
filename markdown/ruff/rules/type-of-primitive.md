<!-- 원문: https://docs.astral.sh/ruff/rules/type-of-primitive/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# type-of-primitive (UP003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27type-of-primitive%27%20OR%20UP003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Ftype_of_primitive.rs#L33" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

원시 타입을 인수로 받는 `type` 사용을 검사합니다.

## 왜 나쁜가요?

`type()`은 주어진 객체의 타입을 반환합니다. 원시 타입의 타입은 항상 미리 알 수 있고 직접 접근할 수 있으며, 이 방식이 `type()`을 사용하는 것보다 더 간결하고 명시적입니다.

## 예제

```python
type(1)
```

다음과 같이 고칩니다.

```python
int
```

## 참고 자료

- [Python 문서: `type()`](https://docs.python.org/3/library/functions.html#type)
- [Python 문서: 내장 타입](https://docs.python.org/3/library/stdtypes.html)
