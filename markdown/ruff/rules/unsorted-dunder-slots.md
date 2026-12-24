<!-- 원문: https://docs.astral.sh/ruff/rules/unsorted-dunder-slots/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unsorted-dunder-slots (RUF023)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unsorted-dunder-slots%27%20OR%20RUF023)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fsort_dunder_slots.rs#L86" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

[자연 정렬](https://en.wikipedia.org/wiki/Natural_sort_order)에 따라 정렬되지 않은 `__slots__` 정의를 검사합니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 이 특수 변수에 공통 관례를 사용하여 코드를 더 읽기 쉽고 관용적으로 만드세요.

## 예제

```python
class Dog:
    __slots__ = "name", "breed"
```

다음과 같이 고칩니다.

```python
class Dog:
    __slots__ = "breed", "name"
```

## 수정 안전성

이 규칙의 수정은 세 가지 상황에서 안전하지 않은 것으로 표시됩니다.

첫째, `__slots__` 정의 안에 한 줄 전체를 차지하는 주석이 있으면 수정이 안전하지 않습니다. 예를 들면 다음과 같습니다.

```py
class Foo:
    __slots__ = [
        # eggy things
        "duck_eggs",
        "chicken_eggs",
        # hammy things
        "country_ham",
        "parma_ham",
    ]
```

이는 클래스의 슬롯 안에서 범주를 구분하는 데 흔히 사용하는 패턴이지만, `__slots__`의 항목에 자연 정렬을 적용할 때 이러한 범주를 유지하려고 시도하는 것은 이 규칙의 범위를 벗어납니다.

둘째, 한 줄에 `__slots__` 항목이 세 개 이상 있고 그 줄 끝에 주석도 있으면 수정이 안전하지 않은 것으로 표시됩니다. 이 경우 `__slots__`를 정렬할 때 주석을 어느 항목과 함께 옮겨야 하는지 정확히 판단할 수 없기 때문입니다.

```py
class Bar:
    __slots__ = [
        "a", "c", "e",  # a comment
        "b", "d", "f",  # a second  comment
    ]
```

마지막으로, 같은 파일의 다른 곳에 있는 코드가 어떤 방식으로든 `__slots__` 변수를 읽는 것을 Ruff가 감지할 수 있고 `__slots__` 변수에 집합이 대입되지 않은 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 클래스의 `__slots__`를 순회하거나 다른 값에 대입하는 경우 `__slots__`에 있는 항목의 순서가 의미를 가질 수 있기 때문입니다.

그 밖의 대다수 경우에는 이 규칙의 수정이 문제를 일으킬 가능성이 낮으므로 Ruff는 수정을 안전한 것으로 표시합니다. 그러나 드물기는 해도 `__slots__` 정의가 있는 모듈 밖의 코드가 `__slots__`의 값을 읽을 수 있으며, 이 경우 이론적으로는 이 규칙의 수정이 코드를 망가뜨릴 수 있습니다.
