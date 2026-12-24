<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-iterable-allocation-for-first-element/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-iterable-allocation-for-first-element (RUF015)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.278">v0.0.278</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-iterable-allocation-for-first-element%27%20OR%20RUF015)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_iterable_allocation_for_first_element.rs#L57" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

`next(iter(...))`로 바꿀 수 있는 다음 구문을 검사합니다.

- `list(...)[0]`
- `tuple(...)[0]`
- `list(i for i in ...)[0]`
- `[i for i in ...][0]`
- `list(...).pop(0)`

## 왜 나쁜가요?

예를 들어 `list(...)`를 호출하면 컬렉션 전체의 새 리스트가 만들어지며, 컬렉션이 크면 비용이 매우 클 수 있습니다. 컬렉션의 첫 번째 요소만 필요하면 `next(...)` 또는 `next(iter(...)`를 사용하여 첫 번째 요소를 지연 방식으로 가져올 수 있습니다. 다른 구문도 마찬가지입니다.

## 예제

```python
head = list(x)[0]
head = [x * x for x in range(10)][0]
```

다음과 같이 고칩니다.

```python
head = next(iter(x))
head = next(x * x for x in range(10))
```

## 수정 안전성

예를 들어 `list(...)[0]`에서 `next(iter(...))`로 옮기면 프로그램의 동작이 두 가지 면에서 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

1. 첫째, 위에서 언급한 모든 구문은 컬렉션 전체를 즉시 평가하지만 `next(iter(...))`는 첫 번째 요소만 평가합니다. 따라서 순회 중 발생하는 부수 효과가 지연됩니다.
1. 둘째, 컬렉션이 비어 있을 때 대괄호 표기법 `[0]`이나 `pop()` 함수로 컬렉션의 멤버에 접근하면 `IndexError`가 발생하지만, `next(iter(...))`는 `StopIteration`을 발생시킵니다.

## 참고 자료

- [Python의 이터레이터와 이터러블: 효율적으로 순회하기](https://realpython.com/python-iterators-iterables/#when-to-use-an-iterator-in-python)
