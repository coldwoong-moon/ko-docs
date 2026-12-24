<!-- 원문: https://docs.astral.sh/ruff/rules/unsorted-dunder-all/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unsorted-dunder-all (RUF022)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unsorted-dunder-all%27%20OR%20RUF022)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fsort_dunder_all.rs#L99" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

"isort 스타일" 정렬에 따라 정렬되지 않은 `__all__` 정의를 검사합니다.

isort 스타일 정렬은 먼저 대소문자 표기에 따라 항목을 정렬합니다. SCREAMING_SNAKE_CASE 이름(관례상 전역 상수에 사용)이 먼저 오고, CamelCase 이름(관례상 클래스에 사용)이 그다음에 오며, 나머지가 뒤를 잇습니다. 각 범주 안에서는 [자연 정렬](https://en.wikipedia.org/wiki/Natural_sort_order)을 사용하여 요소를 정렬합니다.

여기서 "isort 스타일" 정렬은 `isort`가 임포트된 심벌을 대소문자 표기에 따라 분류하고 정렬하는 방식(`isort`의 [`order-by-type`](https://isort.readthedocs.io/en/latest/configuration/options.html#order-by-type) 설정과 유사)을 가리킵니다. `__all__`을 엄격하게 사전순으로 정렬하는 `isort`의 [`sort-reexports`](https://isort.readthedocs.io/en/latest/configuration/options.html#sort-re-exports) 옵션을 가리키는 것이 아닙니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. `__all__`에 공통 관례를 사용하여 코드를 더 읽기 쉽고 관용적으로 만드세요.

## 예제

```python
import sys

__all__ = [
    "b",
    "c",
    "a",
]

if sys.platform == "win32":
    __all__ += ["z", "y"]
```

다음과 같이 고칩니다.

```python
import sys

__all__ = [
    "a",
    "b",
    "c",
]

if sys.platform == "win32":
    __all__ += ["y", "z"]
```

## 수정 안전성

`__all__` 정의 안에 한 줄 전체를 차지하는 주석이 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 예를 들면 다음과 같습니다.

```py
__all__ = [
    # eggy things
    "duck_eggs",
    "chicken_eggs",
    # hammy things
    "country_ham",
    "parma_ham",
]
```

이는 모듈의 API 안에서 범주를 구분하는 데 흔히 사용하는 패턴이지만, `__all__`의 항목을 알파벳순으로 정렬할 때 이러한 범주를 유지하려고 시도하는 것은 이 규칙의 범위를 벗어납니다.

한 줄에 `__all__` 항목이 세 개 이상 있고 그 줄 끝에 주석도 있으면 수정이 안전하지 않은 것으로 표시됩니다. 이 경우 `__all__`을 정렬할 때 주석을 어느 항목과 함께 옮겨야 하는지 정확히 판단할 수 없기 때문입니다.

```py
__all__ = [
    "a", "c", "e",  # a comment
    "b", "d", "f",  # a second  comment
]
```

그 외의 경우 이 규칙의 수정은 Python 코드의 의미를 바꾸는 일이 매우 드물다는 점에서 항상 안전한 것으로 표시됩니다. 그러나 드물기는 해도 `__all__`에 있는 항목의 정확한 순회 순서에 의존하는 다른 곳의 코드가 `__all__`의 값을 읽을 수 있으며, 이 경우 이론적으로는 이 규칙의 수정이 코드를 망가뜨릴 수 있습니다.
