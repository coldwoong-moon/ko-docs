<!-- 원문: https://docs.astral.sh/ruff/rules/os-sep-split/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-sep-split (PTH206)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-sep-split%27%20OR%20PTH206)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fos_sep_split.rs#L56" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

## 하는 일

`.split(os.sep)`의 사용을 검사합니다

## 왜 나쁜가요?

경로를 조작할 때는 표준 라이브러리의 `pathlib` 모듈을 사용해야 합니다. 이 모듈은 `Path` 객체에 대한 일반적인 연산에 필요한 기능을 갖춘 고수준 API를 제공합니다.

## 예제

경로의 모든 부분이 필요한 것이 아니라면 `Path` 객체의 `name`과 `parent` 어트리뷰트를 사용해야 합니다. 그렇지 않으면 마지막 예제와 같이 `parts` 어트리뷰트를 사용할 수 있습니다.

```python
import os

"path/to/file_name.txt".split(os.sep)[-1]

"path/to/file_name.txt".split(os.sep)[-2]

# Iterating over the path parts
if any(part in blocklist for part in "my/file/path".split(os.sep)):
    ...
```

다음과 같이 고칩니다.

```python
from pathlib import Path

Path("path/to/file_name.txt").name

Path("path/to/file_name.txt").parent.name

# Iterating over the path parts
if any(part in blocklist for part in Path("my/file/path").parts):
    ...
```

## 알려진 문제

`pathlib`을 사용하면 코드의 가독성과 타입 안전성을 높일 수 있지만, 특히 이전 버전의 Python에서는 문자열을 직접 다루는 것보다 성능이 떨어질 수 있습니다.

## 참고 자료

- [PEP 428 – The pathlib module – object-oriented filesystem paths](https://peps.python.org/pep-0428/)
- [Why you should be using pathlib](https://treyhunner.com/2018/12/why-you-should-be-using-pathlib/)
- [No really, pathlib is great](https://treyhunner.com/2019/01/no-really-pathlib-is-great/)
