<!-- 원문: https://docs.astral.sh/ruff/rules/unsorted-imports/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unsorted-imports (I001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.110">v0.0.110</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unsorted-imports%27%20OR%20I001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fisort%2Frules%2Forganize_imports.rs#L78" target="_blank">소스 보기</a>
</small>

**[isort](../rules.md#isort-i)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

제공된 `isort` 설정에 따라 임포트의 중복을 제거하고, 임포트를 그룹화하고 정렬합니다.

기본적으로 임포트는 다음 순서의 섹션으로 분류됩니다.

1. `future` (`__future__`)
1. `standard-library` (예: `sys`, `os`, `json`)
1. `third-party` (예: `numpy`, `pandas`)
1. `first-party` (현재 프로젝트 또는 패키지 안의 모듈)
1. `local-folder` (`.`으로 시작하는 상대 임포트, 예: `from . import utils`)

기본 설정에서 각 섹션은 빈 줄로 구분됩니다. 섹션 안에서 Ruff는 일반적으로 `import` 문을 `from` 임포트보다 앞에 두고 각 그룹을 모듈 이름순으로 정렬합니다.

Ruff는 기본적으로 최상위 임포트 블록과 함수 또는 클래스 정의 사이에 빈 줄 두 줄을 두고, 다른 최상위 문 앞에는 빈 줄 한 줄을 둡니다. 스텁 파일(`.pyi`)에서는 두 경우 모두 기본값이 빈 줄 한 줄입니다.

Ruff가 [어떤 임포트를 자체 임포트로 판단하는지][1], 그리고 더 넓게 Ruff를 [isort와 비교하면 어떤지][2]에 대한 자세한 내용은 FAQ를 참고하세요.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 임포트에 공통된 관례를 사용하여 코드를 더 읽기 쉽고 관용적으로 만드세요.

## 예제

```python
import pandas
import numpy as np
import sys


def main(): ...
```

다음과 같이 고칩니다.

```python
import sys

import numpy as np
import pandas


def main(): ...
```

## 옵션

사용할 수 있는 모든 구성 옵션은 [`isort` 설정](https://docs.astral.sh/ruff/settings/#lintisort)을 참고하세요.

## 참고 자료

- [PEP 8: Imports](https://peps.python.org/pep-0008/#imports)
- [isort 문서](https://isort.readthedocs.io/en/latest/)

[1]: https://docs.astral.sh/ruff/faq/#how-does-ruff-determine-which-of-my-imports-are-first-party-third-party-etc
[2]: https://docs.astral.sh/ruff/faq/#how-does-ruffs-import-sorting-compare-to-isort
