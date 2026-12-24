<!-- 원문: https://docs.astral.sh/ruff/rules/glob/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# glob (PTH207)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27glob%27%20OR%20PTH207)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fglob_rule.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

## 하는 일

`glob.glob()`과 `glob.iglob()`의 사용을 검사합니다.

## 왜 나쁜가요?

`pathlib`은 `os`와 `glob`이 제공하는 저수준 API에 비해 경로 조작을 위한 고수준 API를 제공합니다.

가능하면 `Path.glob()`과 같은 `Path` 객체 메서드를 사용하는 것이 대응하는 저수준 함수(예: `glob.glob()`)보다 가독성을 높일 수 있습니다.

`glob.glob()`과 `Path.glob()`은 정확히 동등하지 않다는 점에 유의하세요.

|                   | `glob` 모듈 함수 | `Path.glob()` |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 숨김 파일 | 기본적으로 숨김 파일을 제외합니다. Python 3.11 이상에서는 `include_hidden` 키워드를 사용하여 숨김 디렉터리를 포함할 수 있습니다. | 기본적으로 숨김 파일을 포함합니다. |
| 즉시성 | `glob.iglob()`은 지연 이터레이터를 반환합니다. 내부적으로 `glob.glob()`은 단순히 그 이터레이터를 리스트로 변환합니다. | `Path.glob()`은 지연 이터레이터를 반환합니다. |
| 작업 디렉터리 | `glob.glob()`과 `glob.iglob()`은 현재 작업 디렉터리를 설정하는 `root_dir` 키워드를 받습니다. | `Path.rglob()`을 사용하여 상대 경로를 반환할 수 있습니다. |
| Globstar(`**`) | `**` 패턴이 모든 파일과 0개 이상의 디렉터리, 하위 디렉터리, 심볼릭 링크와 일치하려면 `recursive` 플래그를 `True`로 설정해야 합니다. | `Path.glob()`에서 `**` 패턴은 "이 디렉터리와 모든 하위 디렉터리, 재귀적으로"를 의미합니다. 즉, 재귀적 글로빙을 활성화합니다. |

## 예제

```python
import glob
import os

glob.glob(os.path.join("my_path", "requirements*.txt"))
```

다음과 같이 고칩니다.

```python
from pathlib import Path

Path("my_path").glob("requirements*.txt")
```

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 문자열을 직접 다루는 저수준 대안보다 성능이 떨어질 수 있으며 특히 이전 버전의 Python에서 그렇습니다.

## 참고 자료

- [Python 문서: `Path.glob`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.glob)
- [Python 문서: `Path.rglob`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.rglob)
- [Python 문서: `glob.glob`](https://docs.python.org/3/library/glob.html#glob.glob)
- [Python 문서: `glob.iglob`](https://docs.python.org/3/library/glob.html#glob.iglob)
- [PEP 428 – The pathlib module – object-oriented filesystem paths](https://peps.python.org/pep-0428/)
- [Why you should be using pathlib](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [No really, pathlib is great](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
