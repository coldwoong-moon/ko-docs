<!-- 원문: https://docs.astral.sh/ruff/rules/builtin-open/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# builtin-open (PTH123)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27builtin-open%27%20OR%20PTH123)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fbuiltin_open.rs#L53" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

내장 함수 `open()`의 사용을 검사합니다.

## 왜 나쁜가요?

`pathlib`은 경로 조작을 위한 고수준 API를 제공합니다. 가능한 경우 내장 함수 `open`보다 `Path.open()` 같은 `Path` 객체 메서드를 사용하면 가독성을 높일 수 있습니다.

## 예시

```python
with open("f1.py", "wb") as fp:
    ...
```

다음과 같이 고칩니다.

```python
from pathlib import Path

with Path("f1.py").open("wb") as fp:
    ...
```

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 특히 이전 버전의 Python에서는 문자열을 직접 다루는 것보다 성능이 떨어질 수 있습니다.

## 수정 안전성

대체로 인해 원래 표현식에 붙은 주석이 제거되는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `Path.open`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.open)
- [Python 문서: `open`](https://docs.python.org/3/library/functions.html#open)
- [PEP 428 – pathlib 모듈 – 객체 지향 파일 시스템 경로](https://peps.python.org/pep-0428/)
- [`os`와 `pathlib`의 대응 관계](https://docs.python.org/3/library/pathlib.html#corresponding-tools)
- [pathlib을 사용해야 하는 이유](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [정말로, pathlib은 훌륭합니다](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
