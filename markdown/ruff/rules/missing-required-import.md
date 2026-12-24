<!-- 원문: https://docs.astral.sh/ruff/rules/missing-required-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-required-import (I002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.218">v0.0.218</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-required-import%27%20OR%20I002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fisort%2Frules%2Fadd_required_imports.rs#L42" target="_blank">소스 보기</a>
</small>

**[isort](../rules.md#isort-i)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

사용자가 지정한 필수 임포트를 파일의 맨 위에 추가합니다.

## 왜 나쁜가요?

일부 프로젝트에서는 특정 임포트가 모든 파일에 있어야 합니다. 예를 들어 어떤 프로젝트는 `from __future__ import annotations`가 활성화되어 있다고 가정하므로 모든 파일에 이 임포트가 있어야 합니다. (사용자가 지정한) "필수" 임포트를 생략하면 오류나 예상치 못한 동작이 발생할 수 있습니다.

## 예제

```python
import typing
```

다음과 같이 고칩니다.

```python
from __future__ import annotations

import typing
```

## 옵션

- [`lint.isort.required-imports`][lint.isort.required-imports]

[lint.isort.required-imports]: ../settings.md#lint_isort_required-imports
