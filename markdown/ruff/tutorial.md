<!-- 원문: https://docs.astral.sh/ruff/tutorial/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 튜토리얼

이 튜토리얼에서는 Ruff의 린터와 포매터를 프로젝트에 통합하는 과정을 안내합니다. 더 자세한 개요는
[_Ruff 구성하기_](configuration.md)를 참고하세요.

## 시작하기

먼저 [uv](https://docs.astral.sh/uv/)를 사용하여 프로젝트를 초기화합니다.

```console
$ uv init --lib numbers
```

이 명령은 다음 구조의 Python 프로젝트를 만듭니다.

```text
numbers
  ├── README.md
  ├── pyproject.toml
  └── src
      └── numbers
          ├── __init__.py
          └── py.typed
```

프로젝트 디렉터리로 이동합니다.

```console
$ cd numbers
```

그런 다음 `src/numbers/__init__.py`에 자동 생성된 내용을 지우고 다음 코드로
`src/numbers/calculate.py`를 만듭니다.

```python
from typing import Iterable

import os


def sum_even_numbers(numbers: Iterable[int]) -> int:
    """Given an iterable of integers, return the sum of all even numbers in the iterable."""
    return sum(
        num for num in numbers
        if num % 2 == 0
    )
```

다음으로 프로젝트에 Ruff를 추가합니다.

```console
$ uv add --dev ruff
```

이제 `uv run ruff check`로 프로젝트에 Ruff 린터를 실행할 수 있습니다.

```console
$ uv run ruff check
src/numbers/calculate.py:3:8: F401 [*] `os` imported but unused
Found 1 error.
[*] 1 fixable with `--fix`.
```

!!! note

    `uv run` 대신 프로젝트의 가상 환경을 활성화하고(Linux와 macOS에서는 `source .venv/bin/activate`,
    Windows에서는 `.venv\Scripts\activate`) `ruff check`를 직접 실행하여 Ruff를 실행할 수도 있습니다.

Ruff가 사용되지 않는 임포트를 발견했습니다. 이는 Python 코드에서 흔한 오류입니다. Ruff는 이를
"수정 가능한" 오류로 간주하므로 `ruff check --fix`를 실행하여 문제를 자동으로 해결할 수 있습니다.

```console
$ uv run ruff check --fix
Found 1 error (1 fixed, 0 remaining).
```

`git diff`를 실행하면 다음이 표시됩니다.

```diff
--- a/src/numbers/calculate.py
+++ b/src/numbers/calculate.py
@@ -1,7 +1,5 @@
 from typing import Iterable

-import os
-

def sum_even_numbers(numbers: Iterable[int]) -> int:
    """Given an iterable of integers, return the sum of all even numbers in the iterable."""
    return sum(
        num for num in numbers
        if num % 2 == 0
    )
```

Ruff는 기본적으로 현재 디렉터리에서 실행되지만, 검사할 특정 경로를 전달할 수도 있습니다.

```console
$ uv run ruff check src/numbers/calculate.py
```

이제 프로젝트가 `ruff check`를 통과하므로 `ruff format`으로 Ruff 포매터를 실행할 수 있습니다.

```console
$ uv run ruff format
1 file reformatted
```

`git diff`를 실행하면 기본값인 88자 줄 길이 제한에 맞도록 `sum` 호출의 형식이 다시 지정된 것을 볼 수
있습니다.

```diff
--- a/src/numbers/calculate.py
+++ b/src/numbers/calculate.py
@@ -3,7 +3,4 @@ from typing import Iterable

 def sum_even_numbers(numbers: Iterable[int]) -> int:
     """Given an iterable of integers, return the sum of all even numbers in the iterable."""
-    return sum(
-        num for num in numbers
-        if num % 2 == 0
-    )
+    return sum(num for num in numbers if num % 2 == 0)
```

지금까지는 Ruff의 기본 구성을 사용했습니다. 이제 Ruff의 동작을 사용자 정의하는 방법을 살펴보겠습니다.

## 구성

각 Python 파일에 적절한 설정을 결정하기 위해 Ruff는 파일의 디렉터리나 상위 디렉터리에서 처음 나오는
`pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일을 찾습니다.

Ruff를 구성하기 위해 프로젝트 루트 디렉터리의 구성 파일에 다음을 추가합니다.

=== "pyproject.toml"

     ```toml
     [tool.ruff]
     # Set the maximum line length to 79.
     line-length = 79

     [tool.ruff.lint]
     # Add the `line-too-long` rule to the enforced rule set. By default, Ruff omits rules that
     # overlap with the use of a formatter, like Black, but we can override this behavior by
     # explicitly adding the rule.
     extend-select = ["E501"]
     ```

=== "ruff.toml"

     ```toml
     # Set the maximum line length to 79.
     line-length = 79

     [lint]
     # Add the `line-too-long` rule to the enforced rule set. By default, Ruff omits rules that
     # overlap with the use of a formatter, like Black, but we can override this behavior by
     # explicitly adding the rule.
     extend-select = ["E501"]
     ```

Ruff를 다시 실행하면 이제 79자 제한으로 최대 줄 너비를 적용하는 것을 볼 수 있습니다.

```console
$ uv run ruff check
src/numbers/calculate.py:5:80: E501 Line too long (90 > 79)
Found 1 error.
```

지원되는 설정의 전체 목록은 [_설정_](https://docs.astral.sh/ruff/settings/)을 참고하세요. 이 프로젝트에서는 특히 지원하는 최소
Python 버전을 명시하고자 합니다.

=== "pyproject.toml"

     ```toml
     [project]
     # Support Python 3.10+.
     requires-python = ">=3.10"

     [tool.ruff]
     # Set the maximum line length to 79.
     line-length = 79

     [tool.ruff.lint]
     # Add the `line-too-long` rule to the enforced rule set.
     extend-select = ["E501"]
     ```

=== "ruff.toml"

     ```toml
     # Support Python 3.10+.
     target-version = "py310"
     # Set the maximum line length to 79.
     line-length = 79

     [lint]
     # Add the `line-too-long` rule to the enforced rule set.
     extend-select = ["E501"]
     ```

### 규칙 선택

Ruff는 50개가 넘는 내장 플러그인에 걸쳐 [900개가 넘는 린트 규칙](https://docs.astral.sh/ruff/rules/)을 지원하지만, 어떤 규칙 집합이
적절한지는 프로젝트의 필요에 따라 다릅니다. 어떤 규칙은 너무 엄격할 수 있고, 어떤 규칙은 프레임워크 전용인 식입니다.

기본적으로 Ruff는 `F`, `E`, `B`, `UP`, `RUF` 범주의 규칙과 그 밖의 많은 규칙을 활성화하며, `ruff format`이나
[Black](https://github.com/psf/black) 같은 포매터의 사용과 겹치는 스타일 규칙은 제외합니다.

린터를 처음 도입한다면 **기본 규칙 집합이 좋은 출발점입니다**. 구성 없이도 (사용되지 않는 임포트 같은) 다양한
일반적인 오류를 잡아냅니다. 전체 목록은 [_기본 규칙_](https://docs.astral.sh/ruff/default-rules/)을 참고하세요.

다른 린터에서 Ruff로 마이그레이션한다면 이전 구성에서 적용하던 것과 동등한 규칙을 활성화할 수 있습니다. 예를 들어
pyupgrade 규칙을 적용하려면 구성 파일을 다음과 같이 설정할 수 있습니다.

=== "pyproject.toml"

     ```toml
     [project]
     requires-python = ">=3.10"

     [tool.ruff.lint]
     extend-select = [
       "UP",  # pyupgrade
     ]
     ```

=== "ruff.toml"

     ```toml
     target-version = "py310"

     [lint]
     extend-select = [
       "UP",  # pyupgrade
     ]
     ```

Ruff를 다시 실행하면 이제 pyupgrade 규칙을 적용하는 것을 볼 수 있습니다. 특히 Ruff는
`collections.abc.Iterable` 대신 사용 중단된 `typing.Iterable`을 사용한 것을 지적합니다.

```console
$ uv run ruff check
src/numbers/calculate.py:1:1: UP035 [*] Import from `collections.abc` instead: `Iterable`
Found 1 error.
[*] 1 fixable with `--fix`.
```

시간이 지나면서 추가 규칙을 적용하기로 할 수 있습니다. 예를 들어 모든 함수에 독스트링이 있도록 강제하고 싶을 수
있습니다.

=== "pyproject.toml"

     ```toml
     [project]
     requires-python = ">=3.10"

     [tool.ruff.lint]
     extend-select = [
       "UP",  # pyupgrade
       "D",   # pydocstyle
     ]

     [tool.ruff.lint.pydocstyle]
     convention = "google"
     ```

=== "ruff.toml"

     ```toml
     target-version = "py310"

     [lint]
     extend-select = [
       "UP",  # pyupgrade
       "D",   # pydocstyle
     ]

     [lint.pydocstyle]
     convention = "google"
     ```

Ruff를 다시 실행하면 이제 pydocstyle 규칙을 적용하는 것을 볼 수 있습니다.

```console
$ uv run ruff check
src/numbers/__init__.py:1:1: D104 Missing docstring in public package
src/numbers/calculate.py:1:1: UP035 [*] Import from `collections.abc` instead: `Iterable`
  |
1 | from typing import Iterable
  | ^^^^^^^^^^^^^^^^^^^^^^^^^^^ UP035
  |
  = help: Import from `collections.abc`

src/numbers/calculate.py:1:1: D100 Missing docstring in public module
Found 3 errors.
[*] 1 fixable with `--fix`.
```

### 오류 무시하기

해당 줄에 `# noqa` 주석을 추가하면 어떤 린트 규칙이든 무시할 수 있습니다. 예를 들어 `Iterable` 임포트에 대해
`UP035` 규칙을 무시해 봅시다.

```python
from typing import Iterable  # noqa: UP035


def sum_even_numbers(numbers: Iterable[int]) -> int:
    """Given an iterable of integers, return the sum of all even numbers in the iterable."""
    return sum(num for num in numbers if num % 2 == 0)
```

`ruff check`를 다시 실행하면 더 이상 `Iterable` 임포트를 지적하지 않는 것을 볼 수 있습니다.

```console
$ uv run ruff check
src/numbers/__init__.py:1:1: D104 Missing docstring in public package
src/numbers/calculate.py:1:1: D100 Missing docstring in public module
Found 2 errors.
```

파일 전체에서 규칙을 무시하려면 다음과 같이 파일의 아무 곳에나, 가급적이면 맨 위쪽에
`# ruff: noqa: {code}` 줄을 추가하면 됩니다.

```python
# ruff: noqa: UP035
from typing import Iterable


def sum_even_numbers(numbers: Iterable[int]) -> int:
    """Given an iterable of integers, return the sum of all even numbers in the iterable."""
    return sum(num for num in numbers if num % 2 == 0)
```

오류를 무시하는 방법에 대한 더 자세한 안내는 [_오류 억제_](linter.md#error-suppression)를 참고하세요.

### 규칙 추가하기

기존 코드베이스에 새 규칙을 활성화할 때 그 규칙의 _기존_ 위반은 모두 무시하고, 대신 앞으로 규칙을 적용하는 데 집중하고
싶을 수 있습니다.

Ruff는 `--add-noqa` 플래그로 이 워크플로를 지원합니다. 이 플래그는 기존 위반에 따라 각 줄에 `# noqa` 지시문을
추가합니다. `--add-noqa`를 `--select` 명령줄 플래그와 결합하여 기존의 모든 `UP035` 위반에 `# noqa` 지시문을
추가할 수 있습니다.

```console
$ uv run ruff check --select UP035 --add-noqa .
Added 1 noqa directive.
```

`git diff`를 실행하면 다음이 표시됩니다.

```diff
diff --git a/numbers/src/numbers/calculate.py b/numbers/src/numbers/calculate.py
index 71fca60c8d..e92d839f1b 100644
--- a/numbers/src/numbers/calculate.py
+++ b/numbers/src/numbers/calculate.py
@@ -1,4 +1,4 @@
-from typing import Iterable
+from typing import Iterable  # noqa: UP035
```

대신 `# ruff: ignore[...]` 주석을 추가하려면 `--add-ignore` 플래그를 사용하세요. 미리 보기 모드에서
`--add-ignore`는 규칙 코드 대신 사람이 읽을 수 있는 규칙 이름을 사용합니다.

## 통합

이 튜토리얼은 Ruff의 명령줄 인터페이스에 초점을 맞추었지만, Ruff는
[`ruff-pre-commit`](https://github.com/astral-sh/ruff-pre-commit)을 통해 [pre-commit](https://pre-commit.com)
훅으로도 사용할 수 있습니다.

```yaml
- repo: https://github.com/astral-sh/ruff-pre-commit
  # Ruff version.
  rev: v0.17.8
  hooks:
    # Run the linter.
    - id: ruff-check
    # Run the formatter.
    - id: ruff-format
```

Ruff는 원하는 편집기에 통합할 수도 있습니다. 자세한 내용은 [편집기](editors/index.md) 섹션을 참고하세요.

다른 통합은 [통합](integrations.md) 섹션을 참고하세요.
