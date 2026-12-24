<!-- 원문: https://docs.astral.sh/ruff/rules/os-path-splitext/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-path-splitext (PTH122)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-path-splitext%27%20OR%20PTH122)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Fviolations.rs#L113" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

## 하는 일

`os.path.splitext`의 사용을 검사합니다.

## 왜 나쁜가요?

`pathlib`은 `os.path`가 제공하는 저수준 API에 비해 경로 조작을 위한 고수준 API를 제공합니다. 가능하면 `Path.suffix`나 `Path.stem`과 같은 `Path` 객체 메서드를 사용하는 것이 `os.path` 모듈의 대응 함수(예: `os.path.splitext()`)보다 가독성을 높일 수 있습니다.

`os.path.splitext()`는 구체적으로 파일의 루트와 확장자로 이루어진 튜플을 반환합니다(예를 들어 `splitext('/foo/bar.py')`의 경우 `os.path.splitext()`는 `("foo/bar", ".py")`를 반환합니다). 이 출력은 `Path.suffix`(`".py"`), `Path.stem`(`"bar"`), `Path.parent`(`"foo"`)를 조합하여 재구성할 수 있습니다.

## 예시

```python
import os

(root, ext) = os.path.splitext("foo/bar.py")
```

다음과 같이 고칩니다.

```python
from pathlib import Path

path = Path("foo/bar.py")
root = path.parent / path.stem
ext = path.suffix
```

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 문자열을 직접 다루는 저수준 대안보다 성능이 떨어질 수 있으며 특히 이전 버전의 Python에서 그렇습니다.

## 참고 자료

- [Python 문서: `Path.suffix`](https://docs.python.org/3/library/pathlib.html#pathlib.PurePath.suffix)
- [Python 문서: `Path.suffixes`](https://docs.python.org/3/library/pathlib.html#pathlib.PurePath.suffixes)
- [Python 문서: `os.path.splitext`](https://docs.python.org/3/library/os.path.html#os.path.splitext)
- [PEP 428 – The pathlib module – object-oriented filesystem paths](https://peps.python.org/pep-0428/)
- [`os`와 `pathlib`의 대응 관계](https://docs.python.org/3/library/pathlib.html#corresponding-tools)
- [Why you should be using pathlib](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [No really, pathlib is great](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
