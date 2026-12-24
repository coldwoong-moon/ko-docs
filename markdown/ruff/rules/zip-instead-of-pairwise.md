<!-- 원문: https://docs.astral.sh/ruff/rules/zip-instead-of-pairwise/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# zip-instead-of-pairwise (RUF007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.257">v0.0.257</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27zip-instead-of-pairwise%27%20OR%20RUF007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fzip_instead_of_pairwise.rs#L43" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

연속된 요소 쌍을 순회하기 위해 `zip()`을 사용하는지 검사합니다.

## 왜 나쁜가요?

연속된 요소 쌍을 순회할 때는 `zip()`보다 `itertools.pairwise()`를 사용하는 것이 좋습니다.

`itertools.pairwise()`가 더 읽기 쉽고 코드의 의도를 더 명확하게 전달합니다.

## 예제

```python
letters = "ABCD"
zip(letters, letters[1:])  # ("A", "B"), ("B", "C"), ("C", "D")
```

다음과 같이 고칩니다.

```python
from itertools import pairwise

letters = "ABCD"
pairwise(letters)  # ("A", "B"), ("B", "C"), ("C", "D")
```

## 수정 안전성

이 수정은 객체를 슬라이싱하면(예: `obj[1:]`) 원래 객체와 같은 타입과 순회 동작을 가진 값이 만들어진다고 가정하므로 항상 안전하지 않은 것으로 표시됩니다. 슬라이스를 제대로 처리하지 않고 `__getitem__`을 재정의하는 사용자 정의 타입에서는 이것이 보장되지 않습니다. 또한 수정이 주석을 삭제할 수 있습니다.

## 참고 자료

- [Python 문서: `itertools.pairwise`](https://docs.python.org/3/library/itertools.html#itertools.pairwise)
