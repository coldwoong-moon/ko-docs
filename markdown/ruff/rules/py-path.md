<!-- 원문: https://docs.astral.sh/ruff/rules/py-path/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# py-path (PTH124)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27py-path%27%20OR%20PTH124)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Fviolations.rs#L150" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

## 하는 일

`py.path` 라이브러리의 사용을 검사합니다.

## 왜 나쁜가요?

`py.path` 라이브러리는 유지 관리 모드에 있습니다. 대신 표준 라이브러리의 `pathlib` 모듈이나 `path`(이전의 `py.path`)와 같은 서드파티 모듈을 사용하세요.

## 예시

```python
import py.path

p = py.path.local("/foo/bar").join("baz/qux")
```

다음과 같이 고칩니다.

```python
from pathlib import Path

p = Path("/foo/bar") / "bar" / "qux"
```

## 참고 자료

- [Python 문서: `Pathlib`](https://docs.python.org/3/library/pathlib.html)
- [Path 저장소](https://github.com/jaraco/path)
