<!-- 원문: https://docs.astral.sh/ruff/rules/module-import-not-at-top-of-file/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# module-import-not-at-top-of-file (E402)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27module-import-not-at-top-of-file%27%20OR%20E402)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fmodule_import_not_at_top_of_file.rs#L51" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

파일의 맨 위에 있지 않은 임포트를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 "임포트는 항상 파일의 맨 위, 즉 모듈 주석과 docstring 바로 뒤, 모듈 전역 변수와 상수 앞에 둡니다."

이 규칙은 임포트 사이의 `sys.path` 수정(`sys.path.insert`, `sys.path.append` 등을 허용)과 `os.environ` 수정을 예외로 합니다.

## 예제

```python
"One string"
"Two string"
a = 1
import os
from sys import x
```

다음과 같이 고칩니다.

```python
import os
from sys import x

"One string"
"Two string"
a = 1
```

## 노트북 동작

Jupyter 노트북의 경우 이 규칙은 *셀*의 맨 위에 있지 않은 임포트를 검사합니다.

## 수정 안전성

파일의 맨 위로 이동된 임포트는 기존 임포트 위에, 파일에 있던 것과 반대 순서로 배치되므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 임포트의 순서를 바꾸면 임포트된 코드의 실행 순서가 바뀔 수 있으므로 안전하지 않습니다.

[pep 8]: https://peps.python.org/pep-0008/#imports
