<!-- 원문: https://docs.astral.sh/ruff/rules/path-constructor-current-directory/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# path-constructor-current-directory (PTH201)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27path-constructor-current-directory%27%20OR%20PTH201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Fpath_constructor_current_directory.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

현재 디렉터리로 초기화된 `pathlib.Path` 객체를 검사합니다.

## 왜 나쁜가요?

`Path()` 생성자의 기본값은 현재 디렉터리이므로, 이를 (`"."`으로) 명시적으로 전달할 필요가 없습니다.

## 예제

```python
from pathlib import Path

_ = Path(".")
```

다음과 같이 고칩니다.

```python
from pathlib import Path

_ = Path()
```

## 수정 안전성

괄호 안에 주석이 있으면 수정을 적용할 때 주석이 삭제되므로 이 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `Path`](https://docs.python.org/3/library/pathlib.html#pathlib.Path)
