<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-double-cast-or-process/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-double-cast-or-process (C414)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-double-cast-or-process%27%20OR%20C414)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_double_cast_or_process.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`list()`, `set()`, `sorted()`, `tuple()` 호출 안에 있는 불필요한 `list()`, `reversed()`, `set()`, `sorted()`, `tuple()` 호출을 검사합니다.

## 왜 나쁜가요?

나열된 함수를 추가 `list()`, `set()`, `sorted()`, `tuple()` 호출로 감싸서 이터러블을 이중으로 변환하거나 처리할 필요가 없습니다. 이는 중복되고 비효율적이며 읽는 사람을 혼란스럽게 할 수 있습니다.

## 예제

```python
list(tuple(iterable))
```

다음과 같이 고칩니다.

```python
list(iterable)
```

이 규칙은 `list()`, `reversed()`, `set()`, `sorted()`, `tuple()`을 포함한 다양한 함수에 적용됩니다. 예를 들면 다음과 같습니다.

- `list(list(iterable))` 대신 `list(iterable)`을 사용하세요.
- `list(tuple(iterable))` 대신 `list(iterable)`을 사용하세요.
- `tuple(list(iterable))` 대신 `tuple(iterable)`을 사용하세요.
- `tuple(tuple(iterable))` 대신 `tuple(iterable)`을 사용하세요.
- `set(set(iterable))` 대신 `set(iterable)`을 사용하세요.
- `set(list(iterable))` 대신 `set(iterable)`을 사용하세요.
- `set(tuple(iterable))` 대신 `set(iterable)`을 사용하세요.
- `set(sorted(iterable))` 대신 `set(iterable)`을 사용하세요.
- `set(reversed(iterable))` 대신 `set(iterable)`을 사용하세요.
- `sorted(list(iterable))` 대신 `sorted(iterable)`을 사용하세요.
- `sorted(tuple(iterable))` 대신 `sorted(iterable)`을 사용하세요.
- `sorted(sorted(iterable))` 대신 `sorted(iterable)`을 사용하세요.
- `sorted(reversed(iterable))` 대신 `sorted(iterable)`을 사용하세요.

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.
