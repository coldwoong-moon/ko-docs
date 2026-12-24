<!-- 원문: https://docs.astral.sh/ruff/rules/reimplemented-starmap/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# reimplemented-starmap (FURB140)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.291">v0.0.291</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27reimplemented-starmap%27%20OR%20FURB140)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Freimplemented_starmap.rs#L53" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`itertools.starmap`으로 바꿀 수 있는 제너레이터 표현식, 리스트 컴프리헨션, 집합 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

이터레이터의 값을 언패킹하여 함수에 직접 전달할 때는 `itertools.starmap`을 사용하는 것이 좋습니다.

`itertools.starmap`을 사용하면 더 간결하고 읽기 쉽습니다. 또한 제너레이터 표현식보다 효율적이며, 일부 Python 버전에서는 컴프리헨션보다도 효율적입니다.

## 알려진 문제

Python 3.12부터 `itertools.starmap`은 컴프리헨션보다 효율이 떨어집니다([#7771]). 이는 컴프리헨션을 더 빠르게 만든 [PEP 709] 때문입니다.

## 예제

```python
all(predicate(a, b) for a, b in some_iterable)
```

다음과 같이 고칩니다.

```python
from itertools import starmap


all(starmap(predicate, some_iterable))
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `itertools.starmap`](https://docs.python.org/3/library/itertools.html#itertools.starmap)

[#7771]: https://github.com/astral-sh/ruff/issues/7771
[pep 709]: https://peps.python.org/pep-0709/
