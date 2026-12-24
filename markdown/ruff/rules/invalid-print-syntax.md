<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-print-syntax/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-print-syntax (F633)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.39">v0.0.39</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-print-syntax%27%20OR%20F633)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Finvalid_print_syntax.rs#L50" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

`>>` 문법을 사용하는 `print` 문을 검사합니다.

## 왜 나쁜가요?

Python 2에서는 `print` 문을 `>>` 문법과 함께 사용하여 파일류 객체에 출력할 수 있습니다. 이 `print >> sys.stderr` 문법은 Python 3에는 더 이상 존재하지 않으며, Python 3에서 `print`는 문이 아니라 함수일 뿐입니다.

대신 `print` 함수의 `file` 키워드 인수, `sys.stderr.write` 함수 또는 `logging` 모듈을 사용하세요.

## 예제

```python
from __future__ import print_function
import sys

print >> sys.stderr, "Hello, world!"
```

다음과 같이 고칩니다.

```python
print("Hello, world!", file=sys.stderr)
```

또는:

```python
import sys

sys.stderr.write("Hello, world!\n")
```

또는:

```python
import logging

logging.error("Hello, world!")
```

## 참고 자료

- [Python 문서: `print`](https://docs.python.org/3/library/functions.html#print)
