<!-- 원문: https://docs.astral.sh/ruff/rules/os-stat/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-stat (PTH116)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-stat%27%20OR%20PTH116)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fos_stat.rs#L68" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`os.stat`의 사용을 검사합니다.

## 왜 나쁜가요?

`pathlib`은 `os`가 제공하는 저수준 API에 비해 경로 조작을 위한 고수준 API를 제공합니다. 가능하면 `Path.stat()`과 같은 `Path` 객체 메서드를 사용하는 것이 `os` 모듈의 대응 함수(예: `os.path.stat()`)보다 가독성을 높일 수 있습니다.

## 예시

```python
import os
from pwd import getpwuid
from grp import getgrgid

stat = os.stat(file_name)
owner_name = getpwuid(stat.st_uid).pw_name
group_name = getgrgid(stat.st_gid).gr_name
```

다음과 같이 고칩니다.

```python
from pathlib import Path

file_path = Path(file_name)
stat = file_path.stat()
owner_name = file_path.owner()
group_name = file_path.group()
```

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 문자열을 직접 다루는 저수준 대안보다 성능이 떨어질 수 있으며 특히 이전 버전의 Python에서 그렇습니다.

## 수정 안전성

`pathlib.Path`와 `os.stat`은 `bytes` 경로와 파일 디스크립터를 처리하는 방식이 다르므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `Path.stat`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.stat)
- [Python 문서: `Path.group`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.group)
- [Python 문서: `Path.owner`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.owner)
- [Python 문서: `os.stat`](https://docs.python.org/3/library/os.html#os.stat)
- [PEP 428 – The pathlib module – object-oriented filesystem paths](https://peps.python.org/pep-0428/)
- [`os`와 `pathlib`의 대응 관계](https://docs.python.org/3/library/pathlib.html#corresponding-tools)
- [Why you should be using pathlib](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [No really, pathlib is great](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
