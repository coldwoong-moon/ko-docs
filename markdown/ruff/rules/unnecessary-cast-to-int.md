<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-cast-to-int/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-cast-to-int (RUF046)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-cast-to-int%27%20OR%20RUF046)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_cast_to_int.rs#L45" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

이미 정수인 값에 대한 `int` 변환을 검사합니다.

## 왜 나쁜가요?

이러한 변환은 불필요합니다.

## 알려진 문제

값이 `__round__`, `__ceil__`, `__floor__`, `__trunc__` 연산자를 재정의하여 정수를 반환하지 않는 경우, 이 규칙은 `round`, `math.ceil`, `math.floor`, `math.trunc` 호출에서 거짓 양성을 일으킬 수 있습니다.

## 예제

```python
int(len([]))
int(round(foo, None))
```

다음과 같이 고칩니다.

```python
len([])
round(foo)
```

## 수정 안전성

`round`, `math.ceil`, `math.floor`, `math.truncate`에 대한 수정은 안전하지 않습니다. `__round__`, `__ceil__`, `__floor__`, `__trunc__` 던더 메서드를 재정의하여 정수를 반환하지 않는 값의 경우 `int` 변환을 제거하면 의미가 바뀔 수 있기 때문입니다.
