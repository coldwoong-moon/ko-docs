<!-- 원문: https://docs.astral.sh/ruff/rules/os-path-abspath/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-path-abspath (PTH100)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-path-abspath%27%20OR%20PTH100)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fos_path_abspath.rs#L60" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`os.path.abspath`의 사용을 검사합니다.

## 왜 나쁜가요?

`pathlib`은 `os.path`가 제공하는 저수준 API에 비해 경로 조작을 위한 고수준 API를 제공합니다. 가능하면 `Path.resolve()`와 같은 `Path` 객체 메서드를 사용하는 것이 `os.path` 모듈의 대응 함수(예: `os.path.abspath()`)보다 가독성을 높일 수 있습니다.

## 예시

```python
import os

file_path = os.path.abspath("../path/to/file")
```

다음과 같이 고칩니다.

```python
from pathlib import Path

file_path = Path("../path/to/file").resolve()
```

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 문자열을 직접 다루는 저수준 대안보다 성능이 떨어질 수 있으며 특히 이전 버전의 Python에서 그렇습니다.

## 수정 안전성

`Path.resolve()`는 심볼릭 링크를 해석하지만 `os.path.abspath()`는 해석하지 않으므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. 심볼릭 링크의 해석 여부가 중요하다면 `Path.absolute()`를 사용해야 할 수 있습니다. 하지만 `Path.absolute()`는 `os.path.abspath()` 및 `Path.resolve()`와 달리 경로의 `..` 구성 요소를 제거하지도 않으므로, 이런 특정한 동작의 조합이 필요하다면 기존 `pathlib` 대안은 없습니다. CPython 이슈 [#69200](https://github.com/python/cpython/issues/69200)을 참고하세요.

또한 `os.path.abspath()`는 `str` 또는 `bytes`(`AnyStr`)를 반환하지만 `Path.resolve()`는 `Path` 객체를 반환하므로 수정이 안전하지 않은 것으로 표시됩니다. 이런 반환 타입의 변화로 반환값을 사용하는 코드가 깨질 수 있습니다.

## 참고 자료

- [Python 문서: `Path.resolve`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.resolve)
- [Python 문서: `os.path.abspath`](https://docs.python.org/3/library/os.path.html#os.path.abspath)
- [PEP 428 – The pathlib module – object-oriented filesystem paths](https://peps.python.org/pep-0428/)
- [`os`와 `pathlib`의 대응 관계](https://docs.python.org/3/library/pathlib.html#corresponding-tools)
- [Why you should be using pathlib](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [No really, pathlib is great](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
