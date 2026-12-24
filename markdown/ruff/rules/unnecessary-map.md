<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-map/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-map (C417)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.74">v0.0.74</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-map%27%20OR%20C417)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_map.rs#L73" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

람다 함수를 사용하는 불필요한 `map()` 호출을 검사합니다.

## 왜 나쁜가요?

`func`가 람다일 때 `map(func, iterable)`을 사용하면 제너레이터 표현식이나 컴프리헨션을 사용하는 것보다 느립니다. 후자는 더 읽기 쉬울 뿐 아니라 함수 호출 오버헤드도 피할 수 있기 때문입니다.

이 규칙은 `list()`, `set()`, `dict()` 호출 안의 `map()` 호출에도 적용됩니다. 예를 들면 다음과 같습니다.

- `list(map(lambda num: num * 2, nums))` 대신 `[num * 2 for num in nums]`를 사용하세요.
- `set(map(lambda num: num % 2 == 0, nums))` 대신 `{num % 2 == 0 for num in nums}`를 사용하세요.
- `dict(map(lambda v: (v, v ** 2), values))` 대신 `{v: v ** 2 for v in values}`를 사용하세요.

## 예제

```python
map(lambda x: x + 1, iterable)
```

다음과 같이 고칩니다.

```python
(x + 1 for x in iterable)
```

## 알려진 문제

매핑된 표현식이 예외를 발생시키는 경우 `map` 객체와 제너레이터 표현식은 서로 바꿔 쓸 수 없습니다. 예외가 제너레이터 밖으로 전파되면 제너레이터가 닫히므로 이후의 모든 `next()` 호출은 `StopIteration`을 발생시킵니다. `map` 객체는 닫히지 않으므로 오류 이후에도 순회를 재개할 수 있습니다.

```python
values = ["0", "x", "2"]

m = map(lambda v: int(v), values)
next(m)  # 0
next(m)  # raises ValueError
next(m)  # 2

g = (int(v) for v in values)
next(g)  # 0
next(g)  # raises ValueError
next(g)  # raises StopIteration
```

Ruff는 호출자가 이 차이에 의존하는지 알 수 없으므로 이러한 경우에도 진단을 보고합니다.

## 수정 안전성

위에서 설명한 것처럼 결과 이터레이터 밖으로 오류가 전파되는 방식이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 호출을 다시 작성할 때 주석이 누락될 수도 있습니다.
