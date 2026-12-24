<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-empty-iterable-within-deque-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-empty-iterable-within-deque-call (RUF037)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-empty-iterable-within-deque-call%27%20OR%20RUF037)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_literal_within_deque_call.rs#L50" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

첫 번째 인수로 빈 이터러블을 사용하는 `collections.deque`를 검사합니다.

## 왜 나쁜가요?

이것이 이미 기본 동작이므로 deque의 이터러블로 빈 리터럴을 사용할 필요가 없습니다.

## 예제

```python
from collections import deque

queue = deque(set())
queue = deque([], 10)
```

다음과 같이 고칩니다.

```python
from collections import deque

queue = deque()
queue = deque(maxlen=10)
```

## 수정 안전성

`deque` 호출에 있는 주석을 삭제하게 되거나 `iterable`과 `maxlen` 이외의 인식할 수 없는 인수가 있으면 수정이 안전하지 않은 것으로 표시됩니다.

## 수정 제공 여부

첫 이터러블 뒤에 별표 인수가 있으면 이 규칙의 수정을 사용할 수 없습니다.

## 참고 자료

- [Python 문서: `collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque)
