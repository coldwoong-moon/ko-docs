<!-- 원문: https://docs.astral.sh/ruff/configuration/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# Ruff 구성하기

Ruff는 `pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일로 구성할 수 있습니다.

Ruff를 린터로 사용하든 포매터로 사용하든 둘 다로 사용하든, 기본적인 구성 전략과 의미는 같습니다.

사용 가능한 구성 옵션의 전체 목록은 [_설정_](https://docs.astral.sh/ruff/settings/)을 참고하세요.

활성화된 규칙의 전체 목록은 [_기본 규칙_](https://docs.astral.sh/ruff/default-rules/)을 참고하세요.

지정하지 않으면 Ruff의 기본 구성은 다음과 같습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Exclude a variety of commonly ignored directories.
    exclude = [
        ".bzr",
        ".direnv",
        ".eggs",
        ".git",
        ".git-rewrite",
        ".hg",
        ".ipynb_checkpoints",
        ".mypy_cache",
        ".nox",
        ".pants.d",
        ".pyenv",
        ".pytest_cache",
        ".pytype",
        ".ruff_cache",
        ".svn",
        ".tox",
        ".venv",
        ".vscode",
        "__pypackages__",
        "_build",
        "buck-out",
        "build",
        "dist",
        "node_modules",
        "site-packages",
        "venv",
    ]

    # Same as Black.
    line-length = 88
    indent-width = 4

    # Assume Python 3.11
    target-version = "py311"

    [tool.ruff.lint]
    # select = [...]  # See the Default Rules page for the full listing.
    ignore = []

    # Allow fix for all enabled rules (when `--fix`) is provided.
    fixable = ["ALL"]
    unfixable = []

    # Allow unused variables when underscore-prefixed.
    dummy-variable-rgx = "^(_+|(_+[\\p{XID_Continue}]*[\\p{XID_Continue}--_]+?))$"

    [tool.ruff.format]
    # Like Black, use double quotes for strings.
    quote-style = "double"

    # Like Black, indent with spaces, rather than tabs.
    indent-style = "space"

    # Like Black, respect magic trailing commas.
    skip-magic-trailing-comma = false

    # Like Black, automatically detect the appropriate line ending.
    line-ending = "auto"

    # Enable auto-formatting of code examples in docstrings. Markdown,
    # reStructuredText code/literal blocks and doctests are all supported.
    #
    # This is currently disabled by default, but it is planned for this
    # to be opt-out in the future.
    docstring-code-format = false

    # Set the line length limit used when formatting code snippets in
    # docstrings.
    #
    # This only has an effect when the `docstring-code-format` setting is
    # enabled.
    docstring-code-line-length = "dynamic"
    ```

=== "ruff.toml"

    ```toml
    # Exclude a variety of commonly ignored directories.
    exclude = [
        ".bzr",
        ".direnv",
        ".eggs",
        ".git",
        ".git-rewrite",
        ".hg",
        ".ipynb_checkpoints",
        ".mypy_cache",
        ".nox",
        ".pants.d",
        ".pyenv",
        ".pytest_cache",
        ".pytype",
        ".ruff_cache",
        ".svn",
        ".tox",
        ".venv",
        ".vscode",
        "__pypackages__",
        "_build",
        "buck-out",
        "build",
        "dist",
        "node_modules",
        "site-packages",
        "venv",
    ]

    # Same as Black.
    line-length = 88
    indent-width = 4

    # Assume Python 3.11
    target-version = "py311"

    [lint]
    # select = [...]  # See the Default Rules page for the full listing.
    ignore = []

    # Allow fix for all enabled rules (when `--fix`) is provided.
    fixable = ["ALL"]
    unfixable = []

    # Allow unused variables when underscore-prefixed.
    dummy-variable-rgx = "^(_+|(_+[\\p{XID_Continue}]*[\\p{XID_Continue}--_]+?))$"

    [format]
    # Like Black, use double quotes for strings.
    quote-style = "double"

    # Like Black, indent with spaces, rather than tabs.
    indent-style = "space"

    # Like Black, respect magic trailing commas.
    skip-magic-trailing-comma = false

    # Like Black, automatically detect the appropriate line ending.
    line-ending = "auto"

    # Enable auto-formatting of code examples in docstrings. Markdown,
    # reStructuredText code/literal blocks and doctests are all supported.
    #
    # This is currently disabled by default, but it is planned for this
    # to be opt-out in the future.
    docstring-code-format = false

    # Set the line length limit used when formatting code snippets in
    # docstrings.
    #
    # This only has an effect when the `docstring-code-format` setting is
    # enabled.
    docstring-code-line-length = "dynamic"
    ```

예를 들어 다음은 Ruff를 이렇게 구성합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # 1. Enable all flake8-bugbear (`B`) rules, in addition to the defaults.
    extend-select = ["B"]

    # 2. Avoid enforcing line-length violations (`E501`)
    ignore = ["E501"]

    # 3. Avoid trying to fix flake8-bugbear (`B`) violations.
    unfixable = ["B"]

    # 4. Ignore `E402` (import violations) in all `__init__.py` files, and in selected subdirectories.
    [tool.ruff.lint.per-file-ignores]
    "__init__.py" = ["E402"]
    "**/{tests,docs,tools}/*" = ["E402"]

    [tool.ruff.format]
    # 5. Use single quotes in `ruff format`.
    quote-style = "single"
    ```

=== "ruff.toml"

    ```toml
    [lint]
    # 1. Enable all flake8-bugbear (`B`) rules, in addition to the defaults.
    extend-select = ["B"]

    # 2. Avoid enforcing line-length violations (`E501`)
    ignore = ["E501"]

    # 3. Avoid trying to fix flake8-bugbear (`B`) violations.
    unfixable = ["B"]

    # 4. Ignore `E402` (import violations) in all `__init__.py` files, and in selected subdirectories.
    [lint.per-file-ignores]
    "__init__.py" = ["E402"]
    "**/{tests,docs,tools}/*" = ["E402"]

    [format]
    # 5. Use single quotes in `ruff format`.
    quote-style = "single"
    ```

린터 플러그인 구성은 하위 섹션으로 표현합니다. 예:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Add "Q" to the list of enabled codes.
    extend-select = ["Q"]

    [tool.ruff.lint.flake8-quotes]
    docstring-quotes = "double"
    ```

=== "ruff.toml"

    ```toml
    [lint]
    # Add "Q" to the list of enabled codes.
    extend-select = ["Q"]

    [lint.flake8-quotes]
    docstring-quotes = "double"
    ```

Ruff는 `pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일을 따릅니다. 세 파일 모두 동등한 스키마를 구현합니다(다만
`ruff.toml`과 `.ruff.toml` 버전에서는 `[tool.ruff]` 헤더와 `tool.ruff` 섹션 접두사를 생략합니다).

사용 가능한 구성 옵션의 전체 목록은 [_설정_](https://docs.astral.sh/ruff/settings/)을 참고하세요.

## 구성 파일 검색

[ESLint](https://eslint.org/docs/latest/use/configure/configuration-files#cascading-configuration-objects)와 비슷하게
Ruff는 계층적 구성을 지원합니다. Ruff는 각 파일에 대해 디렉터리 계층에서 "가장 가까운" 구성 파일을 사용합니다. 그 구성 파일의
경로(예: `exclude` glob과 `src` 경로)는 구성 파일이 있는 디렉터리를 기준으로 해석됩니다.

이 규칙에는 몇 가지 예외가 있습니다.

1. 주어진 경로에 대해 "가장 가까운" `pyproject.toml` 파일을 찾을 때, Ruff는 `[tool.ruff]` 섹션이 없는 `pyproject.toml`
    파일을 무시합니다.
1. 구성 파일을 `--config`로 직접 전달하면 분석되는 _모든_ 파일에 그 설정이 사용되며, 그 구성 파일의 상대 경로(`exclude`
    glob이나 `src` 경로 등)는 _현재_ 작업 디렉터리를 기준으로 해석됩니다.
1. 파일 시스템 계층에서 구성 파일을 찾지 못하면 Ruff는 기본 구성을 사용합니다. 사용자별 구성 파일이
    `${config_dir}/ruff/.ruff.toml`, `${config_dir}/ruff/ruff.toml`, `${config_dir}/ruff/pyproject.toml`에 있으면(이
    순서대로 확인) 기본 구성 대신 그중 첫 번째 파일을 사용합니다. `${config_dir}`은
    [`etcetera`의 기본 전략](https://docs.rs/etcetera/latest/etcetera/#native-strategy)으로 결정되며, 모든 상대 경로는 역시
    _현재 작업 디렉터리_ 를 기준으로 해석됩니다.
1. 명령줄에서 제공한 구성 파일 지원 설정(예: `--select`)은 해석된 _모든_ 구성 파일의 설정을 재정의합니다.

[ESLint](https://eslint.org/docs/latest/use/configure/configuration-files#cascading-configuration-objects)와 달리 Ruff는
여러 구성 파일의 설정을 병합하지 않습니다. 대신 "가장 가까운" 구성 파일을 사용하고 상위 구성 파일은 모두 무시합니다. 이런 암시적
계단식 적용 대신 Ruff는 다음과 같이 다른 구성 파일의 설정을 상속할 수 있는 [`extend`](https://docs.astral.sh/ruff/settings/#extend) 필드를 지원합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Extend the `pyproject.toml` file in the parent directory...
    extend = "../pyproject.toml"

    # ...but use a different line length.
    line-length = 100
    ```

=== "ruff.toml"

    ```toml
    # Extend the `ruff.toml` file in the parent directory...
    extend = "../ruff.toml"

    # ...but use a different line length.
    line-length = 100
    ```

위의 모든 규칙은 `pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일에 똑같이 적용됩니다. Ruff가 같은 디렉터리에서 여러 구성 파일을
감지하면 `.ruff.toml` 파일이 `ruff.toml` 파일보다 우선하고, `ruff.toml` 파일이 `pyproject.toml` 파일보다 우선합니다.

### Python 버전 추론
발견된 구성에 [`target-version`](https://docs.astral.sh/ruff/settings/#target-version)이 지정되어 있지 않으면, Ruff는 가까운 `pyproject.toml`의 `requires-python` 필드와 호환되는 최소 버전을 대신 사용하려고 시도합니다.
이 동작의 규칙은 다음과 같습니다.

1. 구성 파일을 직접 전달하면 Ruff는 누락된 `target-version`을 추론하려고 하지 않습니다.
1. 파일 시스템 계층에서 구성 파일을 찾으면, Ruff는 찾은 구성과 같은 디렉터리에 있는 `pyproject.toml` 파일의 `requires-python` 필드에서 누락된 `target-version`을 추론합니다.
1. `${config_dir}/ruff/pyproject.toml`의 사용자 수준 구성을 사용하는 경우, 현재 작업 디렉터리의 상위 디렉터리에서 처음 발견된 `pyproject.toml` 파일의 `requires-python` 필드가 사용자 수준 구성의 `target-version`보다 우선합니다.
1. 구성 파일을 찾지 못하면, Ruff는 현재 작업 디렉터리의 상위 디렉터리에서 처음 발견된 `pyproject.toml` 파일의 `requires-python` 필드에서 `target-version`을 추론합니다.

마지막 두 경우에는 Ruff를 호출하는 작업 디렉터리에 따라 동작이 다를 수 있습니다.

## 인라인 스크립트 메타데이터

Python 스크립트는 [인라인 스크립트 메타데이터](https://packaging.python.org/en/latest/specifications/inline-script-metadata/)(PEP
723)를 사용하여 Python 버전 요구 사항과 의존성을 선언할 수 있습니다. Ruff는 스크립트의 Python 버전 요구 사항과 인라인
`[tool.ruff]` 설정을 읽습니다.

!!! note "미리 보기"

    스크립트 설정 지원은 [미리 보기](preview.md) 상태입니다. 한 번의 실행에서 활성화하려면 `--preview`를 전달하세요. 프로젝트에서
    활성화하려면 `pyproject.toml`의 `[tool.ruff]` 아래나 `ruff.toml`의 최상위에 `preview = true`를 설정하세요. `lint.preview`와
    `format.preview` 설정만으로는 스크립트 지원이 활성화되지 않습니다.

프로젝트는 Python 3.11을 대상으로 하지만 스크립트 중 하나가 Python 3.12에서 도입된 `type` 문을 사용한다고 합시다. 스크립트의
인라인 메타데이터에 `requires-python`을 설정하여 최소 Python 버전을 선언하세요.

```python title="scripts/example.py"
# /// script
# requires-python = ">=3.12"
# ///

from typing import Literal

type Color = Literal["red", "green", "blue"]
```

Ruff는 `requires-python = ">=3.12"`가 허용하는 최소 버전인 Python 3.12에 맞추어 이 스크립트를 린트하고 형식을 지정합니다.

```shell
ruff check --preview scripts/example.py
ruff format --preview scripts/example.py
```

### 스크립트 구성하기

스크립트는 기본적으로 [프로젝트의 Ruff 설정](#config-file-discovery)을 사용합니다. 예를 들어 프로젝트에서 `line-length = 100`을
설정하면 Ruff는 `scripts/example.py`에 그 줄 길이를 사용합니다.

스크립트의 `requires-python`에서 [Ruff가 추론한 Python 버전](#inferring-the-python-version)은 프로젝트의
`target-version`과 `per-file-target-version`보다 우선합니다.

`scripts/example.py`를 고유한 Ruff 설정과 함께 공유하려면 인라인 메타데이터에 [`[tool.ruff]`](https://docs.astral.sh/ruff/settings/) 테이블을
추가하세요. 이 테이블은 `pyproject.toml`에서와 같은 구문을 사용합니다.

```python title="scripts/example.py"
# /// script
# requires-python = ">=3.12"
#
# [tool.ruff.format]
# quote-style = "single"
# ///

from typing import Literal

type Color = Literal['red', 'green', 'blue']
```

테이블이 비어 있더라도 인라인 테이블은 해당 스크립트에 대해 프로젝트의 린트 및 형식 설정을 대체합니다. 이 예시에서 Ruff는 문자열
리터럴에 작은따옴표를 사용하고 기본 줄 길이인 88을 사용합니다.

## Python 파일 검색

명령줄에서 경로를 전달하면 Ruff는 각 디렉터리의 구성 파일에 있는 [`exclude`](https://docs.astral.sh/ruff/settings/#exclude)와
[`extend-exclude`](https://docs.astral.sh/ruff/settings/#extend-exclude) 설정을 고려하여 그 경로의 모든 Python 파일을 자동으로 찾습니다.

`exclude` 설정의 범위를 도구별 구성 테이블로 한정하여 파일을 린팅이나 형식 지정에서 선택적으로 제외할 수도 있습니다. 예를 들어
다음은 `ruff`가 `.pyi` 파일의 형식을 지정하지 않게 하지만 린팅에는 계속 포함합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    exclude = ["*.pyi"]
    ```

=== "ruff.toml"

    ```toml
    [format]
    exclude = ["*.pyi"]
    ```

기본적으로 Ruff는 `.ignore`, `.gitignore`, `.git/info/exclude`, 전역 `gitignore` 파일로 제외된 파일도 건너뜁니다(참고:
[`respect-gitignore`](https://docs.astral.sh/ruff/settings/#respect-gitignore)).

`ruff`에 직접 전달된 파일은 [`force-exclude`](https://docs.astral.sh/ruff/settings/#force-exclude)도 (CLI나 설정 파일로) 활성화하지 않는 한 위 기준과
관계없이 항상 분석됩니다. 예를 들어 `force-exclude`를 활성화하지 않으면 `ruff check /path/to/excluded/file.py`는 항상
`file.py`를 린트합니다.

### 기본 포함 대상

기본적으로 Ruff는 `*.py`, `*.pyi`, `*.ipynb`, `*.md`, `pyproject.toml`, `ruff.toml`, `.ruff.toml`과 일치하는 파일을
찾습니다. [미리 보기](preview.md) 모드에서는 기본적으로 `*.pyw`도 찾습니다.

다른 파일 확장자를 가진 파일을 린트하거나 형식을 지정하려면 [`extend-include`](https://docs.astral.sh/ruff/settings/#extend-include) 설정을 사용하세요.
[`include`](https://docs.astral.sh/ruff/settings/#include) 설정을 사용하여 기본 선택을 변경할 수도 있습니다.


=== "pyproject.toml"

    ```toml
    [tool.ruff]
    include = ["pyproject.toml", "src/**/*.py", "scripts/**/*.py"]
    ```

=== "ruff.toml"

    ```toml
    include = ["pyproject.toml", "src/**/*.py", "scripts/**/*.py"]
    ```

!!! warning
    `include`에 제공하는 경로는 _반드시_ 파일과 일치해야 합니다. 예를 들어 `include = ["src"]`는 디렉터리와 일치하므로 실패합니다.

## Jupyter Notebook 검색

Ruff는 [Jupyter Notebook](https://jupyter.org/)의 린팅과 형식 지정을 기본으로 지원하며, 버전 `0.6.0` 이상에서는 기본적으로
린트하고 형식을 지정합니다.

Jupyter Notebook 파일을 린트만 하거나 형식 지정만 하려면 섹션별 `exclude` 옵션을 사용하면 됩니다. 예를 들어 다음은 Jupyter
Notebook 파일을 린트만 하고 형식은 지정하지 않습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    exclude = ["*.ipynb"]
    ```

=== "ruff.toml"

    ```toml
    [format]
    exclude = ["*.ipynb"]
    ```

반대로 다음은 Jupyter Notebook 파일의 형식만 지정하고 린트하지 않습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    exclude = ["*.ipynb"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    exclude = ["*.ipynb"]
    ```

[`extend-exclude`](https://docs.astral.sh/ruff/settings/#extend-exclude) 설정을 업데이트하여 Jupyter Notebook 지원을 완전히 비활성화할 수 있습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    extend-exclude = ["*.ipynb"]
    ```

=== "ruff.toml"

    ```toml
    extend-exclude = ["*.ipynb"]
    ```

Jupyter Notebook 파일에 대해서만 특정 규칙을 무시하려면 [`per-file-ignores`](https://docs.astral.sh/ruff/settings/#per-file-ignores) 설정을 사용하면
됩니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.per-file-ignores]
    "*.ipynb" = ["T20"]
    ```

=== "ruff.toml"

    ```toml
    [lint.per-file-ignores]
    "*.ipynb" = ["T20"]
    ```

일부 규칙은 Jupyter Notebook 파일에 적용될 때 다르게 동작합니다. 예를 들어 `.py` 파일에 적용될 때
[`module-import-not-at-top-of-file` (`E402`)](https://docs.astral.sh/ruff/rules/module-import-not-at-top-of-file/) 규칙은 파일의 맨 위에 있지 않은
임포트를 감지합니다. 노트북에서는 이 검사를 각 **셀**에 적용합니다. 특정 규칙이 Jupyter Notebook 파일에 적용될 때 다르게
동작한다면, 그 규칙의 문서에 항상 명시되어 있습니다.

## 명령줄 인터페이스

일부 구성 옵션은 명령줄의 전용 플래그로 제공하거나 재정의할 수 있습니다. 여기에는 규칙 활성화 및 비활성화, 파일 검색, 로깅 수준 등과
관련된 옵션이 포함됩니다.

```console
$ ruff check path/to/code/ --select F401 --select F403 --quiet
```

다른 모든 구성 옵션은 아래에서 자세히 설명하는 `--config` 플래그를 사용하여 명령줄로 설정할 수 있습니다.

### `--config` CLI 플래그

`--config` 플래그에는 두 가지 용도가 있습니다. 가장 흔하게는 Ruff가 사용할 구성 파일을 가리키는 데 사용합니다. 예:

```console
$ ruff check path/to/directory --config path/to/ruff.toml
```

하지만 `--config` 플래그는 TOML `<KEY> = <VALUE>` 쌍을 사용하여 구성 설정을 임의로 재정의하는 데에도 사용할 수 있습니다. 이는
전용 명령줄 플래그가 없는 구성 설정을 재정의하려는 상황에서 주로 유용합니다.

아래 예시에서 `dummy-variable-rgx` 구성 설정에는 전용 CLI 플래그가 없으므로, `--config` 플래그가 명령줄에서 이 설정을 재정의하는
유일한 방법입니다. `per-file-ignores` 설정은 전용 플래그인 `--per-file-ignores`로도 재정의할 수 있지만, `--config`를 사용하여
재정의해도 괜찮습니다.

```console
$ ruff check path/to/file --config path/to/ruff.toml --config "lint.dummy-variable-rgx = '__.*'" --config "lint.per-file-ignores = {'some_file.py' = ['F841']}"
```

`--config`에 전달된 구성 옵션은 `ruff.toml` 파일의 구성 옵션과 같은 방식으로 파싱됩니다. 따라서 Ruff 린터 전용 옵션에는 `lint.`
접두사를 붙여야 하고(단순히 `--config "dummy-variable-rgx = '__.*'"`가 아니라
`--config "lint.dummy-variable-rgx = '__.*'"`), Ruff 포매터 전용 옵션에는 `format.` 접두사를 붙여야 합니다.

특정 구성 옵션을 전용 플래그와 `--config` 플래그로 동시에 재정의하면 전용 플래그가 우선합니다. 이 예시에서 허용되는 최대 줄
길이는 100이 아니라 90으로 설정됩니다.

```console
$ ruff format path/to/file --line-length=90 --config "line-length=100"
```

`--config "line-length=90"`을 지정하면 하위 디렉터리에서 발견된 구성 파일을 포함하여 Ruff가 감지한 *모든* 구성 파일의
`line-length` 설정이 재정의됩니다. 이 점에서 `--config "line-length=90"`을 지정하는 것은 `--line-length=90`을 지정하는 것과
효과가 같습니다. 후자도 마찬가지로 특정 구성 파일의 위치와 관계없이 Ruff가 감지한 모든 구성 파일의 `line-length` 설정을
재정의합니다.

### 인자 파일 지원

Ruff는 파일에서 명령줄 인자를 읽는 것을 지원합니다. 이는 셸의 명령줄 길이 제한을 초과할 수 있는 많은 수의 파일 경로를 전달할 때 특히 유용합니다. 인자 파일을 사용하려면 파일 경로 앞에 `@` 기호를 붙이세요.

```console
$ ruff check @path/to/args.txt
```

파일의 각 인자는 별도의 줄에 작성해야 합니다. 예를 들어 `args.txt`에는 다음 내용이 있을 수 있습니다.

```text
--select
F401
--quiet
path/to/code1/
path/to/code2/
```

맨 앞의 `@`를 포함하는 경로가 존재하면 Ruff는 그것을 리터럴 경로로 취급합니다. 예를 들어 `@list.py`가 존재하면 `list.py`가 함께
존재하더라도 `ruff check @list.py`는 `@list.py`를 검사합니다. 그렇지 않으면 Ruff는 `list.py`에서 인자를 읽습니다. 이는 `--` 뒤의
인자와 응답 파일 안의 인자를 포함하여 파일과 디렉터리에 적용됩니다.

### 전체 명령줄 인터페이스

Ruff의 최상위 명령 전체 목록은 `ruff help`를 참고하세요.

<!-- Begin auto-generated command help. -->

```text
Ruff: An extremely fast Python linter and code formatter.

Usage: ruff [OPTIONS] <COMMAND>

Commands:
  check    Run Ruff on the given files or directories
  rule     Explain a rule (or all rules)
  config   List or describe the available configuration options
  linter   List all supported upstream linters
  clean    Clear any caches in the current directory and any subdirectories
  format   Run the Ruff formatter on the given files or directories
  server   Run the language server
  analyze  Run analysis over Python source code
  version  Display Ruff's version
  help     Print this message or the help of the given subcommand(s)

Options:
  -h, --help     Print help (see more with '--help')
  -V, --version  Print version

Log levels:
  -v, --verbose  Enable verbose logging
  -q, --quiet    Print diagnostics, but nothing else
  -s, --silent   Disable all logging (but still exit with status code "1" upon
                 detecting diagnostics)

Global options:
      --config <CONFIG_OPTION>
          Either a path to a TOML configuration file (`pyproject.toml` or
          `ruff.toml`), or a TOML `<KEY> = <VALUE>` pair (such as you might
          find in a `ruff.toml` configuration file) overriding a specific
          configuration option (e.g., `--config "line-length = 100"` or
          `--config "format.quote-style = 'single'"`). Overrides of individual
          settings using this option always take precedence over all
          configuration files, including configuration files that were also
          specified using `--config`
      --isolated
          Ignore all configuration files
      --color <WHEN>
          Control when colored output is used [possible values: auto, always,
          never]

For help with a specific command, see: `ruff help <command>`.
```

<!-- End auto-generated command help. -->

린팅 명령에 대한 자세한 내용은 `ruff help check`를 참고하세요.

<!-- Begin auto-generated check help. -->

```text
Run Ruff on the given files or directories

Usage: ruff check [OPTIONS] [FILES]...

Arguments:
  [FILES]...  List of files or directories to check, or `-` to read from stdin
              [default: .]

Options:
      --fix
          Apply fixes to resolve lint violations. Use `--no-fix` to disable or
          `--unsafe-fixes` to include unsafe fixes
      --unsafe-fixes
          Include fixes that may not retain the original intent of the code.
          Use `--no-unsafe-fixes` to disable
      --show-fixes
          Show an enumeration of all fixed lint violations. Use
          `--no-show-fixes` to disable
      --diff
          Avoid writing any fixed files back; instead, output a diff for each
          changed file to stdout, and exit 0 if there are no diffs. Implies
          `--fix-only`
  -w, --watch
          Run in watch mode by re-running whenever files change
      --fix-only
          Apply fixes to resolve lint violations, but don't report on, or exit
          non-zero for, leftover violations. Implies `--fix`. Use
          `--no-fix-only` to disable or `--unsafe-fixes` to include unsafe
          fixes
      --ignore-noqa
          Ignore any `# noqa` comments
      --output-format <OUTPUT_FORMAT>
          Output serialization format for violations. The default serialization
          format is "full" [env: RUFF_OUTPUT_FORMAT=] [possible values:
          concise, full, json, json-lines, junit, grouped, github, gitlab,
          pylint, rdjson, azure, sarif]
  -o, --output-file <OUTPUT_FILE>
          Specify file to write the linter output to (default: stdout) [env:
          RUFF_OUTPUT_FILE=]
      --target-version <TARGET_VERSION>
          The minimum Python version that should be supported [possible values:
          py37, py38, py39, py310, py311, py312, py313, py314, py315]
      --preview
          Enable preview mode; checks will include unstable rules and fixes.
          Use `--no-preview` to disable
      --extension <EXTENSION>
          List of mappings from file extension to language (one of `python`,
          `ipynb`, `pyi`). For example, to treat `.ipy` files as IPython
          notebooks, use `--extension ipy:ipynb`
      --statistics
          Show counts for every rule with at least one violation
      --add-noqa[=<REASON>]
          Enable automatic additions of `noqa` directives to failing lines.
          Optionally provide a reason to append after the codes
      --add-ignore[=<REASON>]
          Enable automatic additions of `ruff: ignore` comments to failing
          lines. Optionally provide a reason to append after the codes. In
          preview, add suppression comments with rule names instead
      --show-files
          See the files Ruff will be run against with the current settings
      --show-settings
          See the settings Ruff will use to lint a given Python file
  -h, --help
          Print help (see more with '--help')

Rule selection:
      --select <RULE_CODE>
          Comma-separated list of rule codes to enable (or ALL, to enable all
          rules)
      --ignore <RULE_CODE>
          Comma-separated list of rule codes to disable
      --extend-select <RULE_CODE>
          Like --select, but adds additional rule codes on top of those already
          specified
      --per-file-ignores <PER_FILE_IGNORES>
          List of mappings from file pattern to code to exclude
      --extend-per-file-ignores <EXTEND_PER_FILE_IGNORES>
          Like `--per-file-ignores`, but adds additional ignores on top of
          those already specified
      --fixable <RULE_CODE>
          List of rule codes to treat as eligible for fix. Only applicable when
          fix itself is enabled (e.g., via `--fix`)
      --unfixable <RULE_CODE>
          List of rule codes to treat as ineligible for fix. Only applicable
          when fix itself is enabled (e.g., via `--fix`)
      --extend-fixable <RULE_CODE>
          Like --fixable, but adds additional rule codes on top of those
          already specified

File selection:
      --exclude <FILE_PATTERN>
          List of paths, used to omit files and/or directories from analysis
      --extend-exclude <FILE_PATTERN>
          Like --exclude, but adds additional files and directories on top of
          those already excluded
      --respect-gitignore
          Respect file exclusions via `.gitignore` and other standard ignore
          files. Use `--no-respect-gitignore` to disable
      --force-exclude
          Enforce exclusions, even for paths passed to Ruff directly on the
          command-line. Use `--no-force-exclude` to disable

Miscellaneous:
  -n, --no-cache
          Disable cache reads [env: RUFF_NO_CACHE=]
      --cache-dir <CACHE_DIR>
          Path to the cache directory [env: RUFF_CACHE_DIR=]
      --stdin-filename <STDIN_FILENAME>
          The name of the file when passing it through stdin
  -e, --exit-zero
          Exit with status code "0", even upon detecting lint violations
      --exit-non-zero-on-fix
          Exit with a non-zero status code if any files were modified via fix,
          even if no lint violations remain

Log levels:
  -v, --verbose  Enable verbose logging
  -q, --quiet    Print diagnostics, but nothing else
  -s, --silent   Disable all logging (but still exit with status code "1" upon
                 detecting diagnostics)

Global options:
      --config <CONFIG_OPTION>
          Either a path to a TOML configuration file (`pyproject.toml` or
          `ruff.toml`), or a TOML `<KEY> = <VALUE>` pair (such as you might
          find in a `ruff.toml` configuration file) overriding a specific
          configuration option (e.g., `--config "line-length = 100"` or
          `--config "format.quote-style = 'single'"`). Overrides of individual
          settings using this option always take precedence over all
          configuration files, including configuration files that were also
          specified using `--config`
      --isolated
          Ignore all configuration files
      --color <WHEN>
          Control when colored output is used [possible values: auto, always,
          never]
```

<!-- End auto-generated check help. -->

형식 지정 명령에 대한 자세한 내용은 `ruff help format`을 참고하세요.

<!-- Begin auto-generated format help. -->

```text
Run the Ruff formatter on the given files or directories

Usage: ruff format [OPTIONS] [FILES]...

Arguments:
  [FILES]...  List of files or directories to format, or `-` to read from stdin
              [default: .]

Options:
      --check
          Avoid writing any formatted files back; instead, exit with a non-zero
          status code if any files would have been modified, and zero otherwise
      --diff
          Avoid writing any formatted files back; instead, exit with a non-zero
          status code and the difference between the current file and how the
          formatted file would look like
      --extension <EXTENSION>
          List of mappings from file extension to language (one of `python`,
          `ipynb`, `pyi`). For example, to treat `.ipy` files as IPython
          notebooks, use `--extension ipy:ipynb`
      --target-version <TARGET_VERSION>
          The minimum Python version that should be supported [possible values:
          py37, py38, py39, py310, py311, py312, py313, py314, py315]
      --preview
          Enable preview mode; enables unstable formatting. Use `--no-preview`
          to disable
      --output-format <OUTPUT_FORMAT>
          Output serialization format for violations, when used with `--check`.
          The default serialization format is "full" [env: RUFF_OUTPUT_FORMAT=]
          [possible values: concise, full, json, json-lines, junit, grouped,
          github, gitlab, pylint, rdjson, azure, sarif]
  -h, --help
          Print help (see more with '--help')

Miscellaneous:
  -n, --no-cache
          Disable cache reads [env: RUFF_NO_CACHE=]
      --cache-dir <CACHE_DIR>
          Path to the cache directory [env: RUFF_CACHE_DIR=]
      --stdin-filename <STDIN_FILENAME>
          The name of the file when passing it through stdin
      --exit-non-zero-on-format
          Exit with a non-zero status code if any files were modified via
          format, even if all files were formatted successfully

File selection:
      --respect-gitignore
          Respect file exclusions via `.gitignore` and other standard ignore
          files. Use `--no-respect-gitignore` to disable
      --exclude <FILE_PATTERN>
          List of paths, used to omit files and/or directories from analysis
      --extend-exclude <FILE_PATTERN>
          Like --exclude, but adds additional files and directories on top of
          those already excluded
      --force-exclude
          Enforce exclusions, even for paths passed to Ruff directly on the
          command-line. Use `--no-force-exclude` to disable

Format configuration:
      --line-length <LINE_LENGTH>  Set the line-length

Editor options:
      --range <RANGE>  When specified, Ruff will try to only format the code in
                       the given range.
                       It might be necessary to extend the start backwards or
                       the end forwards, to fully enclose a logical line.
                       The `<RANGE>` uses the format
                       `<start_line>:<start_column>-<end_line>:<end_column>`.

Log levels:
  -v, --verbose  Enable verbose logging
  -q, --quiet    Print diagnostics, but nothing else
  -s, --silent   Disable all logging (but still exit with status code "1" upon
                 detecting diagnostics)

Global options:
      --config <CONFIG_OPTION>
          Either a path to a TOML configuration file (`pyproject.toml` or
          `ruff.toml`), or a TOML `<KEY> = <VALUE>` pair (such as you might
          find in a `ruff.toml` configuration file) overriding a specific
          configuration option (e.g., `--config "line-length = 100"` or
          `--config "format.quote-style = 'single'"`). Overrides of individual
          settings using this option always take precedence over all
          configuration files, including configuration files that were also
          specified using `--config`
      --isolated
          Ignore all configuration files
      --color <WHEN>
          Control when colored output is used [possible values: auto, always,
          never]
```

<!-- End auto-generated format help. -->

## 셸 자동 완성

Ruff는 대부분의 셸에서 자동 완성을 지원합니다. 셸별 자동 완성 스크립트는 `ruff generate-shell-completion <SHELL>`로 생성할 수
있으며, 여기서 `<SHELL>`은 `bash`, `elvish`, `fig`, `fish`, `powershell`, `zsh` 중 하나입니다.

!!! tip

    `echo $SHELL`을 실행하면 사용 중인 셸을 확인하는 데 도움이 됩니다.

Ruff의 셸 자동 완성을 활성화하려면 다음 중 하나를 실행하세요.

=== "Bash"

    ```bash
    echo 'eval "$(ruff generate-shell-completion bash)"' >> ~/.bashrc
    ```

=== "Zsh"

    ```bash
    echo 'eval "$(ruff generate-shell-completion zsh)"' >> ~/.zshrc
    ```

=== "fish"

    ```bash
    echo 'ruff generate-shell-completion fish | source' > ~/.config/fish/completions/ruff.fish
    ```

=== "Elvish"

    ```bash
    echo 'eval (ruff generate-shell-completion elvish | slurp)' >> ~/.elvish/rc.elv
    ```

=== "PowerShell / pwsh"

    ```powershell
    if (!(Test-Path -Path $PROFILE)) {
      New-Item -ItemType File -Path $PROFILE -Force
    }
    Add-Content -Path $PROFILE -Value '(& ruff generate-shell-completion powershell) | Out-String | Invoke-Expression'
    ```

그런 다음 셸을 다시 시작하거나 셸 구성 파일을 source로 불러오세요.
