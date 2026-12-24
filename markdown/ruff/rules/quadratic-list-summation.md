<!-- 원문: https://docs.astral.sh/ruff/rules/quadratic-list-summation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# quadratic-list-summation (RUF017)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.285">v0.0.285</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27quadratic-list-summation%27%20OR%20RUF017)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fquadratic_list_summation.rs#L72" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

리스트의 리스트를 평탄화하는 데 `sum()`을 사용하는지 검사합니다. 이 방식은 이차 복잡도를 가집니다.

## 왜 나쁜가요?

리스트의 리스트를 평탄화하는 데 `sum()`을 사용하면 합산하는 요소마다 `sum()`이 새 리스트를 만들기 때문에 리스트 개수에 대해 이차 시간이 걸립니다.

이차 복잡도를 피하려면 다른 방법으로 리스트를 평탄화하는 것을 고려하세요. 다음 방법은 모두 리스트 개수에 대해 선형입니다.

- `[*sublist for sublist in lists]` (Python 3.15 이상)
- `functools.reduce(operator.iadd, lists, [])`
- `list(itertools.chain.from_iterable(lists))`
- `[item for sublist in lists for item in sublist]`

관련 위반을 수정할 때 Ruff는 Python 3.15 이상에서 별표 리스트 컴프리헨션 형식을 사용합니다. 그보다 오래된 Python 버전에서는 `functools.reduce` 형식을 대신 사용하며, 이 형식은 [마이크로벤치마크][microbenchmarks]에서 3.15 이전의 다른 대안보다 성능이 좋습니다.

## 예제

```python
lists = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
joined = sum(lists, [])
```

Python 3.14 이하에서는 다음과 같이 사용하세요.

```python
import functools
import operator

lists = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
joined = functools.reduce(operator.iadd, lists, [])
```

Python 3.15 이상에서는 다음과 같이 사용하세요.

```python
lists = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
joined = [*sublist for sublist in lists]
```

## 수정 안전성

이 수정은 항상 안전하지 않은 것으로 표시됩니다. 이전에는 `sum`에 리스트가 필요했던 자리에서 대체 코드는 모든 이터러블을 받아들일 수 있기 때문입니다. Python 3.15 이상에서 Ruff는 리스트 컴프리헨션 안의 이터러블 언패킹을 사용하고, 그보다 오래된 Python 버전에서는 `operator.iadd`를 사용합니다. 두 경우 모두 이전에 오류를 일으키던 코드가 조용히 성공할 수 있습니다. 또한 수정 과정에서 원래 코드의 주석이 제거될 수 있습니다.

## 참고 자료

- [*How Not to Flatten a List of Lists in Python*](https://mathieularose.com/how-not-to-flatten-a-list-of-lists-in-python)
- [*How do I make a flat list out of a list of lists?*](https://stackoverflow.com/questions/952914/how-do-i-make-a-flat-list-out-of-a-list-of-lists/953097#953097)

[microbenchmarks]: https://github.com/astral-sh/ruff/issues/5073#issuecomment-1591836349
