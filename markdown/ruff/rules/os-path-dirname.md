<!-- 원문: https://docs.astral.sh/ruff/rules/os-path-dirname/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-path-dirname (PTH120)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-path-dirname%27%20OR%20PTH120)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fos_path_dirname.rs#L62" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`os.path.dirname`의 사용을 검사합니다.

## 왜 나쁜가요?

`pathlib`은 `os.path`가 제공하는 저수준 API에 비해 경로 조작을 위한 고수준 API를 제공합니다. 가능하면 `Path.parent`와 같은 `Path` 객체 메서드를 사용하는 것이 `os.path` 모듈의 대응 함수(예: `os.path.dirname()`)보다 가독성을 높일 수 있습니다.

## 예시

```python
import os

os.path.dirname(__file__)
```

다음과 같이 고칩니다.

```python
from pathlib import Path

Path(__file__).parent
```

## 수정 안전성

교체한 코드가 원래 코드와 항상 의미상 동등한 것은 아니므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. 특히 `pathlib`은 경로 정규화를 수행하므로 `os.path.dirname`과 결과가 달라질 수 있습니다. 예를 들어 이 정규화는 다음을 수행합니다.

- 연속된 슬래시를 하나로 합칩니다(예: `"a//b"` → `"a/b"`).
- 끝의 슬래시를 제거합니다(예: `"a/b/"` → `"a/b"`).
- `"."`을 없앱니다(예: `"a/./b"` → `"a/b"`).

따라서 `os.path.dirname`이 반환하는 정확한 문자열에 의존하는 코드는 수정 후 다르게 동작할 수 있습니다.

또한 `os.path.dirname()`은 `str` 또는 `bytes`(`AnyStr`)를 반환하지만 `Path.parent`는 `Path` 객체를 반환하므로 수정이 안전하지 않은 것으로 표시됩니다. 이런 반환 타입의 변화로 반환값을 사용하는 코드가 깨질 수 있습니다.

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 문자열을 직접 다루는 저수준 대안보다 성능이 떨어질 수 있으며 특히 이전 버전의 Python에서 그렇습니다.

## 참고 자료

- [Python 문서: `PurePath.parent`](https://docs.python.org/3/library/pathlib.html#pathlib.PurePath.parent)
- [Python 문서: `os.path.dirname`](https://docs.python.org/3/library/os.path.html#os.path.dirname)
- [PEP 428 – The pathlib module – object-oriented filesystem paths](https://peps.python.org/pep-0428/)
- [`os`와 `pathlib`의 대응 관계](https://docs.python.org/3/library/pathlib.html#corresponding-tools)
- [Why you should be using pathlib](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [No really, pathlib is great](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
