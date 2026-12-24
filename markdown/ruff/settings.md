<!-- 원문: https://docs.astral.sh/ruff/settings/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 설정

## 최상위
#### [`builtins`](#builtins) {: #builtins }

시스템 내장 이름에 더해 정의된 참조로 취급할 내장 이름의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    builtins = ["_"]
    ```
=== "ruff.toml"

    ```toml
    
    builtins = ["_"]
    ```

---

#### [`cache-dir`](#cache-dir) {: #cache-dir }

캐시 디렉터리의 경로입니다.

기본적으로 Ruff는 현재 프로젝트 루트의 `.ruff_cache` 디렉터리에 캐시 결과를 저장합니다.

다만 Ruff는 `RUFF_CACHE_DIR` 환경 변수도 따르며, 이 환경 변수가 해당 기본값보다 우선합니다.

이 설정을 지정하면 `RUFF_CACHE_DIR` 환경 변수까지도 재정의합니다.

**기본값**: `".ruff_cache"`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    cache-dir = "~/.cache/ruff"
    ```
=== "ruff.toml"

    ```toml
    
    cache-dir = "~/.cache/ruff"
    ```

---

#### [`exclude`](#exclude) {: #exclude }

포매팅과 린트에서 제외할 파일 패턴의 목록입니다.

제외 항목은 글롭(glob)을 기반으로 하며 다음 중 하나일 수 있습니다.

- `.mypy_cache`(트리에서 이름이 `.mypy_cache`인 모든 디렉터리 제외), `foo.py`(이름이 `foo.py`인 모든 파일 제외), `foo_*.py`(`foo_*.py`와 일치하는 모든 파일 제외) 같은 단일 경로 패턴.
- `directory/foo.py`(해당 특정 파일 제외)나 `directory/*.py`(`directory`에 있는 모든 Python 파일 제외) 같은 상대 패턴. 이 경로들은 프로젝트 루트(예: `pyproject.toml`이 있는 디렉터리)를 기준으로 한다는 점에 유의하세요.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

제외 경로를 수정할 때는 보통 [`extend-exclude`](#extend-exclude)를 사용하는 것이 좋습니다.

**기본값**: `[".bzr", ".direnv", ".eggs", ".git", ".git-rewrite", ".hg", ".mypy_cache", ".nox", ".pants.d", ".pytype", ".ruff_cache", ".svn", ".tox", ".venv", "__pypackages__", "_build", "buck-out", "dist", "node_modules", "venv"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    exclude = [".venv"]
    ```
=== "ruff.toml"

    ```toml
    
    exclude = [".venv"]
    ```

---

#### [`extend`](#extend) {: #extend }

이 구성에 병합할 로컬 `pyproject.toml` 또는 `ruff.toml` 파일의 경로입니다. 사용자 홈 디렉터리와 환경 변수는 확장됩니다.

현재 구성 파일을 해석할 때 Ruff는 먼저 이 기본 구성 파일을 불러온 다음, 현재 구성 파일에 정의된 속성을 병합합니다. 대부분의 설정은 자식 값이 부모 값을 대체하는 단순한 재정의 동작을 따릅니다. 그러나 규칙 선택(`lint.select`와 `lint.ignore`)에는 특별한 병합 동작이 있습니다. 자식 구성이 `lint.select`를 지정하면 새로운 기준 규칙 집합이 정해지고 부모의 `lint.ignore` 규칙은 버려집니다. 자식 구성이 `lint.select`를 생략하면 부모의 규칙 선택을 상속하며 부모와 자식의 `lint.ignore` 규칙이 함께 누적됩니다.

**기본값**: `null`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Extend the `pyproject.toml` file in the parent directory.
    extend = "../pyproject.toml"
    # But use a different line length.
    line-length = 100
    ```
=== "ruff.toml"

    ```toml
    
    # Extend the `pyproject.toml` file in the parent directory.
    extend = "../pyproject.toml"
    # But use a different line length.
    line-length = 100
    ```

---

#### [`extend-exclude`](#extend-exclude) {: #extend-exclude }

[`exclude`](#exclude)로 지정한 패턴에 더해 포매팅과 린트에서 제외할 파일 패턴의 목록입니다.

제외 항목은 글롭(glob)을 기반으로 하며 다음 중 하나일 수 있습니다.

- `.mypy_cache`(트리에서 이름이 `.mypy_cache`인 모든 디렉터리 제외), `foo.py`(이름이 `foo.py`인 모든 파일 제외), `foo_*.py`(`foo_*.py`와 일치하는 모든 파일 제외) 같은 단일 경로 패턴.
- `directory/foo.py`(해당 특정 파일 제외)나 `directory/*.py`(`directory`에 있는 모든 Python 파일 제외) 같은 상대 패턴. 이 경로들은 프로젝트 루트(예: `pyproject.toml`이 있는 디렉터리)를 기준으로 한다는 점에 유의하세요.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # In addition to the standard set of exclusions, omit all tests, plus a specific file.
    extend-exclude = ["tests", "src/bad.py"]
    ```
=== "ruff.toml"

    ```toml
    
    # In addition to the standard set of exclusions, omit all tests, plus a specific file.
    extend-exclude = ["tests", "src/bad.py"]
    ```

---

#### [`extend-include`](#extend-include) {: #extend-include }

[`include`](#include)로 지정한 패턴에 더해 린트할 때 포함할 파일 패턴의 목록입니다.

포함 항목은 글롭을 기반으로 하며, `.pyw` 확장자를 가진 모든 파일을 포함하는 `*.pyw`처럼 단일 경로 패턴이어야 합니다.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # In addition to the standard set of inclusions, include `.pyw` files.
    extend-include = ["*.pyw"]
    ```
=== "ruff.toml"

    ```toml
    
    # In addition to the standard set of inclusions, include `.pyw` files.
    extend-include = ["*.pyw"]
    ```

---

#### [`extension`](#extension) {: #extension }

사용자 지정 파일 확장자를 알려진 파일 형식에 대응시키는 매핑입니다(`--extension` 명령줄 플래그로 재정의됨).

지원되는 파일 형식은 `python`, `pyi`, `ipynb`, `markdown`입니다.

여기에 나열한 파일 확장자는 `*.{ext}` 글롭으로 기본 `include` 목록에 자동으로 추가되므로, 추가 구성 설정 없이도 린트와 포매팅의 대상이 됩니다.

**기본값**: `{}`

**타입**: `dict[str, Language]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Add a custom file extension mapped to Python
    extension = {rpy="python"}
    ```
=== "ruff.toml"

    ```toml
    
    # Add a custom file extension mapped to Python
    extension = {rpy="python"}
    ```

---

#### [`fix`](#fix) {: #fix }

`ruff`를 실행할 때 기본적으로 수정 동작을 활성화합니다(`--fix`와 `--no-fix` 명령줄 플래그로 재정의됨). `--unsafe-fixes`를 지정하지 않으면 자동 수정만 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    fix = true
    ```
=== "ruff.toml"

    ```toml
    
    fix = true
    ```

---

#### [`fix-only`](#fix-only) {: #fix-only }

[`fix`](#fix)와 같지만 남은 위반의 보고를 비활성화합니다. [`fix`](#fix)를 함께 의미합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    fix-only = true
    ```
=== "ruff.toml"

    ```toml
    
    fix-only = true
    ```

---

#### [`force-exclude`](#force-exclude) {: #force-exclude }

Ruff에 명시적으로 전달된 경로에도 [`exclude`](#exclude)와 [`extend-exclude`](#extend-exclude) 패턴을 강제할지 여부입니다. 일반적으로 Ruff는 직접 전달된 경로가 보통은 제외될 경로이더라도 린트합니다. `force-exclude = true`로 설정하면 Ruff가 이러한 제외를 예외 없이 따릅니다.

이 설정은 [`pre-commit`](https://pre-commit.com/)에 유용합니다. pre-commit은 Ruff 자체 설정에서 제외로 표시되었는지와 관계없이 변경된 모든 파일을 [`ruff-pre-commit`](https://github.com/astral-sh/ruff-pre-commit) 플러그인에 명시적으로 전달하기 때문입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    force-exclude = true
    ```
=== "ruff.toml"

    ```toml
    
    force-exclude = true
    ```

---

#### [`include`](#include) {: #include }

린트할 때 포함할 파일 패턴의 목록입니다.

포함 항목은 글롭을 기반으로 하며, `.pyw` 확장자를 가진 모든 파일을 포함하는 `*.pyw`처럼 단일 경로 패턴이어야 합니다. 여기에 `pyproject.toml`, `ruff.toml`, `.ruff.toml`이 포함된 것은 구성을 위해서가 아니라, 예를 들어 `[project]`가 `pyproject.toml`의 스키마와 일치하는지 또는 규칙 이름이 선택자로 사용되는지를 린트하기 때문입니다.

노트북 파일(`.ipynb` 확장자)은 Ruff 0.6.0 이상에서 기본적으로 포함됩니다.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `["*.py", "*.pyi", "*.pyw", "*.ipynb", "*.md", "**/pyproject.toml", "**/ruff.toml", "**/.ruff.toml"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    include = ["*.py"]
    ```
=== "ruff.toml"

    ```toml
    
    include = ["*.py"]
    ```

---

#### [`indent-width`](#indent-width) {: #indent-width }

들여쓰기 수준(탭)당 공백 수입니다.

포매터가 사용하며, 긴 줄 위반(`E501` 등)을 검사할 때 탭의 시각적 너비를 결정하는 데에도 사용됩니다.

이 옵션은 소프트 탭(`indent-style = space`)을 사용할 때 포매터가 삽입하는 공백 수를 변경합니다.

PEP 8은 [들여쓰기 수준](https://peps.python.org/pep-0008/#indentation)마다 공백 4개를 사용할 것을 권장합니다.

**기본값**: `4`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    indent-width = 2
    ```
=== "ruff.toml"

    ```toml
    
    indent-width = 2
    ```

---

#### [`line-length`](#line-length) {: #line-length }

긴 줄 위반(`E501` 등)을 검사할 때 사용하며, `isort`와 포매터가 줄을 바꾸는 기준으로 삼는 줄 길이입니다.

길이는 줄당 문자 수로 결정되지만, 동아시아 문자나 이모지가 포함된 줄은 예외입니다. 이러한 줄에서는 각 문자의 [유니코드 너비](https://unicode.org/reports/tr11/)를 더하여 길이를 결정합니다.

값은 `0`보다 커야 합니다.

참고: 포매터는 줄이 `line-length` 안에 들어가도록 포매팅하려고 하지만 이는 엄격한 상한이 아니며, 포매팅된 줄이 `line-length`를 초과할 수 있습니다.

`E501`과 포매터에 서로 다른 길이를 구성하려면 [`pycodestyle.max-line-length`](#lint_pycodestyle_max-line-length)를 참고하세요.

**기본값**: `88`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Allow lines to be as long as 120.
    line-length = 120
    ```
=== "ruff.toml"

    ```toml
    
    # Allow lines to be as long as 120.
    line-length = 120
    ```

---

#### [`namespace-packages`](#namespace-packages) {: #namespace-packages }

지정한 디렉터리를 네임스페이스 패키지로 표시합니다. 모듈 해석 시 Ruff는 해당 디렉터리와 그 모든 하위 디렉터리를 `__init__.py` 파일이 있는 것처럼 취급합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    namespace-packages = ["airflow/providers"]
    ```
=== "ruff.toml"

    ```toml
    
    namespace-packages = ["airflow/providers"]
    ```

---

#### [`output-format`](#output-format) {: #output-format }

위반 메시지를 포매팅할 스타일입니다. `"full"`(기본값, 소스 표시), `"concise"`, `"grouped"`(파일별로 메시지 그룹화), `"json"`(기계 판독 가능), `"junit"`(기계 판독 가능한 XML), `"github"`(GitHub Actions 어노테이션), `"gitlab"`(GitLab CI 코드 품질 보고서), `"pylint"`(Pylint 텍스트 형식), `"azure"`(Azure Pipeline 로깅 명령) 중 하나입니다.

**기본값**: `"full"`

**타입**: `"full" | "concise" | "grouped" | "json" | "junit" | "github" | "gitlab" | "pylint" | "azure"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Group violations by containing file.
    output-format = "grouped"
    ```
=== "ruff.toml"

    ```toml
    
    # Group violations by containing file.
    output-format = "grouped"
    ```

---

#### [`output-prefer-rule-codes`](#output-prefer-rule-codes) {: #output-prefer-rule-codes }

미리 보기 모드가 활성화된 경우에도 진단 출력에서 사람이 읽기 쉬운 규칙 이름보다 규칙 코드를 우선할지 여부입니다.

구문 오류나 포매팅 진단처럼 규칙 코드가 없는 진단은 계속 사람이 읽기 쉬운 이름을 사용하지만, 린트 규칙에 해당하는 진단은 규칙의 코드를 사용합니다. 예를 들어 사용하지 않는 임포트에 대한 간결한 진단은 `unused-import`라는 이름 대신 `F401` 코드를 사용합니다.

```console
$ ruff check --preview --config 'output-prefer-rule-codes = true' --output-format=concise example.py
example.py:1:8: F401 [*] `math` imported but unused
$ ruff check --preview --config 'output-prefer-rule-codes = false' --output-format=concise example.py
example.py:1:8: unused-import: [*] `math` imported but unused
```

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Display rule codes instead of human-readable rule names.
    output-prefer-rule-codes = true
    ```
=== "ruff.toml"

    ```toml
    
    # Display rule codes instead of human-readable rule names.
    output-prefer-rule-codes = true
    ```

---

#### [`per-file-target-version`](#per-file-target-version) {: #per-file-target-version }

글롭 형식의 파일 패턴을 해당 파일을 검사할 때 사용할 Python 버전에 대응시키는 매핑의 목록입니다.

일부 파일에 대해 `target-version`이나 `requires-python`의 전역 Python 버전 설정을 재정의할 때 유용합니다. 예를 들어 프로젝트가 지원하는 최소 Python 버전은 3.9이지만, 개발자 스크립트가 있는 하위 디렉터리에서 Python 3.10의 `match` 문 같은 새로운 기능을 사용하려 한다면 `per-file-target-version`으로 `"developer_scripts/*.py" = "py310"`을 지정할 수 있습니다.

이 설정은 린터가 활성화된 버전별 린트 규칙을 적용할 때 사용하며, 포매터가 Python 3.10 이상에서 컨텍스트 관리자를 괄호로 묶는 것과 같은 버전별 포매팅 옵션을 적용할 때에도 사용합니다.

**기본값**: `{}`

**타입**: `dict[str, PythonVersion]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.per-file-target-version]
    # Override the project-wide Python version for a developer scripts directory:
    "scripts/*.py" = "py312"
    ```
=== "ruff.toml"

    ```toml
    [per-file-target-version]
    # Override the project-wide Python version for a developer scripts directory:
    "scripts/*.py" = "py312"
    ```

---

#### [`preview`](#preview) {: #preview }

미리 보기 모드를 활성화할지 여부입니다. 미리 보기 모드가 활성화되면 Ruff는 불안정한 규칙, 수정, 포매팅을 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Enable preview features.
    preview = true
    ```
=== "ruff.toml"

    ```toml
    
    # Enable preview features.
    preview = true
    ```

---

#### [`required-version`](#required-version) {: #required-version }

런타임에 적용할 Ruff 버전 요구 사항을 강제합니다. Ruff의 버전이 요구 사항을 충족하지 않으면 Ruff는 오류와 함께 종료됩니다.

예를 들어 `pyproject.toml` 파일로 여러 환경의 결과를 통일할 때 유용합니다.

`==0.3.1`이나 `>=0.3.1` 같은 [PEP 440](https://peps.python.org/pep-0440/) 지정자를 받습니다.

**기본값**: `null`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    required-version = ">=0.0.193"
    ```
=== "ruff.toml"

    ```toml
    
    required-version = ">=0.0.193"
    ```

---

#### [`respect-gitignore`](#respect-gitignore) {: #respect-gitignore }

`.ignore`, `.gitignore`, `.git/info/exclude`, 전역 `gitignore` 파일이 무시하는 파일을 자동으로 제외할지 여부입니다. 기본적으로 활성화되어 있습니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    respect-gitignore = false
    ```
=== "ruff.toml"

    ```toml
    
    respect-gitignore = false
    ```

---

#### [`show-fixes`](#show-fixes) {: #show-fixes }

수정된 모든 린트 위반의 목록을 표시할지 여부입니다(`--show-fixes` 명령줄 플래그로 재정의됨).

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Enumerate all fixed violations.
    show-fixes = true
    ```
=== "ruff.toml"

    ```toml
    
    # Enumerate all fixed violations.
    show-fixes = true
    ```

---

#### [`src`](#src) {: #src }

임포트가 퍼스트 파티(first-party)인지 서드 파티(third-party)인지 판별할 때 고려할 디렉터리입니다.

생략하면 `src` 디렉터리는 일반적으로 기본값으로 다음 두 가지를 모두 포함합니다.

1. 가장 가까운 `pyproject.toml`, `ruff.toml` 또는 `.ruff.toml` 파일이 있는 디렉터리("프로젝트 루트").
2. 프로젝트 루트의 `"src"` 하위 디렉터리.

이러한 기본값 덕분에 Ruff는 플랫 레이아웃과 `src` 레이아웃을 모두 별도 설정 없이 지원합니다. (예를 들어 `--config` 명령줄 플래그로 구성 파일을 명시적으로 제공하면 현재 작업 디렉터리를 프로젝트 루트로 간주합니다.)

예를 들어 다음과 같은 다른 프로젝트 구조를 생각해 보겠습니다.

```text
my_project
├── pyproject.toml
└── lib
    └── my_package
        ├── __init__.py
        ├── foo.py
        └── bar.py
```

이 경우 `./lib` 디렉터리를 `src` 옵션에 포함해야(예: `src = ["lib"]`) 임포트를 해석할 때 `my_package.foo`가 퍼스트 파티 모듈로 간주됩니다.

이 필드는 글롭을 지원합니다. 예를 들어 `python_modules` 디렉터리에 일련의 Python 패키지가 있다면 `src = ["python_modules/*"]`는 해당 디렉터리의 모든 패키지를 포함하도록 확장됩니다. 사용자 홈 디렉터리와 환경 변수도 확장됩니다.

**기본값**: `[".", "src"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Allow imports relative to the "src" and "test" directories.
    src = ["src", "test"]
    ```
=== "ruff.toml"

    ```toml
    
    # Allow imports relative to the "src" and "test" directories.
    src = ["src", "test"]
    ```

---

#### [`target-version`](#target-version) {: #target-version }

타입 어노테이션 재작성 같은 자동 코드 업그레이드를 고려할 때 대상으로 삼을 최소 Python 버전입니다. Ruff는 지정한 버전에서 사용할 수 없는 기능을 쓰는 변경은 제안하지 않습니다.

예를 들어 Python >=3.12 또는 ==3.12 지원을 나타내려면 `target-version = "py312"`를 지정하세요.

이미 `pyproject.toml` 파일을 사용하고 있다면 대신 `project.requires-python`을 권장합니다. Python 패키징 표준에 기반하며 다른 도구에서도 이를 따르기 때문입니다. 예를 들어 Ruff는 다음을 `target-version = "py38"`과 동일하게 취급합니다.

```toml
[project]
requires-python = ">=3.8"
```

둘 다 지정하면 `target-version`이 `requires-python`보다 우선합니다. `target-version`을 지정하지 않았을 때 어떻게 결정되는지에 대한 전체 설명은 [_Python 버전 추론_](https://docs.astral.sh/ruff/configuration/#inferring-the-python-version)을 참고하세요.

스텁 파일은 스텁이 새로운 *구문*을 사용하지 않는 한, 런타임에 사용할 수 있게 되기 전에도 [타이핑 기능을 사용할 수 있는 경우가 있다](https://typing.python.org/en/latest/spec/distributing.html#syntax)는 점에 유의하세요. 예를 들어 `|` 연산자는 런타임에 Python 3.10 이상에서만 유니온 타입을 만드는 데 사용할 수 있지만, 타입 검사기는 Python 3.9로 실행되더라도 스텁에 있는 `int | str`을 `Union` 타입 어노테이션으로 이해합니다. 따라서 Ruff는 대상 버전이 같더라도 동등한 런타임 파일보다 스텁 파일에서 더 새로운 기능을 권장하는 경우가 많습니다.

**기본값**: `"py311"`

**타입**: `"py37" | "py38" | "py39" | "py310" | "py311" | "py312" | "py313" | "py314" | "py315"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Always generate Python 3.7-compatible code.
    target-version = "py37"
    ```
=== "ruff.toml"

    ```toml
    
    # Always generate Python 3.7-compatible code.
    target-version = "py37"
    ```

---

#### [`unsafe-fixes`](#unsafe-fixes) {: #unsafe-fixes }

안전하지 않은 수정의 적용을 활성화합니다. 지정하지 않으면 안전하지 않은 수정을 사용할 수 있을 때 힌트가 표시됩니다. false로 설정하면 힌트가 숨겨집니다.

**기본값**: `null`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    unsafe-fixes = true
    ```
=== "ruff.toml"

    ```toml
    
    unsafe-fixes = true
    ```

---

### `analyze`

Ruff의 `analyze` 명령을 구성합니다.

#### [`detect-string-imports`](#analyze_detect-string-imports) {: #analyze_detect-string-imports }
<span id="detect-string-imports"></span>

문자열 리터럴에서 임포트를 감지할지 여부입니다. 활성화하면 Ruff는 임포트 경로처럼 "보이는" 문자열 리터럴을 찾아, 유효한 Python 모듈로 해석되는 경우 임포트 맵에 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze]
    detect-string-imports = true
    ```
=== "ruff.toml"

    ```toml
    [analyze]
    detect-string-imports = true
    ```

---

#### [`direction`](#analyze_direction) {: #analyze_direction }
<span id="direction"></span>

파일에서 그 파일이 의존하는 파일(의존성)로의 맵을 생성할지, 그 파일에 의존하는 파일(피의존 파일)로의 맵을 생성할지 여부입니다.

**기본값**: `"dependencies"`

**타입**: `"dependents" | "dependencies"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze]
    direction = "dependencies"
    ```
=== "ruff.toml"

    ```toml
    [analyze]
    direction = "dependencies"
    ```

---

#### [`exclude`](#analyze_exclude) {: #analyze_exclude }
<span id="exclude"></span>

전역으로 제외된 파일([`exclude`](#exclude)와 [`extend-exclude`](#extend-exclude) 참고)에 더해 분석에서 제외할 파일 패턴의 목록입니다.

제외 항목은 글롭(glob)을 기반으로 하며 다음 중 하나일 수 있습니다.

- `.mypy_cache`(트리에서 이름이 `.mypy_cache`인 모든 디렉터리 제외), `foo.py`(이름이 `foo.py`인 모든 파일 제외), `foo_*.py`(`foo_*.py`와 일치하는 모든 파일 제외) 같은 단일 경로 패턴.
- `directory/foo.py`(해당 특정 파일 제외)나 `directory/*.py`(`directory`에 있는 모든 Python 파일 제외) 같은 상대 패턴. 이 경로들은 프로젝트 루트(예: `pyproject.toml`이 있는 디렉터리)를 기준으로 한다는 점에 유의하세요.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze]
    exclude = ["generated"]
    ```
=== "ruff.toml"

    ```toml
    [analyze]
    exclude = ["generated"]
    ```

---

#### [`include-dependencies`](#analyze_include-dependencies) {: #analyze_include-dependencies }
<span id="include-dependencies"></span>

파일 경로를, 관련 임포트가 감지되는지와 관계없이 해당 파일의 의존성으로 간주해야 하는 Python 또는 비 Python 파일 경로나 글롭의 목록에 대응시키는 맵입니다.

**기본값**: `{}`

**타입**: `dict[str, list[str]]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze.include-dependencies]
    "foo/bar.py" = ["foo/baz/*.py"]
    "foo/baz/reader.py" = ["configs/bar.json"]
    ```
=== "ruff.toml"

    ```toml
    [analyze.include-dependencies]
    "foo/bar.py" = ["foo/baz/*.py"]
    "foo/baz/reader.py" = ["configs/bar.json"]
    ```

---

#### [`preview`](#analyze_preview) {: #analyze_preview }
<span id="preview"></span>

미리 보기 모드를 활성화할지 여부입니다. 미리 보기 모드가 활성화되면 Ruff는 불안정한 명령을 제공합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze]
    # Enable preview features.
    preview = true
    ```
=== "ruff.toml"

    ```toml
    [analyze]
    # Enable preview features.
    preview = true
    ```

---

#### [`string-imports-min-dots`](#analyze_string-imports-min-dots) {: #analyze_string-imports-min-dots }
<span id="string-imports-min-dots"></span>

문자열을 유효한 임포트로 간주하기 위한 최소 점 개수입니다.

이 설정은 [`detect-string-imports`](#detect-string-imports)가 활성화된 경우에만 의미가 있습니다. 예를 들어 `2`로 설정하면 점이 두 개 이상인 문자열(예: `"path.to.module"`)만 유효한 임포트로 간주됩니다.

**기본값**: `2`

**타입**: `usize`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze]
    string-imports-min-dots = 2
    ```
=== "ruff.toml"

    ```toml
    [analyze]
    string-imports-min-dots = 2
    ```

---

#### [`type-checking-imports`](#analyze_type-checking-imports) {: #analyze_type-checking-imports }
<span id="type-checking-imports"></span>

타입 검사에만 사용되는 임포트(즉 `if TYPE_CHECKING:` 블록 안의 임포트)를 포함할지 여부입니다. 활성화하면(기본값) 타입 검사 전용 임포트가 임포트 그래프에 포함됩니다. 비활성화하면 제외됩니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.analyze]
    # Exclude type-checking-only imports from the graph
    type-checking-imports = false
    ```
=== "ruff.toml"

    ```toml
    [analyze]
    # Exclude type-checking-only imports from the graph
    type-checking-imports = false
    ```

---

### `format`

Ruff가 코드를 포매팅하는 방식을 구성합니다.

#### [`docstring-code-format`](#format_docstring-code-format) {: #format_docstring-code-format }
<span id="docstring-code-format"></span>

독스트링의 코드 조각을 포매팅할지 여부입니다.

활성화하면 독스트링 안의 Python 코드 예제가 자동으로 다시 포매팅됩니다.

예를 들어 활성화하면 다음 코드는

```python
def f(x):
    """
    Something about `f`. And an example in doctest format:

    >>> f(  x  )

    Markdown is also supported:

    ```py
    f(  x  )
    ```

    As are reStructuredText literal blocks::

        f(  x  )


    And reStructuredText code blocks:

    .. code-block:: python

        f(  x  )
    """
    pass
```

... will be reformatted (assuming the rest of the options are set to
their defaults) as:

```python
def f(x):
    """
    Something about `f`. And an example in doctest format:

    >>> f(x)

    Markdown is also supported:

    ```py
    f(x)
    ```

    As are reStructuredText literal blocks::

        f(x)


    And reStructuredText code blocks:

    .. code-block:: python

        f(x)
    """
    pass
```

If a code snippet in a docstring contains invalid Python code or if the
formatter would otherwise write invalid Python code, then the code
example is ignored by the formatter and kept as-is.

Currently, doctest, Markdown, reStructuredText literal blocks, and
reStructuredText code blocks are all supported and automatically
recognized. In the case of unlabeled fenced code blocks in Markdown and
reStructuredText literal blocks, the contents are assumed to be Python
and reformatted. As with any other format, if the contents aren't valid
Python, then the block is left untouched automatically.

**Default value**: `false`

**Type**: `bool`

**Example usage**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Enable reformatting of code snippets in docstrings.
    docstring-code-format = true
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Enable reformatting of code snippets in docstrings.
    docstring-code-format = true
    ```

---

#### [`docstring-code-line-length`](#format_docstring-code-line-length) {: #format_docstring-code-line-length }
<span id="docstring-code-line-length"></span>

독스트링의 코드 조각을 포매팅할 때 사용할 줄 길이를 설정합니다.

`docstring-code-format` 설정이 활성화된 경우에만 효과가 있습니다.

이 설정의 기본값은 `"dynamic"`이며, 독스트링에서 다시 포매팅된 코드 예제가 주변 Python 코드에 사용되는 전역 줄 길이 구성을 지키도록 합니다. 이 설정의 핵심은 코드 예제를 다시 포매팅할 때 독스트링의 들여쓰기를 고려한다는 점입니다.

또는 고정된 정수로 설정할 수도 있으며, 이 경우 독스트링에서 다시 포매팅된 모든 코드 예제에 동일한 줄 길이 제한이 적용됩니다. 고정된 정수로 설정하면 독스트링의 들여쓰기는 고려되지 않습니다. 즉, 다시 포매팅된 코드 예제의 줄이 전역으로 구성된 줄 길이 제한을 초과할 수 있습니다.

예를 들어 이 값을 `20`으로 설정하고 [`docstring-code-format`](#docstring-code-format)을 활성화하면 다음 코드는

```python
def f(x):
    '''
    Something about `f`. And an example:

    .. code-block:: python

        foo, bar, quux = this_is_a_long_line(lion, hippo, lemur, bear)
    '''
    pass
```

... (나머지 옵션이 기본값으로 설정되어 있다고 가정하면) 다음과 같이 형식이 다시 지정됩니다.

```python
def f(x):
    """
    Something about `f`. And an example:

    .. code-block:: python

        (
            foo,
            bar,
            quux,
        ) = this_is_a_long_line(
            lion,
            hippo,
            lemur,
            bear,
        )
    """
    pass
```

**기본값**: `"dynamic"`

**타입**: `int | "dynamic"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Format all docstring code snippets with a line length of 60.
    docstring-code-line-length = 60
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Format all docstring code snippets with a line length of 60.
    docstring-code-line-length = 60
    ```

---

#### [`exclude`](#format_exclude) {: #format_exclude }
<span id="exclude"></span>

전역으로 제외된 파일([`exclude`](#exclude)와 [`extend-exclude`](#extend-exclude) 참고)에 더해 포매팅에서 제외할 파일 패턴의 목록입니다.

제외 항목은 글롭(glob)을 기반으로 하며 다음 중 하나일 수 있습니다.

- `.mypy_cache`(트리에서 이름이 `.mypy_cache`인 모든 디렉터리 제외), `foo.py`(이름이 `foo.py`인 모든 파일 제외), `foo_*.py`(`foo_*.py`와 일치하는 모든 파일 제외) 같은 단일 경로 패턴.
- `directory/foo.py`(해당 특정 파일 제외)나 `directory/*.py`(`directory`에 있는 모든 Python 파일 제외) 같은 상대 패턴. 이 경로들은 프로젝트 루트(예: `pyproject.toml`이 있는 디렉터리)를 기준으로 한다는 점에 유의하세요.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    exclude = ["generated"]
    ```
=== "ruff.toml"

    ```toml
    [format]
    exclude = ["generated"]
    ```

---

#### [`indent-style`](#format_indent-style) {: #format_indent-style }
<span id="indent-style"></span>

들여쓰기에 공백을 사용할지 탭을 사용할지 여부입니다.

`indent-style = "space"`(기본값):

```python
def f():
    print("Hello") #  Spaces indent the `print` statement.
```

`indent-style = "tab"`:

```python
def f():
    print("Hello") #  A tab `\t` indents the `print` statement.
```

PEP 8은 [들여쓰기](https://peps.python.org/pep-0008/#indentation)에 공백을 사용할 것을 권장합니다. 저희는 접근성을 중요하게 생각합니다. 접근성을 위해 탭이 필요한 것이 아니라면 탭 사용을 권장하지 않습니다.

들여쓰기당 공백 수와 탭 너비를 구성하려면 [`indent-width`](#indent-width)를 참고하세요.

**기본값**: `"space"`

**타입**: `"space" | "tab"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Use tabs instead of 4 space indentation.
    indent-style = "tab"
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Use tabs instead of 4 space indentation.
    indent-style = "tab"
    ```

---

#### [`line-ending`](#format_line-ending) {: #format_line-ending }
<span id="line-ending"></span>

Ruff가 줄 끝에 사용하는 문자입니다.

* `auto`: 줄바꿈 스타일을 파일별로 자동 감지합니다. 줄 끝이 섞여 있는 파일은 처음 감지된 줄 끝으로 변환됩니다. 줄 끝이 없는 파일에는 기본적으로 `\n`을 사용합니다.
* `lf`: 줄 끝을 `\n`으로 변환합니다. Unix의 기본 줄 끝입니다.
* `cr-lf`: 줄 끝을 `\r\n`으로 변환합니다. Windows의 기본 줄 끝입니다.
* `native`: 줄 끝을 Unix에서는 `\n`으로, Windows에서는 `\r\n`으로 변환합니다.

**기본값**: `"auto"`

**타입**: `"auto" | "lf" | "cr-lf" | "native"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Use `\n` line endings for all files
    line-ending = "lf"
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Use `\n` line endings for all files
    line-ending = "lf"
    ```

---

#### [`nested-string-quote-style`](#format_nested-string-quote-style) {: #format_nested-string-quote-style }
<span id="nested-string-quote-style"></span>

보간된 문자열 표현식 안에 중첩된 문자열의 따옴표 스타일을 제어합니다.

- `alternating`(기본값): 따옴표를 번갈아 사용합니다.
- `preferred`: 구성된 [`quote-style`](#format_quote-style)을 사용합니다.

```python
f"{data['key']}"  # alternating (default)
f"{data["key"]}"  # preferred
```

참고: 3.12 미만의 Python 버전을 대상으로 할 때는 이 설정이 효과가 없습니다.

**기본값**: `"alternating"`

**타입**: `"alternating" | "preferred"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Use the configured quote style for nested strings (Python 3.12+ only).
    nested-string-quote-style = "preferred"
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Use the configured quote style for nested strings (Python 3.12+ only).
    nested-string-quote-style = "preferred"
    ```

---

#### [`preview`](#format_preview) {: #format_preview }
<span id="preview"></span>

불안정한 미리 보기 스타일 포매팅을 활성화할지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Enable preview style formatting.
    preview = true
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Enable preview style formatting.
    preview = true
    ```

---

#### [`quote-style`](#format_quote-style) {: #format_quote-style }
<span id="quote-style"></span>

문자열에 선호하는 따옴표 문자를 구성합니다. 권장 옵션은 다음과 같습니다.

* `double`(기본값): 큰따옴표 `"`를 사용합니다.
* `single`: 작은따옴표 `'`를 사용합니다.

[PEP 8](https://peps.python.org/pep-0008/)과 [PEP 257](https://peps.python.org/pep-0257/)을 준수하기 위해, Ruff는 `quote-style = "single"`을 사용하는 경우에도 삼중 따옴표 문자열과 독스트링에는 큰따옴표를 선호합니다.

구성된 따옴표를 사용하지 않아야 문자열 안의 따옴표 문자를 이스케이프할 필요가 없어지는 경우, Ruff는 구성된 따옴표를 따르지 않습니다.

```python
a = "a string without any quotes"
b = "It's monday morning"
```

`quote-style = "single"`을 사용하면 Ruff는 `a`에 할당된 문자열의 따옴표를 작은따옴표로 바꿉니다. 그러나 `b`에 할당된 문자열에는 큰따옴표를 사용합니다. 작은따옴표를 쓰면 `'`를 이스케이프해야 해서 `'It\'s monday morning'`처럼 읽기 어려운 코드가 되기 때문입니다.

또한 Ruff는 이미 작은따옴표와 큰따옴표를 섞어 쓰고 있어 `double`이나 `single` 스타일로 옮길 수 없는 프로젝트를 위해 따옴표 스타일 `preserve`를 지원합니다. 따옴표 스타일 `preserve`는 모든 문자열의 따옴표를 변경하지 않고 그대로 둡니다.

**기본값**: `"double"`

**타입**: `"double" | "single" | "preserve"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    # Prefer single quotes over double quotes.
    quote-style = "single"
    ```
=== "ruff.toml"

    ```toml
    [format]
    # Prefer single quotes over double quotes.
    quote-style = "single"
    ```

---

#### [`skip-magic-trailing-comma`](#format_skip-magic-trailing-comma) {: #format_skip-magic-trailing-comma }
<span id="skip-magic-trailing-comma"></span>

Ruff는 기존의 후행 쉼표를 짧은 줄을 분리된 상태로 두어야 한다는 표시로 사용합니다. 이 옵션을 `true`로 설정하면 매직 후행 쉼표를 무시합니다.

예를 들어 `skip-magic-trailing-comma = false`이면 인수를 한 줄로 합쳐도 줄 길이를 초과하지 않더라도 Ruff는 인수를 분리된 상태로 둡니다.

```python
# The arguments remain on separate lines because of the trailing comma after `b`
def test(
    a,
    b,
): pass
```

`skip-magic-trailing-comma = true`로 설정하면 포매팅이 다음과 같이 바뀝니다.

```python
# The arguments are collapsed to a single line because the trailing comma is ignored
def test(a, b):
    pass
```

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    skip-magic-trailing-comma = true
    ```
=== "ruff.toml"

    ```toml
    [format]
    skip-magic-trailing-comma = true
    ```

---

### `lint`

Ruff가 코드를 검사하는 방식을 구성합니다.

`lint` 섹션에 지정한 옵션은 사용 중단된 최상위 설정보다 우선합니다.

#### [`allowed-confusables`](#lint_allowed-confusables) {: #lint_allowed-confusables }
<span id="allowed-confusables"></span>

`RUF001`, `RUF002`, `RUF003`을 적용할 때 무시할, 허용된 "혼동하기 쉬운" 유니코드 문자의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Allow minus-sign (U+2212), greek-small-letter-rho (U+03C1), and the asterisk-operator (U+2217),
    # which could be confused for "-", "p", and "*", respectively.
    allowed-confusables = ["−", "ρ", "∗"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Allow minus-sign (U+2212), greek-small-letter-rho (U+03C1), and the asterisk-operator (U+2217),
    # which could be confused for "-", "p", and "*", respectively.
    allowed-confusables = ["−", "ρ", "∗"]
    ```

---

#### [`dummy-variable-rgx`](#lint_dummy-variable-rgx) {: #lint_dummy-variable-rgx }
<span id="dummy-variable-rgx"></span>

"더미" 변수, 즉 사용하지 않는 변수 규칙 등을 적용할 때 무시해야 하는 변수를 식별하는 데 사용하는 정규 표현식입니다. 기본 표현식은 `_`, `__`, `_var`, `_次`와 일치하지만 `_var_`나 `_次_`와는 일치하지 않습니다.

**기본값**: `"^(_+|(_+[\\p{XID_Continue}]*[\\p{XID_Continue}--_]+?))$"`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Only ignore variables named "_".
    dummy-variable-rgx = "^_$"
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Only ignore variables named "_".
    dummy-variable-rgx = "^_$"
    ```

---

#### [`exclude`](#lint_exclude) {: #lint_exclude }
<span id="exclude"></span>

전역으로 제외된 파일([`exclude`](#exclude)와 [`extend-exclude`](#extend-exclude) 참고)에 더해 린트에서 제외할 파일 패턴의 목록입니다.

제외 항목은 글롭(glob)을 기반으로 하며 다음 중 하나일 수 있습니다.

- `.mypy_cache`(트리에서 이름이 `.mypy_cache`인 모든 디렉터리 제외), `foo.py`(이름이 `foo.py`인 모든 파일 제외), `foo_*.py`(`foo_*.py`와 일치하는 모든 파일 제외) 같은 단일 경로 패턴.
- `directory/foo.py`(해당 특정 파일 제외)나 `directory/*.py`(`directory`에 있는 모든 Python 파일 제외) 같은 상대 패턴. 이 경로들은 프로젝트 루트(예: `pyproject.toml`이 있는 디렉터리)를 기준으로 한다는 점에 유의하세요.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    exclude = ["generated"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    exclude = ["generated"]
    ```

---

#### [`explicit-preview-rules`](#lint_explicit-preview-rules) {: #lint_explicit-preview-rules }
<span id="explicit-preview-rules"></span>

미리 보기 규칙을 선택할 때 정확한 코드를 요구할지 여부입니다. 활성화하면 미리 보기 규칙이 접두사로는 선택되지 않으며, 규칙을 활성화하려면 각 미리 보기 규칙의 전체 코드가 필요합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Require explicit selection of preview rules.
    explicit-preview-rules = true
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Require explicit selection of preview rules.
    explicit-preview-rules = true
    ```

---

#### [`extend-fixable`](#lint_extend-fixable) {: #lint_extend-fixable }
<span id="extend-fixable"></span>

[`fixable`](#lint_fixable)로 지정한 항목에 더해 수정 가능한 것으로 간주할 규칙 코드 또는 접두사의 목록입니다.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Enable fix for flake8-bugbear (`B`), on top of any rules specified by `fixable`.
    extend-fixable = ["B"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Enable fix for flake8-bugbear (`B`), on top of any rules specified by `fixable`.
    extend-fixable = ["B"]
    ```

---

#### [`extend-ignore`](#lint_extend-ignore) {: #lint_extend-ignore }
<span id="extend-ignore"></span>

!!! warning "Deprecated"
    이 옵션은 사용 중단되었습니다. `extend-ignore` 옵션은 이제 [`ignore`](#lint_ignore)와 서로 바꿔 쓸 수 있습니다. 대신 [`ignore`](#lint_ignore) 옵션을 사용하도록 구성을 업데이트하세요.

`ignore`로 지정한 항목에 더해 무시할 규칙 코드 또는 접두사의 목록입니다.

이 옵션은 이제 [`ignore`](#lint_ignore)와 서로 바꿔 쓸 수 있으므로 사용 중단되었습니다. 이전 버전의 Ruff에서는 (최상위 [`extend`](https://docs.astral.sh/ruff/settings/#extend) 설정을 통한) 구성 상속을 사용할 때 `ignore`가 무시 규칙 집합을 *대체*한 반면, `extend-ignore`는 상속된 집합에 *추가*했습니다. 이제 Ruff는 `ignore`와 `extend-ignore`를 하나의 집합으로 병합하므로 이 구분은 더 이상 적용되지 않습니다. 대신 [`ignore`](#lint_ignore)를 사용하세요.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Skip unused variable rules (`F841`).
    extend-ignore = ["F841"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Skip unused variable rules (`F841`).
    extend-ignore = ["F841"]
    ```

---

#### [`extend-per-file-ignores`](#lint_extend-per-file-ignores) {: #lint_extend-per-file-ignores }
<span id="extend-per-file-ignores"></span>

[`per-file-ignores`](#lint_per-file-ignores)로 제외한 규칙에 더해, 파일 패턴을 제외할 규칙 코드 또는 접두사에 대응시키는 매핑의 목록입니다.

**기본값**: `{}`

**타입**: `dict[str, list[RuleSelector]]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.extend-per-file-ignores]
    # Also ignore `E402` in all `__init__.py` files.
    "__init__.py" = ["E402"]
    ```
=== "ruff.toml"

    ```toml
    [lint.extend-per-file-ignores]
    # Also ignore `E402` in all `__init__.py` files.
    "__init__.py" = ["E402"]
    ```

---

#### [`extend-safe-fixes`](#lint_extend-safe-fixes) {: #lint_extend-safe-fixes }
<span id="extend-safe-fixes"></span>

안전하지 않은 수정을 안전한 것으로 간주할 규칙 코드 또는 접두사의 목록입니다.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Allow applying all unsafe fixes in the `E` rules and `F401` without the `--unsafe-fixes` flag
    extend-safe-fixes = ["E", "F401"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Allow applying all unsafe fixes in the `E` rules and `F401` without the `--unsafe-fixes` flag
    extend-safe-fixes = ["E", "F401"]
    ```

---

#### [`extend-select`](#lint_extend-select) {: #lint_extend-select }
<span id="extend-select"></span>

[`select`](#lint_select)로 지정한 항목에 더해 활성화할 규칙 코드 또는 접두사의 목록입니다.

지정하면 기본 규칙 집합을 *대체*하는 [`select`](#lint_select)와 달리, `extend-select`는 이미 활성화된 규칙에 *추가*합니다. 따라서 기본 규칙을 일일이 나열하지 않고 그 위에 추가 규칙을 활성화하려는 경우에는 `extend-select`가 더 적합합니다.

예를 들어 기본 규칙에 더해 flake8-bugbear를 활성화하려면 다음과 같이 합니다.

```toml
[tool.ruff.lint]
# Adds flake8-bugbear on top of the default rules.
extend-select = ["B"]
```

대신 `select = ["B"]`를 사용하면 기본 규칙을 *대체*하여 flake8-bugbear만 활성화됩니다.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # On top of the default `select`, enable flake8-bugbear (`B`) and flake8-quotes (`Q`).
    extend-select = ["B", "Q"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # On top of the default `select`, enable flake8-bugbear (`B`) and flake8-quotes (`Q`).
    extend-select = ["B", "Q"]
    ```

---

#### [`extend-unsafe-fixes`](#lint_extend-unsafe-fixes) {: #lint_extend-unsafe-fixes }
<span id="extend-unsafe-fixes"></span>

안전한 수정을 안전하지 않은 것으로 간주할 규칙 코드 또는 접두사의 목록입니다.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Require the `--unsafe-fixes` flag when fixing the `E` rules and `F401`
    extend-unsafe-fixes = ["E", "F401"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Require the `--unsafe-fixes` flag when fixing the `E` rules and `F401`
    extend-unsafe-fixes = ["E", "F401"]
    ```

---

#### [`external`](#lint_external) {: #lint_external }
<span id="external"></span>

Ruff가 지원하지 않지만 `# noqa` 지시문의 유효성을 검사할 때 등에 보존해야 하는 규칙 코드 또는 접두사의 목록입니다. Ruff가 아직 구현하지 않은 플러그인을 다루는 `# noqa` 지시문을 유지할 때 유용합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Avoiding flagging (and removing) any codes starting with `V` from any
    # `# noqa` directives, despite Ruff's lack of support for `vulture`.
    external = ["V"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Avoiding flagging (and removing) any codes starting with `V` from any
    # `# noqa` directives, despite Ruff's lack of support for `vulture`.
    external = ["V"]
    ```

---

#### [`fixable`](#lint_fixable) {: #lint_fixable }
<span id="fixable"></span>

수정 가능한 것으로 간주할 규칙 코드 또는 접두사의 목록입니다. 기본적으로 모든 규칙이 수정 가능한 것으로 간주됩니다.

**기본값**: `["ALL"]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Only allow fix behavior for `E` and `F` rules.
    fixable = ["E", "F"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Only allow fix behavior for `E` and `F` rules.
    fixable = ["E", "F"]
    ```

---

#### [`future-annotations`](#lint_future-annotations) {: #lint_future-annotations }
<span id="future-annotations"></span>

수정을 단순화하거나 새로운 진단을 활성화할 수 있는 경우 규칙이 `from __future__ import annotations`를 추가하도록 허용할지 여부입니다.

예를 들어 `__future__` 어노테이션이 활성화되면 `TC001`, `TC002`, `TC003`은 더 많은 임포트를 `TYPE_CHECKING` 블록으로 옮길 수 있습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Enable `from __future__ import annotations` imports
    future-annotations = true
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Enable `from __future__ import annotations` imports
    future-annotations = true
    ```

---

#### [`ignore`](#lint_ignore) {: #lint_ignore }
<span id="ignore"></span>

무시할 규칙 코드 또는 접두사의 목록입니다. 접두사는 정확한 규칙(`F841` 등), 전체 그룹(`F` 등) 또는 그 사이의 무엇이든 지정할 수 있습니다.

(각각 `select`와 `ignore`를 통해) 활성화된 규칙과 비활성화된 규칙이 충돌할 때는 더 구체적인 접두사가 덜 구체적인 접두사를 재정의합니다. 같은 접두사가 양쪽에 모두 나타나면 `ignore`가 `select`보다 우선합니다.

미리 보기에서는 규칙 코드와 린터 그룹 접두사에 더해 `correctness`와 `suspicious` 같은 범주도 사용할 수 있습니다.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Skip unused variable rules (`F841`).
    ignore = ["F841"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Skip unused variable rules (`F841`).
    ignore = ["F841"]
    ```

---

#### [`ignore-init-module-imports`](#lint_ignore-init-module-imports) {: #lint_ignore-init-module-imports }
<span id="ignore-init-module-imports"></span>

!!! warning "Deprecated"
    이 옵션은 0.4.4에서 사용 중단되었습니다. 이제 F401이 `__init__.py`의 사용하지 않는 임포트에 대해 적절한 수정을 권장하므로(현재 미리 보기 모드) `ignore-init-module-imports`는 향후 버전에서 제거될 예정입니다. 자세한 내용은 문서를 참고하고 구성을 업데이트하세요.

`__init__.py` 파일에서 사용하지 않는 임포트를 자동으로 제거하지 않습니다. 이러한 임포트는 여전히 표시되지만, 임포트를 모듈의 `__all__` 심볼에 추가하거나 중복 별칭(예: `import os as os`)으로 다시 내보내라고 제안하는 전용 메시지가 함께 표시됩니다.

이 옵션은 기본적으로 활성화되어 있지만, 안전하지 않은 수정을 통해 임포트를 제거하도록 선택할 수 있습니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    ignore-init-module-imports = false
    ```
=== "ruff.toml"

    ```toml
    [lint]
    ignore-init-module-imports = false
    ```

---

#### [`logger-objects`](#lint_logger-objects) {: #lint_logger-objects }
<span id="logger-objects"></span>

`logging.Logger` 객체와 동등하게 취급해야 하는 객체의 목록입니다.

공통 모듈에서 `logging.Logger` 객체를 다시 내보내는 프로젝트에서 올바른 진단을 보장하는 데(예: `logging`의 사용 중단 사항과 기타 모범 사례를 식별하는 데) 유용합니다.

예를 들어 다음과 같은 내용의 `logging_setup.py` 모듈이 있다고 합시다.
```python
import logging

logger = logging.getLogger(__name__)
```

`"logging_setup.logger"`를 `logger-objects`에 추가하면 다른 모듈에서 임포트할 때(예: `from logging_setup import logger`) `logging_setup.logger`가 `logging.Logger` 객체로 취급됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    logger-objects = ["logging_setup.logger"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    logger-objects = ["logging_setup.logger"]
    ```

---

#### [`per-file-ignores`](#lint_per-file-ignores) {: #lint_per-file-ignores }
<span id="per-file-ignores"></span>

파일 패턴을, 일치하는 파일을 검사할 때 제외할 규칙 코드 또는 접두사에 대응시키는 매핑의 목록입니다. 맨 앞의 '!'는 파일 패턴을 부정합니다.

글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `{}`

**타입**: `dict[str, list[RuleSelector]]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.per-file-ignores]
    # Ignore `E402` (import violations) in all `__init__.py` files, and in `path/to/file.py`.
    "__init__.py" = ["E402"]
    "path/to/file.py" = ["E402"]
    # Ignore `D` rules everywhere except for the `src/` directory.
    "!src/**.py" = ["D"]
    # Ignore check for packages that are missing an `__init__.py` file.
    "{benchmark,scripts,.github/action-name/}/*.py" = ["INP001"]
    ```
=== "ruff.toml"

    ```toml
    [lint.per-file-ignores]
    # Ignore `E402` (import violations) in all `__init__.py` files, and in `path/to/file.py`.
    "__init__.py" = ["E402"]
    "path/to/file.py" = ["E402"]
    # Ignore `D` rules everywhere except for the `src/` directory.
    "!src/**.py" = ["D"]
    # Ignore check for packages that are missing an `__init__.py` file.
    "{benchmark,scripts,.github/action-name/}/*.py" = ["INP001"]
    ```

---

#### [`preview`](#lint_preview) {: #lint_preview }
<span id="preview"></span>

미리 보기 모드를 활성화할지 여부입니다. 미리 보기 모드가 활성화되면 Ruff는 불안정한 규칙과 수정을 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Enable preview features.
    preview = true
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Enable preview features.
    preview = true
    ```

---

#### [`select`](#lint_select) {: #lint_select }
<span id="select"></span>

활성화할 규칙 코드 또는 접두사의 목록입니다. 접두사는 정확한 규칙(`F841` 등), 전체 그룹(`F` 등) 또는 그 사이의 무엇이든 지정할 수 있습니다.

(각각 `select`와 `ignore`를 통해) 활성화된 규칙과 비활성화된 규칙이 충돌할 때는 더 구체적인 접두사가 덜 구체적인 접두사를 재정의합니다. 같은 접두사가 양쪽에 모두 나타나면 `ignore`가 `select`보다 우선합니다.

미리 보기에서는 규칙 코드와 린터 그룹 접두사에 더해 `correctness`와 `suspicious` 같은 범주도 사용할 수 있습니다.

**기본값**: [기본 규칙](default-rules.md)을 참고하세요.

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # On top of the defaults, enable flake8-bugbear (`B`) and flake8-quotes (`Q`).
    extend-select = ["B", "Q"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # On top of the defaults, enable flake8-bugbear (`B`) and flake8-quotes (`Q`).
    extend-select = ["B", "Q"]
    ```

---

#### [`task-tags`](#lint_task-tags) {: #lint_task-tags }
<span id="task-tags"></span>

인식할 작업 태그(예: "TODO", "FIXME", "XXX")의 목록입니다.

이러한 태그로 시작하는 주석은 주석 처리된 코드 감지(`ERA`)에서 무시되며, [`ignore-overlong-task-comments`](#lint_pycodestyle_ignore-overlong-task-comments)가 `true`로 설정된 경우 줄 길이 규칙(`E501`)에서도 건너뜁니다.

**기본값**: `["TODO", "FIXME", "XXX"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    task-tags = ["HACK"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    task-tags = ["HACK"]
    ```

---

#### [`typing-extensions`](#lint_typing-extensions) {: #lint_typing-extensions }
<span id="typing-extensions"></span>

심볼이 표준 `typing` 모듈에 추가되기 전의 Python 버전에서 서드 파티 `typing_extensions` 모듈로부터의 임포트를 허용할지 여부입니다.

많은 규칙이 `typing` 모듈에서 심볼을 임포트하려고 시도하지만, 이전 버전의 Python에서는 `typing_extensions`로 대체합니다. 이 옵션은 `typing_extensions`가 설치되어 있지 않은 경우에 이러한 대체 동작을 비활성화하는 데 사용할 수 있습니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Disable `typing_extensions` imports
    typing-extensions = false
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Disable `typing_extensions` imports
    typing-extensions = false
    ```

---

#### [`typing-modules`](#lint_typing-modules) {: #lint_typing-modules }
<span id="typing-modules"></span>

내보내는 항목을 `typing` 모듈의 멤버와 동등하게 취급해야 하는 모듈의 목록입니다.

호환성 모듈에서 `typing`과 `typing_extensions`의 멤버를 다시 내보내는 프로젝트에서 올바른 타입 어노테이션 추론을 보장하는 데 유용합니다. 생략하면 `typing`과 `typing_extensions` 이외의 모듈에서 임포트한 멤버는 일반 Python 객체로 취급됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    typing-modules = ["airflow.typing_compat"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    typing-modules = ["airflow.typing_compat"]
    ```

---

#### [`unfixable`](#lint_unfixable) {: #lint_unfixable }
<span id="unfixable"></span>

수정할 수 없는 것으로 간주할 규칙 코드 또는 접두사의 목록입니다.

**기본값**: `[]`

**타입**: `list[RuleSelector]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    # Disable fix for unused imports (`F401`).
    unfixable = ["F401"]
    ```
=== "ruff.toml"

    ```toml
    [lint]
    # Disable fix for unused imports (`F401`).
    unfixable = ["F401"]
    ```

---

### `lint.flake8-annotations`

`flake8-annotations` 플러그인의 옵션입니다.

#### [`allow-star-arg-any`](#lint_flake8-annotations_allow-star-arg-any) {: #lint_flake8-annotations_allow-star-arg-any }
<span id="allow-star-arg-any"></span>

동적으로 타입이 지정된 `*args`와 `**kwargs` 인수에 대해 `ANN401`을 억제할지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-annotations]
    allow-star-arg-any = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-annotations]
    allow-star-arg-any = true
    ```

---

#### [`ignore-fully-untyped`](#lint_flake8-annotations_ignore-fully-untyped) {: #lint_flake8-annotations_ignore-fully-untyped }
<span id="ignore-fully-untyped"></span>

타입이 전혀 지정되지 않은 선언에 대해 `ANN*` 규칙을 억제할지 여부입니다. 코드베이스에 타입을 점진적으로 추가하기가 쉬워집니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-annotations]
    ignore-fully-untyped = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-annotations]
    ignore-fully-untyped = true
    ```

---

#### [`mypy-init-return`](#lint_flake8-annotations_mypy-init-return) {: #lint_flake8-annotations_mypy-init-return }
<span id="mypy-init-return"></span>

하나 이상의 인수에 어노테이션이 있는 경우 `__init__`의 반환 타입 힌트 생략을 허용할지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-annotations]
    mypy-init-return = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-annotations]
    mypy-init-return = true
    ```

---

#### [`suppress-dummy-args`](#lint_flake8-annotations_suppress-dummy-args) {: #lint_flake8-annotations_suppress-dummy-args }
<span id="suppress-dummy-args"></span>

"더미" 변수 정규 표현식과 일치하는 인수(`_` 등)에 대해 `ANN000` 수준의 위반을 억제할지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-annotations]
    suppress-dummy-args = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-annotations]
    suppress-dummy-args = true
    ```

---

#### [`suppress-none-returning`](#lint_flake8-annotations_suppress-none-returning) {: #lint_flake8-annotations_suppress-none-returning }
<span id="suppress-none-returning"></span>

다음 기준 중 하나를 충족하는 함수에 대해 `ANN200` 수준의 위반을 억제할지 여부입니다.

- `return` 문이 없음.
- 명시적인 `return` 문이 모두 (명시적으로 또는 암시적으로) `None`을 반환함.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-annotations]
    suppress-none-returning = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-annotations]
    suppress-none-returning = true
    ```

---

### `lint.flake8-bandit`

`flake8-bandit` 플러그인의 옵션입니다.

#### [`allowed-markup-calls`](#lint_flake8-bandit_allowed-markup-calls) {: #lint_flake8-bandit_allowed-markup-calls }
<span id="allowed-markup-calls"></span>

결과를 [`markupsafe.Markup`](https://markupsafe.palletsprojects.com/en/stable/escaping/#markupsafe.Markup)에 안전하게 전달할 수 있는 콜러블 이름의 목록입니다.

정규화된 전체 이름(예: `clean`이 아니라 `bleach.clean`)의 목록을 받습니다.

이 설정은 다음과 같은 코드에서 거짓 양성을 피하는 데 도움이 됩니다.

```python
from bleach import clean
from markupsafe import Markup

cleaned_markup = Markup(clean(some_user_input))
```

여기서는 [`bleach.clean`](https://bleach.readthedocs.io/en/latest/clean.html)을 사용하면 보통 XSS 취약점이 없음이 보장됩니다.

권장하지는 않지만 이 설정으로 다른 종류의 호출을 허용 목록에 넣을 수도 있습니다. 예를 들어 i18n 번역 함수 호출이 있으며, 이것이 얼마나 안전한지는 구현과 번역의 감사가 얼마나 잘 이루어지는지에 달려 있습니다.

또 다른 일반적인 사용 사례는 [`xml.etree.ElementTree.tostring`](https://docs.python.org/3/library/xml.etree.elementtree.html#xml.etree.ElementTree.tostring)처럼 마크업을 생성하는 함수의 출력이나, 잠재적인 사용자 입력의 정제가 이미 내장되어 있거나 렌더링 전에 이루어져야 하는 템플릿 렌더링 엔진의 출력을 감싸는 것입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-bandit]
    allowed-markup-calls = ["bleach.clean", "my_package.sanitize"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-bandit]
    allowed-markup-calls = ["bleach.clean", "my_package.sanitize"]
    ```

---

#### [`check-typed-exception`](#lint_flake8-bandit_check-typed-exception) {: #lint_flake8-bandit_check-typed-exception }
<span id="check-typed-exception"></span>

특정 예외 타입에 대해 `try`-`except`-`pass`(`S110`)를 금지할지 여부입니다. 기본적으로 `try`-`except`-`pass`는 `Exception`과 `BaseException`에 대해서만 금지됩니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-bandit]
    check-typed-exception = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-bandit]
    check-typed-exception = true
    ```

---

#### [`extend-markup-names`](#lint_flake8-bandit_extend-markup-names) {: #lint_flake8-bandit_extend-markup-names }
<span id="extend-markup-names"></span>

[`markupsafe.Markup`](https://markupsafe.palletsprojects.com/en/stable/escaping/#markupsafe.Markup)처럼 동작하는 추가 콜러블 이름의 목록입니다.

정규화된 전체 이름(예: `literal`이 아니라 `webhelpers.html.literal`)의 목록을 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-bandit]
    extend-markup-names = ["webhelpers.html.literal", "my_package.Markup"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-bandit]
    extend-markup-names = ["webhelpers.html.literal", "my_package.Markup"]
    ```

---

#### [`hardcoded-tmp-directory`](#lint_flake8-bandit_hardcoded-tmp-directory) {: #lint_flake8-bandit_hardcoded-tmp-directory }
<span id="hardcoded-tmp-directory"></span>

임시로 간주할 디렉터리의 목록입니다(`S108` 참고).

**기본값**: `["/tmp", "/var/tmp", "/dev/shm"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-bandit]
    hardcoded-tmp-directory = ["/foo/bar"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-bandit]
    hardcoded-tmp-directory = ["/foo/bar"]
    ```

---

#### [`hardcoded-tmp-directory-extend`](#lint_flake8-bandit_hardcoded-tmp-directory-extend) {: #lint_flake8-bandit_hardcoded-tmp-directory-extend }
<span id="hardcoded-tmp-directory-extend"></span>

[`hardcoded-tmp-directory`](#lint_flake8-bandit_hardcoded-tmp-directory)로 지정한 항목에 더해 임시로 간주할 디렉터리의 목록입니다(`S108` 참고).

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-bandit]
    hardcoded-tmp-directory-extend = ["/foo/bar"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-bandit]
    hardcoded-tmp-directory-extend = ["/foo/bar"]
    ```

---

### `lint.flake8-boolean-trap`

`flake8-boolean-trap` 플러그인의 옵션

#### [`extend-allowed-calls`](#lint_flake8-boolean-trap_extend-allowed-calls) {: #lint_flake8-boolean-trap_extend-allowed-calls }
<span id="extend-allowed-calls"></span>

불리언 함정(boolean trap)을 허용할 추가 콜러블 함수입니다.

정규화된 전체 이름(예: `Field`가 아니라 `pydantic.Field`)의 목록을 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-boolean-trap]
    extend-allowed-calls = ["pydantic.Field", "django.db.models.Value"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-boolean-trap]
    extend-allowed-calls = ["pydantic.Field", "django.db.models.Value"]
    ```

---

### `lint.flake8-bugbear`

`flake8-bugbear` 플러그인의 옵션입니다.

#### [`extend-immutable-calls`](#lint_flake8-bugbear_extend-immutable-calls) {: #lint_flake8-bugbear_extend-immutable-calls }
<span id="extend-immutable-calls"></span>

`function-call-in-parameter-default` 규칙(`B008`)이나 `function-call-in-dataclass-field-default` 규칙(`RUF009`) 등을 평가할 때 "불변"으로 간주할 추가 콜러블 함수입니다.

정규화된 전체 이름(예: `Query`가 아니라 `fastapi.Query`)의 목록을 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-bugbear]
    # Allow default arguments like, e.g., `data: List[str] = fastapi.Query(None)`.
    extend-immutable-calls = ["fastapi.Depends", "fastapi.Query"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-bugbear]
    # Allow default arguments like, e.g., `data: List[str] = fastapi.Query(None)`.
    extend-immutable-calls = ["fastapi.Depends", "fastapi.Query"]
    ```

---

### `lint.flake8-builtins`

`flake8-builtins` 플러그인의 옵션입니다.

#### [`allowed-modules`](#lint_flake8-builtins_allowed-modules) {: #lint_flake8-builtins_allowed-modules }
<span id="allowed-modules"></span>

허용할 내장 모듈 이름의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-builtins]
    allowed-modules = ["secrets"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-builtins]
    allowed-modules = ["secrets"]
    ```

---

#### [`builtins-allowed-modules`](#lint_flake8-builtins_builtins-allowed-modules) {: #lint_flake8-builtins_builtins-allowed-modules }
<span id="builtins-allowed-modules"></span>

!!! warning "Deprecated"
    이 옵션은 0.10.0에서 사용 중단되었습니다. `builtins-allowed-modules`의 이름이 `allowed-modules`로 변경되었습니다. 대신 이를 사용하세요.

사용 중단: 이 옵션의 이름이 `allowed-modules`로 변경되었습니다. 대신 `allowed-modules`를 사용하세요.

허용할 내장 모듈 이름의 목록입니다.

`allowed-modules`와 `builtins-allowed-modules`가 모두 설정되면 이 옵션은 무시됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-builtins]
    builtins-allowed-modules = ["secrets"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-builtins]
    builtins-allowed-modules = ["secrets"]
    ```

---

#### [`builtins-ignorelist`](#lint_flake8-builtins_builtins-ignorelist) {: #lint_flake8-builtins_builtins-ignorelist }
<span id="builtins-ignorelist"></span>

!!! warning "Deprecated"
    이 옵션은 0.10.0에서 사용 중단되었습니다. `builtins-ignorelist`의 이름이 `ignorelist`로 변경되었습니다. 대신 이를 사용하세요.

사용 중단: 이 옵션의 이름이 `ignorelist`로 변경되었습니다. 대신 `ignorelist`를 사용하세요.

내장 이름의 무시 목록입니다.

`ignorelist`와 `builtins-ignorelist`가 모두 설정되면 이 옵션은 무시됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-builtins]
    builtins-ignorelist = ["id"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-builtins]
    builtins-ignorelist = ["id"]
    ```

---

#### [`builtins-strict-checking`](#lint_flake8-builtins_builtins-strict-checking) {: #lint_flake8-builtins_builtins-strict-checking }
<span id="builtins-strict-checking"></span>

!!! warning "Deprecated"
    이 옵션은 0.10.0에서 사용 중단되었습니다. `builtins-strict-checking`의 이름이 `strict-checking`으로 변경되었습니다. 대신 이를 사용하세요.

사용 중단: 이 옵션의 이름이 `strict-checking`으로 변경되었습니다. 대신 `strict-checking`을 사용하세요.

전체 모듈 경로 대신 모듈 이름을 비교합니다.

`strict-checking`과 `builtins-strict-checking`이 모두 설정되면 이 옵션은 무시됩니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-builtins]
    builtins-strict-checking = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-builtins]
    builtins-strict-checking = true
    ```

---

#### [`ignorelist`](#lint_flake8-builtins_ignorelist) {: #lint_flake8-builtins_ignorelist }
<span id="ignorelist"></span>

내장 이름의 무시 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-builtins]
    ignorelist = ["id"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-builtins]
    ignorelist = ["id"]
    ```

---

#### [`strict-checking`](#lint_flake8-builtins_strict-checking) {: #lint_flake8-builtins_strict-checking }
<span id="strict-checking"></span>

전체 모듈 경로 대신 모듈 이름을 비교합니다.

[`A005` - `stdlib-module-shadowing`](https://docs.astral.sh/ruff/rules/stdlib-module-shadowing/)에서 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-builtins]
    strict-checking = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-builtins]
    strict-checking = true
    ```

---

### `lint.flake8-comprehensions`

`flake8-comprehensions` 플러그인의 옵션입니다.

#### [`allow-dict-calls-with-keyword-arguments`](#lint_flake8-comprehensions_allow-dict-calls-with-keyword-arguments) {: #lint_flake8-comprehensions_allow-dict-calls-with-keyword-arguments }
<span id="allow-dict-calls-with-keyword-arguments"></span>

키워드 인수를 사용하는 `dict` 호출(예: `dict(a=1, b=2)`)을 허용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-comprehensions]
    allow-dict-calls-with-keyword-arguments = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-comprehensions]
    allow-dict-calls-with-keyword-arguments = true
    ```

---

### `lint.flake8-copyright`

`flake8-copyright` 플러그인의 옵션입니다.

#### [`author`](#lint_flake8-copyright_author) {: #lint_flake8-copyright_author }
<span id="author"></span>

저작권 고지에 강제할 저작자입니다. 지정하면 저작권 고지 바로 뒤에 저작자가 있어야 합니다.

**기본값**: `null`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-copyright]
    author = "Ruff"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-copyright]
    author = "Ruff"
    ```

---

#### [`min-file-size`](#lint_flake8-copyright_min-file-size) {: #lint_flake8-copyright_min-file-size }
<span id="min-file-size"></span>

저작권 고지를 강제하는 데 필요한 최소 파일 크기(바이트)입니다. 기본적으로 모든 파일의 유효성을 검사합니다.

**기본값**: `0`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-copyright]
    # Avoid enforcing a header on files smaller than 1024 bytes.
    min-file-size = 1024
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-copyright]
    # Avoid enforcing a header on files smaller than 1024 bytes.
    min-file-size = 1024
    ```

---

#### [`notice-rgx`](#lint_flake8-copyright_notice-rgx) {: #lint_flake8-copyright_notice-rgx }
<span id="notice-rgx"></span>

저작권 고지와 일치시키는 데 사용하는 정규 표현식으로, [`regex`](https://docs.rs/regex/latest/regex/) 크레이트로 컴파일됩니다. 기본값은 `(?i)Copyright\s+((?:\(C\)|©)\s+)?\d{4}((-|,\s)\d{4})*`이며 다음과 일치합니다.

- `Copyright 2023`
- `Copyright (C) 2023`
- `Copyright 2021-2023`
- `Copyright (C) 2021-2023`
- `Copyright (C) 2021, 2023`

**기본값**: `"(?i)Copyright\s+((?:\(C\)|©)\s+)?\d{4}((-|,\s)\d{4})*"`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-copyright]
    notice-rgx = "(?i)Copyright \\(C\\) \\d{4}"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-copyright]
    notice-rgx = "(?i)Copyright \\(C\\) \\d{4}"
    ```

---

### `lint.flake8-errmsg`

`flake8-errmsg` 플러그인의 옵션입니다.

#### [`max-string-length`](#lint_flake8-errmsg_max-string-length) {: #lint_flake8-errmsg_max-string-length }
<span id="max-string-length"></span>

예외 메시지에 있는 문자열 리터럴의 최대 길이입니다.

**기본값**: `0`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-errmsg]
    max-string-length = 20
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-errmsg]
    max-string-length = 20
    ```

---

### `lint.flake8-gettext`

`flake8-gettext` 플러그인의 옵션입니다.

#### [`extend-function-names`](#lint_flake8-gettext_extend-function-names) {: #lint_flake8-gettext_extend-function-names }
<span id="extend-function-names"></span>

[`function-names`](#lint_flake8-gettext_function-names)에 포함된 항목에 더해 국제화 호출로 간주할 추가 함수 이름입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-gettext]
    extend-function-names = ["ugettetxt"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-gettext]
    extend-function-names = ["ugettetxt"]
    ```

---

#### [`function-names`](#lint_flake8-gettext_function-names) {: #lint_flake8-gettext_function-names }
<span id="function-names"></span>

국제화 호출로 간주할 함수 이름입니다.

**기본값**: `["_", "gettext", "ngettext"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-gettext]
    function-names = ["_", "gettext", "ngettext", "ugettetxt"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-gettext]
    function-names = ["_", "gettext", "ngettext", "ugettetxt"]
    ```

---

### `lint.flake8-implicit-str-concat`

`flake8-implicit-str-concat` 플러그인의 옵션

#### [`allow-multiline`](#lint_flake8-implicit-str-concat_allow-multiline) {: #lint_flake8-implicit-str-concat_allow-multiline }
<span id="allow-multiline"></span>

여러 줄 문자열에 대해 암시적 문자열 연결을 허용할지 여부입니다. 기본적으로 여러 줄 문자열의 암시적 연결은 허용됩니다(단, 역슬래시로 구분된 연속 줄은 금지됩니다).

`allow-multiline = false`로 설정하면 `explicit-string-concatenation`(`ISC003`) 규칙이 자동으로 비활성화됩니다. 그렇지 않으면 암시적 여러 줄 문자열 연결과 명시적 여러 줄 문자열 연결이 모두 위반으로 간주되어 린터를 준수하는 여러 줄 문자열을 작성할 수 없게 됩니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-implicit-str-concat]
    allow-multiline = false
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-implicit-str-concat]
    allow-multiline = false
    ```

---

### `lint.flake8-import-conventions`

`flake8-import-conventions` 플러그인의 옵션

#### [`aliases`](#lint_flake8-import-conventions_aliases) {: #lint_flake8-import-conventions_aliases }
<span id="aliases"></span>

임포트의 관례적인 별칭입니다. 이 별칭은 [`extend-aliases`](#lint_flake8-import-conventions_extend-aliases) 옵션으로 확장할 수 있습니다.

**기본값**: `{"altair": "alt", "datetime": "dt", "matplotlib": "mpl", "matplotlib.pyplot": "plt", "networkx": "nx", "numpy": "np", "numpy.typing": "npt", "pandas": "pd", "seaborn": "sns", "tensorflow": "tf", "tkinter":  "tk", "holoviews": "hv", "panel": "pn", "plotly.express": "px", "polars": "pl", "pyarrow": "pa", "xml.etree.ElementTree": "ET"}`

**타입**: `dict[str, str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-import-conventions.aliases]
    # Declare the default aliases.
    altair = "alt"
    datetime = "dt"
    matplotlib = "mpl"
    "matplotlib.pyplot" = "plt"
    networkx = "nx"
    numpy = "np"
    "numpy.typing" = "npt"
    pandas = "pd"
    seaborn = "sns"
    tensorflow = "tf"
    tkinter = "tk"
    holoviews = "hv"
    panel = "pn"
    "plotly.express" = "px"
    polars = "pl"
    pyarrow = "pa"
    "xml.etree.ElementTree" = "ET"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-import-conventions.aliases]
    # Declare the default aliases.
    altair = "alt"
    datetime = "dt"
    matplotlib = "mpl"
    "matplotlib.pyplot" = "plt"
    networkx = "nx"
    numpy = "np"
    "numpy.typing" = "npt"
    pandas = "pd"
    seaborn = "sns"
    tensorflow = "tf"
    tkinter = "tk"
    holoviews = "hv"
    panel = "pn"
    "plotly.express" = "px"
    polars = "pl"
    pyarrow = "pa"
    "xml.etree.ElementTree" = "ET"
    ```

---

#### [`banned-aliases`](#lint_flake8-import-conventions_banned-aliases) {: #lint_flake8-import-conventions_banned-aliases }
<span id="banned-aliases"></span>

모듈을 금지된 임포트 별칭에 대응시키는 매핑입니다.

**기본값**: `{}`

**타입**: `dict[str, list[str]]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-import-conventions.banned-aliases]
    # Declare the banned aliases.
    "tensorflow.keras.backend" = ["K"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-import-conventions.banned-aliases]
    # Declare the banned aliases.
    "tensorflow.keras.backend" = ["K"]
    ```

---

#### [`banned-from`](#lint_flake8-import-conventions_banned-from) {: #lint_flake8-import-conventions_banned-from }
<span id="banned-from"></span>

`from ... import ...` 구문으로 임포트해서는 안 되는 모듈의 목록입니다.

예를 들어 `banned-from = ["pandas"]`이면 `from pandas import DataFrame`은 금지되지만 `import pandas`는 허용됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-import-conventions]
    # Declare the banned `from` imports.
    banned-from = ["typing"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-import-conventions]
    # Declare the banned `from` imports.
    banned-from = ["typing"]
    ```

---

#### [`extend-aliases`](#lint_flake8-import-conventions_extend-aliases) {: #lint_flake8-import-conventions_extend-aliases }
<span id="extend-aliases"></span>

모듈을 관례적인 임포트 별칭에 대응시키는 매핑입니다. 이 별칭은 [`aliases`](#lint_flake8-import-conventions_aliases) 매핑에 추가되며, 두 설정이 겹치면 기존 `aliases`를 재정의합니다.

**기본값**: `{}`

**타입**: `dict[str, str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-import-conventions.extend-aliases]
    # Declare a custom alias for the `dask` module.
    "dask.dataframe" = "dd"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-import-conventions.extend-aliases]
    # Declare a custom alias for the `dask` module.
    "dask.dataframe" = "dd"
    ```

---

### `lint.flake8-pytest-style`

`flake8-pytest-style` 플러그인의 옵션

#### [`fixture-parentheses`](#lint_flake8-pytest-style_fixture-parentheses) {: #lint_flake8-pytest-style_fixture-parentheses }
<span id="fixture-parentheses"></span>

매개변수가 없는 `@pytest.fixture()`에 괄호가 있어야 하는지 지정하는 불리언 플래그입니다. 이 옵션을 `false`(기본값)로 설정하면 `@pytest.fixture`가 유효하고 `@pytest.fixture()`는 유효하지 않습니다. `true`로 설정하면 `@pytest.fixture()`가 유효하고 `@pytest.fixture`는 유효하지 않습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    fixture-parentheses = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    fixture-parentheses = true
    ```

---

#### [`mark-parentheses`](#lint_flake8-pytest-style_mark-parentheses) {: #lint_flake8-pytest-style_mark-parentheses }
<span id="mark-parentheses"></span>

매개변수가 없는 `@pytest.mark.foo()`에 괄호가 있어야 하는지 지정하는 불리언 플래그입니다. 이 옵션을 `false`(기본값)로 설정하면 `@pytest.mark.foo`가 유효하고 `@pytest.mark.foo()`는 유효하지 않습니다. `true`로 설정하면 `@pytest.mark.foo()`가 유효하고 `@pytest.mark.foo`는 유효하지 않습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    mark-parentheses = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    mark-parentheses = true
    ```

---

#### [`parametrize-names-type`](#lint_flake8-pytest-style_parametrize-names-type) {: #lint_flake8-pytest-style_parametrize-names-type }
<span id="parametrize-names-type"></span>

`@pytest.mark.parametrize`에서 여러 인수 이름에 기대하는 타입입니다. 다음 값이 지원됩니다.

- `csv`: 쉼표로 구분된 목록. 예: `@pytest.mark.parametrize("name1,name2", ...)`
- `tuple`(기본값): 예: `@pytest.mark.parametrize(("name1", "name2"), ...)`
- `list`: 예: `@pytest.mark.parametrize(["name1", "name2"], ...)`

**기본값**: `tuple`

**타입**: `"csv" | "tuple" | "list"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    parametrize-names-type = "list"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    parametrize-names-type = "list"
    ```

---

#### [`parametrize-values-row-type`](#lint_flake8-pytest-style_parametrize-values-row-type) {: #lint_flake8-pytest-style_parametrize-values-row-type }
<span id="parametrize-values-row-type"></span>

매개변수가 여러 개인 경우 `@pytest.mark.parametrize`에서 각 값 행에 기대하는 타입입니다. 다음 값이 지원됩니다.

- `tuple`(기본값): 예: `@pytest.mark.parametrize(("name1", "name2"), [(1, 2), (3, 4)])`
- `list`: 예: `@pytest.mark.parametrize(("name1", "name2"), [[1, 2], [3, 4]])`

**기본값**: `tuple`

**타입**: `"tuple" | "list"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    parametrize-values-row-type = "list"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    parametrize-values-row-type = "list"
    ```

---

#### [`parametrize-values-type`](#lint_flake8-pytest-style_parametrize-values-type) {: #lint_flake8-pytest-style_parametrize-values-type }
<span id="parametrize-values-type"></span>

`@pytest.mark.parametrize`에서 값 행의 목록에 기대하는 타입입니다. 다음 값이 지원됩니다.

- `tuple`: 예: `@pytest.mark.parametrize("name", (1, 2, 3))`
- `list`(기본값): 예: `@pytest.mark.parametrize("name", [1, 2, 3])`

**기본값**: `list`

**타입**: `"tuple" | "list"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    parametrize-values-type = "tuple"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    parametrize-values-type = "tuple"
    ```

---

#### [`raises-extend-require-match-for`](#lint_flake8-pytest-style_raises-extend-require-match-for) {: #lint_flake8-pytest-style_raises-extend-require-match-for }
<span id="raises-extend-require-match-for"></span>

`pytest.raises()` 호출에서 match= 매개변수가 필요한 추가 예외 이름의 목록입니다. match= 매개변수가 필요한 예외의 기본 목록을 확장합니다. 전체 목록을 지정하지 않고 match= 매개변수가 필요한 예외의 기본 목록을 확장하려는 경우에 유용합니다. 이 옵션은 기본 목록에서 어떤 예외도 제거하지 않는다는 점에 유의하세요.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    raises-extend-require-match-for = ["requests.RequestException"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    raises-extend-require-match-for = ["requests.RequestException"]
    ```

---

#### [`raises-require-match-for`](#lint_flake8-pytest-style_raises-require-match-for) {: #lint_flake8-pytest-style_raises-require-match-for }
<span id="raises-require-match-for"></span>

`pytest.raises()` 호출에서 match= 매개변수가 필요한 예외 이름의 목록입니다.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `["BaseException", "Exception", "ValueError", "OSError", "IOError", "EnvironmentError", "socket.error"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    raises-require-match-for = ["requests.RequestException"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    raises-require-match-for = ["requests.RequestException"]
    ```

---

#### [`warns-extend-require-match-for`](#lint_flake8-pytest-style_warns-extend-require-match-for) {: #lint_flake8-pytest-style_warns-extend-require-match-for }
<span id="warns-extend-require-match-for"></span>

`pytest.warns()` 호출에서 match= 매개변수가 필요한 추가 경고 이름의 목록입니다. match= 매개변수가 필요한 경고의 기본 목록을 확장합니다.

이 옵션은 전체 목록을 지정하지 않고 match= 매개변수가 필요한 경고의 기본 목록을 확장하려는 경우에 유용합니다.

이 옵션은 기본 목록에서 어떤 경고도 제거하지 않는다는 점에 유의하세요.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    warns-extend-require-match-for = ["requests.RequestsWarning"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    warns-extend-require-match-for = ["requests.RequestsWarning"]
    ```

---

#### [`warns-require-match-for`](#lint_flake8-pytest-style_warns-require-match-for) {: #lint_flake8-pytest-style_warns-require-match-for }
<span id="warns-require-match-for"></span>

`pytest.warns()` 호출에서 match= 매개변수가 필요한 경고 이름의 목록입니다.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `["Warning", "UserWarning", "DeprecationWarning"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-pytest-style]
    warns-require-match-for = ["requests.RequestsWarning"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-pytest-style]
    warns-require-match-for = ["requests.RequestsWarning"]
    ```

---

### `lint.flake8-quotes`

`flake8-quotes` 플러그인의 옵션입니다.

#### [`avoid-escape`](#lint_flake8-quotes_avoid-escape) {: #lint_flake8-quotes_avoid-escape }
<span id="avoid-escape"></span>

[PEP 8](https://peps.python.org/pep-0008/#string-quotes)에 따라, 문자열에 작은따옴표가 포함된 경우 작은따옴표 사용을 피하거나 큰따옴표에 대해 그 반대로 할지 여부입니다. 문자열 안의 따옴표를 이스케이프할 필요를 최소화합니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-quotes]
    # Don't bother trying to avoid escapes.
    avoid-escape = false
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-quotes]
    # Don't bother trying to avoid escapes.
    avoid-escape = false
    ```

---

#### [`docstring-quotes`](#lint_flake8-quotes_docstring-quotes) {: #lint_flake8-quotes_docstring-quotes }
<span id="docstring-quotes"></span>

독스트링에 선호할 따옴표 스타일입니다("single" 또는 "double").

포매터는 독스트링 문자열에 큰따옴표를 강제하므로, 포매터를 사용할 때는 "double"만 호환됩니다.

**기본값**: `"double"`

**타입**: `"single" | "double"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-quotes]
    docstring-quotes = "single"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-quotes]
    docstring-quotes = "single"
    ```

---

#### [`inline-quotes`](#lint_flake8-quotes_inline-quotes) {: #lint_flake8-quotes_inline-quotes }
<span id="inline-quotes"></span>

인라인 문자열에 선호할 따옴표 스타일입니다("single" 또는 "double").

포매터를 사용할 때는 [`format.quote-style`](#format_quote-style)이 같은 선호 따옴표 스타일로 설정되어 있는지 확인하세요.

**기본값**: `"double"`

**타입**: `"single" | "double"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-quotes]
    inline-quotes = "single"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-quotes]
    inline-quotes = "single"
    ```

---

#### [`multiline-quotes`](#lint_flake8-quotes_multiline-quotes) {: #lint_flake8-quotes_multiline-quotes }
<span id="multiline-quotes"></span>

여러 줄 문자열에 선호할 따옴표 스타일입니다("single" 또는 "double").

포매터는 여러 줄 문자열에 큰따옴표를 강제하므로, 포매터를 사용할 때는 "double"만 호환됩니다.

**기본값**: `"double"`

**타입**: `"single" | "double"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-quotes]
    multiline-quotes = "single"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-quotes]
    multiline-quotes = "single"
    ```

---

### `lint.flake8-self`

`flake8_self` 플러그인의 옵션입니다.

#### [`extend-ignore-names`](#lint_flake8-self_extend-ignore-names) {: #lint_flake8-self_extend-ignore-names }
<span id="extend-ignore-names"></span>

[`ignore-names`](#lint_flake8-self_ignore-names)에 포함된 항목에 더해 `flake8-self` 위반을 검사할 때 무시할 추가 이름입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-self]
    extend-ignore-names = ["_base_manager", "_default_manager",  "_meta"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-self]
    extend-ignore-names = ["_base_manager", "_default_manager",  "_meta"]
    ```

---

#### [`ignore-names`](#lint_flake8-self_ignore-names) {: #lint_flake8-self_ignore-names }
<span id="ignore-names"></span>

`flake8-self` 위반을 검사할 때 무시할 이름의 목록입니다.

**기본값**: `["_make", "_asdict", "_replace", "_fields", "_field_defaults", "_name_", "_value_"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-self]
    ignore-names = ["_new"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-self]
    ignore-names = ["_new"]
    ```

---

### `lint.flake8-tidy-imports`

`flake8-tidy-imports` 플러그인의 옵션

#### [`ban-lazy`](#lint_flake8-tidy-imports_ban-lazy) {: #lint_flake8-tidy-imports_ban-lazy }
<span id="ban-lazy"></span>

지연 임포트할 수 없는 특정 모듈입니다. `"all"`로 지정하면 선택자에서 제외된 모듈을 뺀 모든 지연 임포트를 금지합니다. 이 규칙은 Python 3.15 이상을 대상으로 할 때만 적용됩니다.

**기본값**: `[]`

**타입**: `"all" | list[str] | { include = "all" | list[str], exclude = list[str] }`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-tidy-imports]
    # Forbid lazy imports for specific modules.
    ban-lazy = ["sitecustomize"]

    # Forbid lazy imports by default, while allowing specific exceptions.
    ban-lazy = { include = "all", exclude = ["typing"] }
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-tidy-imports]
    # Forbid lazy imports for specific modules.
    ban-lazy = ["sitecustomize"]

    # Forbid lazy imports by default, while allowing specific exceptions.
    ban-lazy = { include = "all", exclude = ["typing"] }
    ```

---

#### [`ban-relative-imports`](#lint_flake8-tidy-imports_ban-relative-imports) {: #lint_flake8-tidy-imports_ban-relative-imports }
<span id="ban-relative-imports"></span>

모든 상대 임포트를 금지할지(`"all"`), 부모 모듈이나 그 상위로 확장되는 임포트만 금지할지(`"parents"`) 여부입니다.

**기본값**: `"parents"`

**타입**: `"parents" | "all"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-tidy-imports]
    # Disallow all relative imports.
    ban-relative-imports = "all"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-tidy-imports]
    # Disallow all relative imports.
    ban-relative-imports = "all"
    ```

---

#### [`banned-api`](#lint_flake8-tidy-imports_banned-api) {: #lint_flake8-tidy-imports_banned-api }
<span id="banned-api"></span>

임포트하거나 접근할 수 없는 특정 모듈 또는 모듈 멤버입니다. [`extend-banned-api`](#lint_flake8-tidy-imports_extend-banned-api) 옵션으로 확장할 수 있습니다.

이 규칙은 우발적인 사용을 표시하기 위한 것일 뿐이며, `eval`이나 `importlib`로 우회할 수 있다는 점에 유의하세요.

**기본값**: `{}`

**타입**: `dict[str, { "msg": str }]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-tidy-imports.banned-api]
    "cgi".msg = "The cgi module is deprecated, see https://peps.python.org/pep-0594/#cgi."
    "typing.TypedDict".msg = "Use typing_extensions.TypedDict instead."
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-tidy-imports.banned-api]
    "cgi".msg = "The cgi module is deprecated, see https://peps.python.org/pep-0594/#cgi."
    "typing.TypedDict".msg = "Use typing_extensions.TypedDict instead."
    ```

---

#### [`banned-module-level-imports`](#lint_flake8-tidy-imports_banned-module-level-imports) {: #lint_flake8-tidy-imports_banned-module-level-imports }
<span id="banned-module-level-imports"></span>

모듈 수준에서 임포트해서는 안 되며 대신 지연 임포트해야 하는(예: 함수 정의, `if TYPE_CHECKING:` 블록 또는 그 밖의 중첩된 컨텍스트 안에서) 특정 모듈의 목록입니다. `banned-module-level-imports`가 활성화된 경우 `import-outside-top-level` 규칙에도 영향을 줍니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-tidy-imports]
    # Ban certain modules from being imported at module level, instead requiring
    # that they're imported lazily (e.g., within a function definition).
    banned-module-level-imports = ["torch", "tensorflow"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-tidy-imports]
    # Ban certain modules from being imported at module level, instead requiring
    # that they're imported lazily (e.g., within a function definition).
    banned-module-level-imports = ["torch", "tensorflow"]
    ```

---

#### [`extend-banned-api`](#lint_flake8-tidy-imports_extend-banned-api) {: #lint_flake8-tidy-imports_extend-banned-api }
<span id="extend-banned-api"></span>

임포트하거나 접근할 수 없는 추가 모듈 또는 모듈 멤버입니다. 이 항목은 [`banned-api`](#lint_flake8-tidy-imports_banned-api) 매핑에 추가되며, 두 설정이 겹치면 기존 항목을 재정의합니다.

**기본값**: `{}`

**타입**: `dict[str, { "msg": str }]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-tidy-imports.extend-banned-api]
    "typing.TypedDict".msg = "Use typing_extensions.TypedDict instead."
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-tidy-imports.extend-banned-api]
    "typing.TypedDict".msg = "Use typing_extensions.TypedDict instead."
    ```

---

#### [`require-lazy`](#lint_flake8-tidy-imports_require-lazy) {: #lint_flake8-tidy-imports_require-lazy }
<span id="require-lazy"></span>

`lazy import`가 허용되는 컨텍스트에서 반드시 지연 임포트해야 하는 특정 모듈입니다. `"all"`로 지정하면 지연으로 변환할 수 있는 모든 임포트에 `lazy` 키워드를 사용하도록 요구합니다. Ruff는 함수, 클래스, `try`/`except` 블록, `__future__` 임포트, `from ... import *` 문처럼 `lazy import`가 유효하지 않은 컨텍스트를 무시합니다. 이 규칙은 Python 3.15 이상을 대상으로 할 때만 적용됩니다.

**기본값**: `[]`

**타입**: `"all" | list[str] | { include = "all" | list[str], exclude = list[str] }`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-tidy-imports]
    # Require lazy imports for specific modules.
    require-lazy = ["typing", "foo"]

    # Require lazy imports by default, except for modules with import-time side effects.
    require-lazy = { include = "all", exclude = ["sitecustomize"] }
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-tidy-imports]
    # Require lazy imports for specific modules.
    require-lazy = ["typing", "foo"]

    # Require lazy imports by default, except for modules with import-time side effects.
    require-lazy = { include = "all", exclude = ["sitecustomize"] }
    ```

---

### `lint.flake8-type-checking`

`flake8-type-checking` 플러그인의 옵션

#### [`exempt-modules`](#lint_flake8-type-checking_exempt-modules) {: #lint_flake8-type-checking_exempt-modules }
<span id="exempt-modules"></span>

특정 모듈을 타입 검사 블록으로 옮겨야 하는 대상에서 제외합니다.

**기본값**: `["typing"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-type-checking]
    exempt-modules = ["typing", "typing_extensions"]
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-type-checking]
    exempt-modules = ["typing", "typing_extensions"]
    ```

---

#### [`quote-annotations`](#lint_flake8-type-checking_quote-annotations) {: #lint_flake8-type-checking_quote-annotations }
<span id="quote-annotations"></span>

타입 어노테이션에 따옴표를 추가하면 해당 임포트를 타입 검사 블록으로 옮길 수 있게 되는 경우, 따옴표를 추가할지 여부입니다.

예를 들어 다음 코드에서 `Sequence`는 타입 어노테이션에서만 사용되지만 Python은 런타임에 이를 사용할 수 있어야 한다고 요구합니다.

```python
from collections.abc import Sequence


def func(value: Sequence[int]) -> None:
    ...
```

다시 말해 위에서 `from collections.abc import Sequence`를 `if TYPE_CHECKING:` 블록으로 옮기면 런타임에 해당 타입을 더 이상 사용할 수 없으므로 런타임 오류가 발생합니다.

기본적으로 Ruff는 이러한 런타임 의미론을 존중하며, 런타임 오류를 방지하기 위해 임포트를 옮기지 않습니다.

`quote-annotations`를 `true`로 설정하면 Ruff가 어노테이션에 따옴표를 추가하며(예: `"Sequence[int]"`), 그 결과 다음과 같이 임포트를 `if TYPE_CHECKING:` 블록으로 옮길 수 있게 됩니다.

```python
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from collections.abc import Sequence


def func(value: "Sequence[int]") -> None:
    ...
```

`from __future__ import annotations`가 있으면 `__future__` 어노테이션은 항상 따옴표로 묶인 어노테이션과 동등하게 취급되므로 이 설정이 효과가 없다는 점에 유의하세요. 마찬가지로 Python 3.14 이후 버전에서도 이러한 어노테이션의 평가가 지연되므로 이 설정은 효과가 없습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-type-checking]
    # Add quotes around type annotations, if doing so would allow
    # an import to be moved into a type-checking block.
    quote-annotations = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-type-checking]
    # Add quotes around type annotations, if doing so would allow
    # an import to be moved into a type-checking block.
    quote-annotations = true
    ```

---

#### [`runtime-evaluated-base-classes`](#lint_flake8-type-checking_runtime-evaluated-base-classes) {: #lint_flake8-type-checking_runtime-evaluated-base-classes }
<span id="runtime-evaluated-base-classes"></span>

나열된 클래스 중 하나를 기본 클래스로 갖는 클래스를 타입 검사 블록으로 옮겨야 하는 대상에서 제외합니다.

모든 항목이 런타임에 필요하다는 동일한 런타임 의미론을 공유한다면 목록으로 구성할 수 있습니다. 또는 각 항목에 원하는 런타임 의미론을 할당한 테이블로 구성할 수 있습니다.

`"runtime"` 필수 의미론의 일반적인 예는 Pydantic의 `pydantic.BaseModel`이지만, 이러한 기본 클래스를 상속하는 사용자 정의 클래스도 지원합니다. 예를 들어 프로젝트 전체에서 사용하는 공통 `BaseModel` 하위 클래스를 정의했다면(예: `base.py`의 `class Base(BaseModel) ...`), 이를 목록이나 테이블에 추가하여(`runtime-evaluated-base-classes = ["base.Base"]`) 모델이 타입 검사 블록으로 옮겨지지 않도록 할 수 있습니다.

```toml
[tool.ruff.lint.flake8-type-checking]
runtime-evaluated-base-classes = ["pydantic.BaseModel"]
```

또는

```toml
[tool.ruff.lint.flake8-type-checking.runtime-evaluated-base-classes]
"pydantic.BaseModel" = "required"
```

SQLAlchemy의 `sqlalchemy.orm.DeclarativeBase`와 같은 일부 사용 사례에서는 다른 모델에 대한 참조가 런타임에 해석될 필요가 없으므로 클래스를 런타임 `"ambiguous"`로 표시하는 것이 더 적절합니다. 이러한 의미론에서 ruff는 어노테이션에 이미 올바른 전방 참조가 모두 포함되어 있다고 가정하며, 관련 임포트를 옮기거나 어노테이션을 따옴표로 묶으려고 하지 않습니다.

```toml
[tool.ruff.lint.flake8-type-checking.runtime-evaluated-base-classes]
"sqlalchemy.orm.DeclarativeBase" = "ambiguous"
```

**기본값**: `{}`

**타입**: `list[str] | dict[str, "required" | "ambiguous"]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-type-checking.runtime-evaluated-base-classes]
    "pydantic.BaseModel" = "required"
    "sqlalchemy.orm.DeclarativeBase" = "ambiguous"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-type-checking.runtime-evaluated-base-classes]
    "pydantic.BaseModel" = "required"
    "sqlalchemy.orm.DeclarativeBase" = "ambiguous"
    ```

---

#### [`runtime-evaluated-decorators`](#lint_flake8-type-checking_runtime-evaluated-decorators) {: #lint_flake8-type-checking_runtime-evaluated-decorators }
<span id="runtime-evaluated-decorators"></span>

나열된 데코레이터 중 하나로 데코레이트된 클래스와 함수를 타입 검사 블록으로 옮기는 대상에서 제외합니다.

일반적인 예로는 Pydantic의 `@pydantic.validate_call` 데코레이터(함수용)와 attrs의 `@attrs.define` 데코레이터(클래스용)가 있습니다.

FastAPI의 `fastapi.FastAPI.get` 같은 프레임워크 데코레이터도 지원하며, 같은 모듈 안의 할당을 거치더라도 동작합니다.

예를 들면 다음과 같습니다.
```python
from fastapi import FastAPI

app = FastAPI("app")

@app.get("/home")
def home() -> str: ...
```

여기서 `app.get`은 `fastapi.FastAPI.get`으로 올바르게 식별됩니다.

`runtime-evaluated-base-classes`와 마찬가지로 데코레이터를 런타임 `"ambiguous"`로 표시할 수 있습니다.

**기본값**: `{}`

**타입**: `list[str] | dict[str, "required" | "ambiguous"]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-type-checking.runtime-evaluated-decorators]
    "pydantic.validate_call" = "required"
    "sqlalchemy.orm.declared_attr" = "ambiguous"
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-type-checking.runtime-evaluated-decorators]
    "pydantic.validate_call" = "required"
    "sqlalchemy.orm.declared_attr" = "ambiguous"
    ```

---

#### [`strict`](#lint_flake8-type-checking_strict) {: #lint_flake8-type-checking_strict }
<span id="strict"></span>

같은 모듈에 대해 유효한 런타임 임포트가 있는 경우에도 `TC001`, `TC002`, `TC003` 규칙을 적용합니다.

flake8-type-checking의 [strict](https://github.com/snok/flake8-type-checking#strict) 옵션을 참고하세요.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-type-checking]
    strict = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-type-checking]
    strict = true
    ```

---

### `lint.flake8-unused-arguments`

`flake8-unused-arguments` 플러그인의 옵션

#### [`ignore-variadic-names`](#lint_flake8-unused-arguments_ignore-variadic-names) {: #lint_flake8-unused-arguments_ignore-variadic-names }
<span id="ignore-variadic-names"></span>

`*args`와 `**kwargs` 같은 사용하지 않는 가변 인수를 허용할지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.flake8-unused-arguments]
    ignore-variadic-names = true
    ```
=== "ruff.toml"

    ```toml
    [lint.flake8-unused-arguments]
    ignore-variadic-names = true
    ```

---

### `lint.isort`

`isort` 플러그인의 옵션입니다.

#### [`case-sensitive`](#lint_isort_case-sensitive) {: #lint_isort_case-sensitive }
<span id="case-sensitive"></span>

대소문자 구분을 고려하여 임포트를 정렬합니다.

[`order-by-type`](#lint_isort_order-by-type) 설정이 활성화되면 이 설정보다 우선한다는 점에 유의하세요.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    case-sensitive = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    case-sensitive = true
    ```

---

#### [`classes`](#lint_isort_classes) {: #lint_isort_classes }
<span id="classes"></span>

[`order-by-type`](#lint_isort_order-by-type)에서 대소문자와 관계없이 항상 클래스로 인식할 토큰의 재정의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    classes = ["SVC"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    classes = ["SVC"]
    ```

---

#### [`combine-as-imports`](#lint_isort_combine-as-imports) {: #lint_isort_combine-as-imports }
<span id="combine-as-imports"></span>

as 임포트를 같은 줄에 합칩니다. isort의 [`combine-as-imports`](https://pycqa.github.io/isort/docs/configuration/options.html#combine-as-imports) 옵션을 참고하세요.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    combine-as-imports = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    combine-as-imports = true
    ```

---

#### [`constants`](#lint_isort_constants) {: #lint_isort_constants }
<span id="constants"></span>

[`order-by-type`](#lint_isort_order-by-type)에서 대소문자와 관계없이 항상 상수(CONSTANT)로 인식할 토큰의 재정의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    constants = ["constant"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    constants = ["constant"]
    ```

---

#### [`default-section`](#lint_isort_default-section) {: #lint_isort_default-section }
<span id="default-section"></span>

지정된 [`section-order`](#lint_isort_section-order)에 맞지 않는 임포트의 기본 섹션을 정의합니다.

**기본값**: `"third-party"`

**타입**: `str`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    default-section = "first-party"
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    default-section = "first-party"
    ```

---

#### [`detect-same-package`](#lint_isort_detect-same-package) {: #lint_isort_detect-same-package }
<span id="detect-same-package"></span>

같은 패키지 안에서의 임포트를 자동으로 퍼스트 파티(first-party)로 표시할지 여부입니다. 예를 들어 `detect-same-package = true`이면 `foo` 패키지 안의 파일을 분석할 때 `foo` 패키지 안에서의 모든 임포트가 퍼스트 파티로 간주됩니다.

이 휴리스틱은 `src`가 모든 퍼스트 파티 소스를 감지하도록 구성된 경우에는 대개 필요하지 않습니다. 그러나 `src`가 구성되지 *않은* 경우에는 퍼스트 파티 패키지 *안에서의*(패키지 *간*이 아닌) 퍼스트 파티 임포트를 감지하는 데 유용할 수 있습니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    detect-same-package = false
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    detect-same-package = false
    ```

---

#### [`extra-standard-library`](#lint_isort_extra-standard-library) {: #lint_isort_extra-standard-library }
<span id="extra-standard-library"></span>

Ruff가 미리 알고 있는 모듈에 더해 표준 라이브러리로 간주할 모듈의 목록입니다.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    extra-standard-library = ["path"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    extra-standard-library = ["path"]
    ```

---

#### [`force-single-line`](#lint_isort_force-single-line) {: #lint_isort_force-single-line }
<span id="force-single-line"></span>

모든 from 임포트를 각각 별도의 줄에 표시하도록 강제합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    force-single-line = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    force-single-line = true
    ```

---

#### [`force-sort-within-sections`](#lint_isort_force-sort-within-sections) {: #lint_isort_force-sort-within-sections }
<span id="force-sort-within-sections"></span>

직접 임포트(`import sys` 등)를 from 형식의 임포트(`from itertools import groupby` 등)보다 앞에 정렬하지 않습니다. 대신 임포트 형식과 관계없이 모듈을 기준으로 임포트를 정렬합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    force-sort-within-sections = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    force-sort-within-sections = true
    ```

---

#### [`force-to-top`](#lint_isort_force-to-top) {: #lint_isort_force-to-top }
<span id="force-to-top"></span>

특정 임포트를 해당 섹션의 맨 위에 두도록 강제합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    force-to-top = ["src"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    force-to-top = ["src"]
    ```

---

#### [`force-wrap-aliases`](#lint_isort_force-wrap-aliases) {: #lint_isort_force-wrap-aliases }
<span id="force-wrap-aliases"></span>

멤버가 여러 개이고 별칭(예: `import A as B`)이 하나 이상 있는 `import from` 문을 각 줄에 정확히 하나의 멤버만 포함되도록 강제로 줄바꿈합니다. 예를 들어 다음 포매팅은 한 줄로 축약되지 않고 그대로 유지됩니다.

```python
from .utils import (
    test_directory as test_directory,
    test_id as test_id
)
```

이 설정은 `combine-as-imports = true`와 함께 사용할 때만 효과가 있다는 점에 유의하세요. [`combine-as-imports`](#lint_isort_combine-as-imports)가 활성화되지 않으면 별칭이 있는 모든 `import from`이 각각 별도의 줄에 놓이므로 줄바꿈이 필요하지 않습니다.

포매터를 사용하면서 `force-wrap-aliases`를 활성화할 때는, 멤버가 모두 한 줄에 들어가는 경우 포매터가 멤버를 합치지 않도록 [`format.skip-magic-trailing-comma`](#format_skip-magic-trailing-comma)가 `false`(기본값)로 설정되어 있는지 확인하세요.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    force-wrap-aliases = true
    combine-as-imports = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    force-wrap-aliases = true
    combine-as-imports = true
    ```

---

#### [`forced-separate`](#lint_isort_forced-separate) {: #lint_isort_forced-separate }
<span id="forced-separate"></span>

지정한 순서대로 별도의 보조 임포트 블록으로 분리할 모듈의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    forced-separate = ["tests"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    forced-separate = ["tests"]
    ```

---

#### [`from-first`](#lint_isort_from-first) {: #lint_isort_from-first }
<span id="from-first"></span>

정렬할 때 `import from` 임포트를 직접 임포트보다 앞에 둘지 여부입니다.

예를 들어 기본적으로 임포트는 다음과 같이 직접 임포트가 `import from` 임포트보다 앞에 오도록 정렬됩니다.
```python
import os
import sys
from typing import List
```

`from-first = true`로 설정하면 대신 다음과 같이 `import from` 임포트가 직접 임포트보다 앞에 오도록 정렬됩니다.
```python
from typing import List
import os
import sys
```

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    from-first = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    from-first = true
    ```

---

#### [`import-heading`](#lint_isort_import-heading) {: #lint_isort_import-heading }
<span id="import-heading"></span>

임포트 섹션 이름을 제목 주석에 대응시키는 매핑입니다.

설정하면 해당 섹션의 임포트 위에 지정한 텍스트의 주석이 추가됩니다. 제목 주석이 이미 있으면 교체됩니다.

isort의 `import_heading_{section_name}` 설정과 호환됩니다.

**기본값**: `{}`

**타입**: `dict["future" | "standard-library" | "third-party" | "first-party" | "local-folder" | str, str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort.import-heading]
    future = "Future imports"
    standard-library = "Standard library imports"
    third-party = "Third party imports"
    first-party = "First party imports"
    local-folder = "Local folder imports"
    ```
=== "ruff.toml"

    ```toml
    [lint.isort.import-heading]
    future = "Future imports"
    standard-library = "Standard library imports"
    third-party = "Third party imports"
    first-party = "First party imports"
    local-folder = "Local folder imports"
    ```

---

#### [`known-first-party`](#lint_isort_known-first-party) {: #lint_isort_known-first-party }
<span id="known-first-party"></span>

로컬 파일 시스템 검사로 퍼스트 파티임을 식별할 수 있는지와 관계없이 퍼스트 파티로 간주할 모듈의 목록입니다.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    known-first-party = ["src"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    known-first-party = ["src"]
    ```

---

#### [`known-local-folder`](#lint_isort_known-local-folder) {: #lint_isort_known-local-folder }
<span id="known-local-folder"></span>

로컬 폴더로 간주할 모듈의 목록입니다. 일반적으로 상대 임포트(`from . import module`)에 사용됩니다.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    known-local-folder = ["src"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    known-local-folder = ["src"]
    ```

---

#### [`known-third-party`](#lint_isort_known-third-party) {: #lint_isort_known-third-party }
<span id="known-third-party"></span>

로컬 파일 시스템 검사로 서드 파티임을 식별할 수 있는지와 관계없이 서드 파티로 간주할 모듈의 목록입니다.

글롭 패턴을 지원합니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    known-third-party = ["src"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    known-third-party = ["src"]
    ```

---

#### [`length-sort`](#lint_isort_length-sort) {: #lint_isort_length-sort }
<span id="length-sort"></span>

짧은 임포트가 긴 임포트보다 앞에 오도록 문자열 길이에 따라 임포트를 정렬합니다. 예를 들어 기본적으로 임포트는 다음과 같이 알파벳순으로 정렬됩니다.
```python
import collections
import os
```

`length-sort = true`로 설정하면 대신 다음과 같이 짧은 임포트가 긴 임포트보다 앞에 오도록 정렬됩니다.
```python
import os
import collections
```

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    length-sort = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    length-sort = true
    ```

---

#### [`length-sort-straight`](#lint_isort_length-sort-straight) {: #lint_isort_length-sort-straight }
<span id="length-sort-straight"></span>

직접 임포트를 문자열 길이에 따라 정렬합니다. [`length-sort`](#lint_isort_length-sort)와 비슷하지만 직접 임포트에만 적용되며 `from` 임포트에는 영향을 주지 않습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    length-sort-straight = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    length-sort-straight = true
    ```

---

#### [`lines-after-imports`](#lint_isort_lines-after-imports) {: #lint_isort_lines-after-imports }
<span id="lines-after-imports"></span>

임포트 뒤에 둘 빈 줄의 수입니다. 자동으로 결정하려면 `-1`을 사용하세요.

Ruff는 타이핑 스타일 권장 사항([출처](https://typing.python.org/en/latest/guides/writing_stubs.html#blank-lines))에 따라 타이핑 스텁 파일(`.pyi` 확장자를 가진 파일)에서 임포트 뒤에 최대 한 줄의 빈 줄을 사용합니다.

포매터는 임포트 뒤에 최소 한 줄, 최대 두 줄의 빈 줄을 강제하므로 포매터를 사용할 때는 `-1`, `1`, `2` 값만 호환됩니다.

**기본값**: `-1`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    # Use a single line after each import block.
    lines-after-imports = 1
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    # Use a single line after each import block.
    lines-after-imports = 1
    ```

---

#### [`lines-between-types`](#lint_isort_lines-between-types) {: #lint_isort_lines-between-types }
<span id="lines-between-types"></span>

"직접" 임포트와 `import from` 임포트 사이에 둘 줄의 수입니다.

포매터는 중첩된 블록에서 임포트 뒤의 빈 줄을 최대 한 줄까지 보존하므로 포매터를 사용할 때는 `0`과 `1` 값만 호환됩니다.

**기본값**: `0`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    # Use a single line between direct and from import.
    lines-between-types = 1
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    # Use a single line between direct and from import.
    lines-between-types = 1
    ```

---

#### [`no-lines-before`](#lint_isort_no-lines-before) {: #lint_isort_no-lines-before }
<span id="no-lines-before"></span>

이전 섹션과 빈 줄로 구분하지 *않아야* 하는 섹션의 목록입니다.

**기본값**: `[]`

**타입**: `list["future" | "standard-library" | "third-party" | "first-party" | "local-folder" | str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    no-lines-before = ["future", "standard-library"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    no-lines-before = ["future", "standard-library"]
    ```

---

#### [`no-sections`](#lint_isort_no-sections) {: #lint_isort_no-sections }
<span id="no-sections"></span>

모든 임포트를 같은 섹션에 넣습니다.

예를 들어 다음과 같이 표준 라이브러리와 서드 파티 임포트를 분리하는 대신
```python
import os
import sys

import numpy
import pandas
```

`no-sections = true`로 설정하면 모든 임포트를 하나의 섹션으로 묶습니다.
```python
import numpy
import os
import pandas
import sys
```

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    no-sections = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    no-sections = true
    ```

---

#### [`order-by-type`](#lint_isort_order-by-type) {: #lint_isort_order-by-type }
<span id="order-by-type"></span>

알파벳순에 더해, 대소문자로 결정되는 타입에 따라 임포트를 정렬합니다.

이 옵션이 활성화되면 [`case-sensitive`](#lint_isort_case-sensitive) 설정보다 우선한다는 점에 유의하세요.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    order-by-type = true
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    order-by-type = true
    ```

---

#### [`relative-imports-order`](#lint_isort_relative-imports-order) {: #lint_isort_relative-imports-order }
<span id="relative-imports-order"></span>

"더 가까운" 임포트(`.` 문자가 더 적은, 가장 지역적인 임포트)를 "더 먼" 임포트(`.` 문자가 더 많은, 가장 덜 지역적인 임포트)보다 앞에 둘지 또는 그 반대로 할지 여부입니다.

기본값("furthest-to-closest")은 isort의 [`reverse-relative`](https://pycqa.github.io/isort/docs/configuration/options.html#reverse-relative) 기본값(`reverse-relative = false`)과 같습니다. 이 값을 "closest-to-furthest"로 설정하면 isort의 `reverse-relative = true`와 같습니다.

**기본값**: `"furthest-to-closest"`

**타입**: `"furthest-to-closest" | "closest-to-furthest"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    relative-imports-order = "closest-to-furthest"
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    relative-imports-order = "closest-to-furthest"
    ```

---

#### [`required-imports`](#lint_isort_required-imports) {: #lint_isort_required-imports }
<span id="required-imports"></span>

지정한 임포트 줄을 모든 파일에 추가합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    required-imports = ["from __future__ import annotations"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    required-imports = ["from __future__ import annotations"]
    ```

---

#### [`section-order`](#lint_isort_section-order) {: #lint_isort_section-order }
<span id="section-order"></span>

섹션을 출력할 순서를 재정의합니다. 사용자 지정 섹션을 옮기는 데 사용할 수 있습니다.

**기본값**: `["future", "standard-library", "third-party", "first-party", "local-folder"]`

**타입**: `list["future" | "standard-library" | "third-party" | "first-party" | "local-folder" | str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    section-order = ["future", "standard-library", "first-party", "local-folder", "third-party"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    section-order = ["future", "standard-library", "first-party", "local-folder", "third-party"]
    ```

---

#### [`sections`](#lint_isort_sections) {: #lint_isort_sections }
<span id="sections"></span>

섹션 이름을 모듈에 대응시키는 매핑의 목록입니다.

기본적으로 임포트는 타입(예: `future`, `third-party` 등)에 따라 분류됩니다. 이 설정을 사용하면 모듈을 사용자 지정 섹션으로 묶어 내장 섹션을 보완하거나 재정의할 수 있습니다.

예를 들어 모든 테스트 유틸리티를 묶으려면 다음과 같이 `testing` 섹션을 만들 수 있습니다.
```toml
testing = ["pytest", "hypothesis"]
```

목록의 값은 글롭 패턴으로 취급됩니다. 예를 들어 LangChain 생태계의 모든 패키지(`langchain-core`, `langchain-openai` 등)와 일치시키려면 다음과 같이 합니다.
```toml
langchain = ["langchain-*"]
```

사용자 지정 섹션은 독립된 그룹으로 의도한 순서에 표시되도록, 일반적으로 다음과 같이 [`section-order`](#lint_isort_section-order) 목록에 넣어야 합니다.
```toml
section-order = [
  "future",
  "standard-library",
  "third-party",
  "first-party",
  "local-folder",
  "testing"
]
```

사용자 지정 섹션을 [`section-order`](#lint_isort_section-order)에서 생략하면 해당 섹션의 임포트는 [`default-section`](#lint_isort_default-section)(기본값은 `third-party`)에 할당됩니다.

**기본값**: `{}`

**타입**: `dict[str, list[str]]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort.sections]
    # Group all Django imports into a separate section.
    "django" = ["django"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort.sections]
    # Group all Django imports into a separate section.
    "django" = ["django"]
    ```

---

#### [`single-line-exclusions`](#lint_isort_single-line-exclusions) {: #lint_isort_single-line-exclusions }
<span id="single-line-exclusions"></span>

한 줄 규칙에서 제외할 하나 이상의 모듈입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    single-line-exclusions = ["os", "json"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    single-line-exclusions = ["os", "json"]
    ```

---

#### [`split-on-trailing-comma`](#lint_isort_split-on-trailing-comma) {: #lint_isort_split-on-trailing-comma }
<span id="split-on-trailing-comma"></span>

여러 줄 임포트의 마지막 멤버 뒤에 쉼표가 있으면 임포트를 한 줄로 접지 않습니다.

isort의 [`split-on-trailing-comma`](https://pycqa.github.io/isort/docs/configuration/options.html#split-on-trailing-comma) 옵션을 참고하세요.

포매터를 사용하면서 `split-on-trailing-comma`를 활성화할 때는, 포매터가 후행 쉼표를 제거하지 않도록 [`format.skip-magic-trailing-comma`](#format_skip-magic-trailing-comma)가 `false`(기본값)로 설정되어 있는지 확인하세요.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    split-on-trailing-comma = false
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    split-on-trailing-comma = false
    ```

---

#### [`variables`](#lint_isort_variables) {: #lint_isort_variables }
<span id="variables"></span>

[`order-by-type`](#lint_isort_order-by-type)에서 대소문자와 관계없이 항상 변수로 인식할 토큰의 재정의 목록입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    variables = ["VAR"]
    ```
=== "ruff.toml"

    ```toml
    [lint.isort]
    variables = ["VAR"]
    ```

---

### `lint.mccabe`

`mccabe` 플러그인의 옵션입니다.

#### [`max-complexity`](#lint_mccabe_max-complexity) {: #lint_mccabe_max-complexity }
<span id="max-complexity"></span>

`C901` 오류를 발생시키기 전에 허용할 최대 McCabe 복잡도입니다.

**기본값**: `10`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.mccabe]
    # Flag errors (`C901`) whenever the complexity level exceeds 5.
    max-complexity = 5
    ```
=== "ruff.toml"

    ```toml
    [lint.mccabe]
    # Flag errors (`C901`) whenever the complexity level exceeds 5.
    max-complexity = 5
    ```

---

### `lint.pep8-naming`

`pep8-naming` 플러그인의 옵션입니다.

#### [`classmethod-decorators`](#lint_pep8-naming_classmethod-decorators) {: #lint_pep8-naming_classmethod-decorators }
<span id="classmethod-decorators"></span>

메서드에 적용되었을 때 해당 메서드를 (내장 `@classmethod`에 더해) 클래스 메서드로 취급해야 함을 나타내는 데코레이터의 목록입니다.

예를 들어 Ruff는 이 목록의 데코레이터로 데코레이트된 메서드가 첫 번째 인수로 `cls`를 받을 것으로 기대합니다.

정규화된 전체 이름(예: `validator`가 아니라 `pydantic.validator`)의 목록을 받습니다. 또는 데코레이터 자체가 점으로 구분된 이름인 경우 마지막 부분과 비교되는 단순한 이름을 받을 수도 있습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pep8-naming]
    classmethod-decorators = [
        # Allow Pydantic's `@validator` decorator to trigger class method treatment.
        "pydantic.validator",
        # Allow SQLAlchemy's dynamic decorators, like `@field.expression`, to trigger class method treatment.
        "declared_attr",
        "expression",
        "comparator",
    ]
    ```
=== "ruff.toml"

    ```toml
    [lint.pep8-naming]
    classmethod-decorators = [
        # Allow Pydantic's `@validator` decorator to trigger class method treatment.
        "pydantic.validator",
        # Allow SQLAlchemy's dynamic decorators, like `@field.expression`, to trigger class method treatment.
        "declared_attr",
        "expression",
        "comparator",
    ]
    ```

---

#### [`extend-ignore-names`](#lint_pep8-naming_extend-ignore-names) {: #lint_pep8-naming_extend-ignore-names }
<span id="extend-ignore-names"></span>

[`ignore-names`](#lint_pep8-naming_ignore-names)에 포함된 항목에 더해 `pep8-naming` 위반을 검사할 때 무시할 추가 이름(또는 패턴)입니다.

글롭 패턴을 지원합니다. 예를 들어 `test_`로 시작하거나 `_test`로 끝나는 모든 이름을 무시하려면 `ignore-names = ["test_*", "*_test"]`를 사용할 수 있습니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pep8-naming]
    extend-ignore-names = ["callMethod"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pep8-naming]
    extend-ignore-names = ["callMethod"]
    ```

---

#### [`ignore-names`](#lint_pep8-naming_ignore-names) {: #lint_pep8-naming_ignore-names }
<span id="ignore-names"></span>

`pep8-naming` 위반을 검사할 때 무시할 이름(또는 패턴)의 목록입니다.

글롭 패턴을 지원합니다. 예를 들어 `test_`로 시작하거나 `_test`로 끝나는 모든 이름을 무시하려면 `ignore-names = ["test_*", "*_test"]`를 사용할 수 있습니다. 글롭 구문에 대한 자세한 내용은 [`globset` 문서](https://docs.rs/globset/latest/globset/#syntax)를 참고하세요.

**기본값**: `["setUp", "tearDown", "setUpClass", "tearDownClass", "setUpModule", "tearDownModule", "asyncSetUp", "asyncTearDown", "setUpTestData", "failureException", "longMessage", "maxDiff"]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pep8-naming]
    ignore-names = ["callMethod"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pep8-naming]
    ignore-names = ["callMethod"]
    ```

---

#### [`staticmethod-decorators`](#lint_pep8-naming_staticmethod-decorators) {: #lint_pep8-naming_staticmethod-decorators }
<span id="staticmethod-decorators"></span>

메서드에 적용되었을 때 해당 메서드를 (내장 `@staticmethod`에 더해) 정적 메서드로 취급해야 함을 나타내는 데코레이터의 목록입니다.

예를 들어 Ruff는 이 목록의 데코레이터로 데코레이트된 메서드에 `self`나 `cls` 인수가 없을 것으로 기대합니다.

정규화된 전체 이름(예: `teardown`이 아니라 `belay.Device.teardown`)의 목록을 받습니다. 또는 데코레이터 자체가 점으로 구분된 이름인 경우 마지막 부분과 비교되는 단순한 이름을 받을 수도 있습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pep8-naming]
    # Allow Belay's `@Device.teardown` decorator to trigger static method treatment.
    staticmethod-decorators = ["belay.Device.teardown"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pep8-naming]
    # Allow Belay's `@Device.teardown` decorator to trigger static method treatment.
    staticmethod-decorators = ["belay.Device.teardown"]
    ```

---

### `lint.pycodestyle`

`pycodestyle` 플러그인의 옵션입니다.

#### [`ignore-overlong-task-comments`](#lint_pycodestyle_ignore-overlong-task-comments) {: #lint_pycodestyle_ignore-overlong-task-comments }
<span id="ignore-overlong-task-comments"></span>

[`task-tags`](#lint_task-tags)(기본값: "TODO", "FIXME", "XXX")로 시작하는 주석에 대해 줄 길이 위반(`E501`)을 발생시킬지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pycodestyle]
    ignore-overlong-task-comments = true
    ```
=== "ruff.toml"

    ```toml
    [lint.pycodestyle]
    ignore-overlong-task-comments = true
    ```

---

#### [`max-doc-length`](#lint_pycodestyle_max-doc-length) {: #lint_pycodestyle_max-doc-length }
<span id="max-doc-length"></span>

독립된 주석을 포함하여 문서 안에서 [`doc-line-too-long`](https://docs.astral.sh/ruff/rules/doc-line-too-long/) 위반(`W505`)에 허용할 최대 줄 길이입니다. 기본적으로 `null`로 설정되어 위반 보고가 비활성화됩니다.

길이는 줄당 문자 수로 결정되지만, 아시아 문자나 이모지가 포함된 줄은 예외입니다. 이러한 줄에서는 각 문자의 [유니코드 너비](https://unicode.org/reports/tr11/)를 더하여 길이를 결정합니다.

자세한 내용은 [`doc-line-too-long`](https://docs.astral.sh/ruff/rules/doc-line-too-long/) 규칙을 참고하세요.

**기본값**: `null`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pycodestyle]
    max-doc-length = 88
    ```
=== "ruff.toml"

    ```toml
    [lint.pycodestyle]
    max-doc-length = 88
    ```

---

#### [`max-line-length`](#lint_pycodestyle_max-line-length) {: #lint_pycodestyle_max-line-length }
<span id="max-line-length"></span>

[`line-too-long`](https://docs.astral.sh/ruff/rules/line-too-long/) 위반에 허용할 최대 줄 길이입니다. 기본적으로 [`line-length`](#line-length) 옵션의 값으로 설정됩니다.

포매터가 자동으로 나눌 수 없는 지나치게 긴 줄을 감지하려면 이 옵션을 사용하여 `pycodestyle.line-length`를 [`line-length`](#line-length)보다 큰 값으로 설정하세요.

```toml
# The formatter wraps lines at a length of 88.
line-length = 88

[pycodestyle]
# E501 reports lines that exceed the length of 100.
max-line-length = 100
```

길이는 줄당 문자 수로 결정되지만, 동아시아 문자나 이모지가 포함된 줄은 예외입니다. 이러한 줄에서는 각 문자의 [유니코드 너비](https://unicode.org/reports/tr11/)를 더하여 길이를 결정합니다.

자세한 내용은 [`line-too-long`](https://docs.astral.sh/ruff/rules/line-too-long/) 규칙을 참고하세요.

**기본값**: `null`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pycodestyle]
    max-line-length = 100
    ```
=== "ruff.toml"

    ```toml
    [lint.pycodestyle]
    max-line-length = 100
    ```

---

### `lint.pydoclint`

`pydoclint` 플러그인의 옵션입니다.

#### [`ignore-one-line-docstrings`](#lint_pydoclint_ignore-one-line-docstrings) {: #lint_pydoclint_ignore-one-line-docstrings }
<span id="ignore-one-line-docstrings"></span>

한 줄에 들어가는 독스트링을 건너뜁니다.

참고: `pydoclint`에서 이에 해당하는 설정의 이름은 `skip-checking-short-docstrings`입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pydoclint]
    # Skip docstrings which fit on a single line.
    ignore-one-line-docstrings = true
    ```
=== "ruff.toml"

    ```toml
    [lint.pydoclint]
    # Skip docstrings which fit on a single line.
    ignore-one-line-docstrings = true
    ```

---

### `lint.pydocstyle`

`pydocstyle` 플러그인의 옵션입니다.

#### [`convention`](#lint_pydocstyle_convention) {: #lint_pydocstyle_convention }
<span id="convention"></span>

독스트링 섹션을 분석할 때 Google 스타일 규약, NumPy 스타일 규약, [PEP 257](https://peps.python.org/pep-0257/) 기본값 중 무엇을 사용할지 여부입니다.

규약을 활성화하면 지정한 규약에 포함되지 않은 모든 규칙이 비활성화됩니다. 따라서 의도된 작업 흐름은 규약을 활성화한 다음 그 위에 추가 규칙을 선택적으로 활성화하거나 비활성화하는 것입니다.

예를 들어 Google 스타일 규약을 사용하되 모든 함수 매개변수의 문서화를 요구하지 않으려면 다음과 같이 합니다.

```toml
[tool.ruff.lint]
# Enable all `pydocstyle` rules, limiting to those that adhere to the
# Google convention via `convention = "google"`, below.
select = ["D"]

# On top of the Google convention, disable `D417`, which requires
# documentation for every function parameter.
ignore = ["D417"]

[tool.ruff.lint.pydocstyle]
convention = "google"
```

PEP 257 규약에는 다음을 제외한 모든 `D` 오류가 포함됩니다.
[`D203`](rules/incorrect-blank-line-before-class-docstring.md),
[`D212`](rules/multiline-docstring-summary-on-separate-line.md),
[`D213`](rules/multiline-docstring-summary-on-first-line.md),
[`D214`](rules/over-indented-docstring-section.md),
[`D215`](rules/over-indented-docstring-section-underline.md),
[`D404`](rules/docstring-starts-with-this.md),
[`D405`](rules/incorrectly-capitalized-docstring-section-name.md),
[`D406`](rules/missing-newline-after-docstring-section-name.md),
[`D407`](rules/missing-docstring-section-underline.md),
[`D408`](rules/blank-line-before-docstring-section-underline.md),
[`D409`](rules/incorrect-docstring-section-underline-length.md),
[`D410`](rules/missing-blank-line-after-docstring-section.md),
[`D411`](rules/missing-blank-line-before-docstring-section.md),
[`D413`](rules/missing-blank-line-after-last-docstring-section.md),
[`D415`](rules/docstring-summary-without-terminal-punctuation.md),
[`D416`](rules/docstring-section-name-without-colon.md),
[`D417`](rules/undocumented-parameter.md),
[`D420`](rules/incorrect-docstring-section-order.md).

NumPy 규약에는 다음을 제외한 모든 `D` 오류가 포함됩니다.
[`D107`](rules/undocumented-public-init.md),
[`D203`](rules/incorrect-blank-line-before-class-docstring.md),
[`D212`](rules/multiline-docstring-summary-on-separate-line.md),
[`D213`](rules/multiline-docstring-summary-on-first-line.md),
[`D402`](rules/signature-in-docstring.md),
[`D413`](rules/missing-blank-line-after-last-docstring-section.md),
[`D415`](rules/docstring-summary-without-terminal-punctuation.md),
[`D416`](rules/docstring-section-name-without-colon.md),
[`D417`](rules/undocumented-parameter.md).

Google 규약에는 다음을 제외한 모든 `D` 오류가 포함됩니다.
[`D203`](rules/incorrect-blank-line-before-class-docstring.md),
[`D204`](rules/incorrect-blank-line-after-class-docstring.md),
[`D213`](rules/multiline-docstring-summary-on-first-line.md),
[`D215`](rules/over-indented-docstring-section-underline.md),
[`D400`](rules/docstring-summary-without-period.md),
[`D401`](rules/non-imperative-docstring-summary.md),
[`D404`](rules/docstring-starts-with-this.md),
[`D406`](rules/missing-newline-after-docstring-section-name.md),
[`D407`](rules/missing-docstring-section-underline.md),
[`D408`](rules/blank-line-before-docstring-section-underline.md),
[`D409`](rules/incorrect-docstring-section-underline-length.md),
[`D413`](rules/missing-blank-line-after-last-docstring-section.md).

자세한 내용은 [FAQ](faq.md#does-ruff-support-numpy-or-google-style-docstrings) 항목을 참고하세요.

규약에서 제외된 추가 규칙을 활성화하려면 전체 규칙 코드로 원하는 규칙을 선택하세요(예: `D4`나 `D40`이 아니라 `D400`).

```toml
[tool.ruff.lint]
# Enable D400 on top of the Google convention.
extend-select = ["D400"]

[tool.ruff.lint.pydocstyle]
convention = "google"
```

**기본값**: `null`

**타입**: `"google" | "numpy" | "pep257"`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pydocstyle]
    # Use Google-style docstrings.
    convention = "google"
    ```
=== "ruff.toml"

    ```toml
    [lint.pydocstyle]
    # Use Google-style docstrings.
    convention = "google"
    ```

---

#### [`ignore-decorators`](#lint_pydocstyle_ignore-decorators) {: #lint_pydocstyle_ignore-decorators }
<span id="ignore-decorators"></span>

지정한 정규화된 전체 이름의 데코레이터로 데코레이트된 함수나 메서드의 독스트링을 무시합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pydocstyle]
    ignore-decorators = ["typing.overload"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pydocstyle]
    ignore-decorators = ["typing.overload"]
    ```

---

#### [`ignore-var-parameters`](#lint_pydocstyle_ignore-var-parameters) {: #lint_pydocstyle_ignore-var-parameters }
<span id="ignore-var-parameters"></span>

`true`로 설정하면 `*args`와 `**kwargs` 매개변수의 누락된 문서를 무시합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pydocstyle]
    ignore-var-parameters = true
    ```
=== "ruff.toml"

    ```toml
    [lint.pydocstyle]
    ignore-var-parameters = true
    ```

---

#### [`property-decorators`](#lint_pydocstyle_property-decorators) {: #lint_pydocstyle_property-decorators }
<span id="property-decorators"></span>

메서드에 적용되었을 때 해당 메서드를 (내장 `@property`와 표준 라이브러리 `@functools.cached_property`에 더해) 프로퍼티로 취급해야 함을 나타내는 데코레이터의 목록입니다.

예를 들어 Ruff는 이 목록의 데코레이터로 데코레이트된 메서드가 명령형이 아닌 요약 줄을 사용할 수 있다고 간주합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pydocstyle]
    property-decorators = ["gi.repository.GObject.Property"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pydocstyle]
    property-decorators = ["gi.repository.GObject.Property"]
    ```

---

### `lint.pyflakes`

`pyflakes` 플러그인의 옵션입니다.

#### [`allowed-unused-imports`](#lint_pyflakes_allowed-unused-imports) {: #lint_pyflakes_allowed-unused-imports }
<span id="allowed-unused-imports"></span>

사용하지 않는 임포트를 검사할 때 무시할 모듈의 목록입니다.

임포트 시 부작용이 있는 것으로 알려진 특정 모듈(예: `hvplot.pandas`)에 대한 위반을 방지하는 데 사용합니다.

이 목록의 모듈은 정규화된 전체 이름(예: `hvplot.pandas`)이어야 합니다. 지정한 모듈의 모든 하위 모듈도 무시됩니다(예: `hvplot`을 지정하면 `hvplot.pandas`도 무시됩니다).

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pyflakes]
    allowed-unused-imports = ["hvplot.pandas"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pyflakes]
    allowed-unused-imports = ["hvplot.pandas"]
    ```

---

#### [`extend-generics`](#lint_pyflakes_extend-generics) {: #lint_pyflakes_extend-generics }
<span id="extend-generics"></span>

제네릭으로 간주할 추가 함수나 클래스로, 이들의 첨자는 타입 어노테이션으로 취급됩니다(예: `django.db.models.ForeignKey["User"]`의 `ForeignKey`).

정규화된 전체 이름(예: `ForeignKey`가 아니라 `django.db.models.ForeignKey`)의 목록을 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pyflakes]
    extend-generics = ["django.db.models.ForeignKey"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pyflakes]
    extend-generics = ["django.db.models.ForeignKey"]
    ```

---

### `lint.pylint`

`pylint` 플러그인의 옵션입니다.

#### [`allow-dunder-method-names`](#lint_pylint_allow-dunder-method-names) {: #lint_pylint_allow-dunder-method-names }
<span id="allow-dunder-method-names"></span>

Python 표준 라이브러리의 기본 집합에 더해 허용할 던더 메서드 이름입니다(`PLW3201` 참고).

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    allow-dunder-method-names = ["__tablename__", "__table_args__"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    allow-dunder-method-names = ["__tablename__", "__table_args__"]
    ```

---

#### [`allow-magic-value-types`](#lint_pylint_allow-magic-value-types) {: #lint_pylint_allow-magic-value-types }
<span id="allow-magic-value-types"></span>

"매직 값"으로 사용될 때 무시할 상수 타입입니다(`PLR2004` 참고).

**기본값**: `["str", "bytes"]`

**타입**: `list["str" | "bytes" | "complex" | "float" | "int"]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    allow-magic-value-types = ["int"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    allow-magic-value-types = ["int"]
    ```

---

#### [`allow-magic-values`](#lint_pylint_allow-magic-values) {: #lint_pylint_allow-magic-values }
<span id="allow-magic-values"></span>

"매직 값"으로 사용될 때 무시할 특정 리터럴 값입니다(`PLR2004` 참고).

**기본값**: `[0, 1, -1, 0.0, 1.0, -1.0, "", "__main__"]`

**타입**: `list[str | int | float]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    allow-magic-values = [42, 3.14, "special"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    allow-magic-values = [42, 3.14, "special"]
    ```

---

#### [`extend-allow-magic-values`](#lint_pylint_extend-allow-magic-values) {: #lint_pylint_extend-allow-magic-values }
<span id="extend-allow-magic-values"></span>

[`allow-magic-values`](#lint_pylint_allow-magic-values)에 포함된 항목에 더해 "매직 값"으로 사용될 때 무시할 리터럴 값입니다(`PLR2004` 참고).

**기본값**: `[]`

**타입**: `list[str | int | float]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    extend-allow-magic-values = [42, 3.14, "magic"]
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    extend-allow-magic-values = [42, 3.14, "magic"]
    ```

---

#### [`max-args`](#lint_pylint_max-args) {: #lint_pylint_max-args }
<span id="max-args"></span>

함수 또는 메서드 정의에 허용되는 최대 인수 수입니다(`PLR0913` 참고).

**기본값**: `5`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-args = 10
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-args = 10
    ```

---

#### [`max-bool-expr`](#lint_pylint_max-bool-expr) {: #lint_pylint_max-bool-expr }
<span id="max-bool-expr"></span>

단일 `if` 문 안에 허용되는 최대 불리언 표현식 수입니다(`PLR0916` 참고).

**기본값**: `5`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-bool-expr = 10
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-bool-expr = 10
    ```

---

#### [`max-branches`](#lint_pylint_max-branches) {: #lint_pylint_max-branches }
<span id="max-branches"></span>

함수 또는 메서드 본문에 허용되는 최대 분기 수입니다(`PLR0912` 참고).

**기본값**: `12`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-branches = 15
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-branches = 15
    ```

---

#### [`max-locals`](#lint_pylint_max-locals) {: #lint_pylint_max-locals }
<span id="max-locals"></span>

함수 또는 메서드 본문에 허용되는 최대 지역 변수 수입니다(`PLR0914` 참고).

**기본값**: `15`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-locals = 20
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-locals = 20
    ```

---

#### [`max-nested-blocks`](#lint_pylint_max-nested-blocks) {: #lint_pylint_max-nested-blocks }
<span id="max-nested-blocks"></span>

함수 또는 메서드 본문 안에 허용되는 최대 중첩 블록 수입니다(`PLR1702` 참고).

**기본값**: `5`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-nested-blocks = 10
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-nested-blocks = 10
    ```

---

#### [`max-positional-args`](#lint_pylint_max-positional-args) {: #lint_pylint_max-positional-args }
<span id="max-positional-args"></span>

함수 또는 메서드 정의에 허용되는 최대 위치 인수 수입니다(`PLR0917` 참고).

지정하지 않으면 기본값은 `max-args`의 값입니다.

**기본값**: `5`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-positional-args = 3
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-positional-args = 3
    ```

---

#### [`max-public-methods`](#lint_pylint_max-public-methods) {: #lint_pylint_max-public-methods }
<span id="max-public-methods"></span>

클래스에 허용되는 최대 공개 메서드 수입니다(`PLR0904` 참고).

**기본값**: `20`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-public-methods = 30
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-public-methods = 30
    ```

---

#### [`max-returns`](#lint_pylint_max-returns) {: #lint_pylint_max-returns }
<span id="max-returns"></span>

함수 또는 메서드 본문에 허용되는 최대 return 문 수입니다(`PLR0911` 참고).

**기본값**: `6`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-returns = 10
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-returns = 10
    ```

---

#### [`max-statements`](#lint_pylint_max-statements) {: #lint_pylint_max-statements }
<span id="max-statements"></span>

함수 또는 메서드 본문에 허용되는 최대 문 수입니다(`PLR0915` 참고).

**기본값**: `50`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-statements = 75
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-statements = 75
    ```

---

#### [`max-statements-in-try`](#lint_pylint_max-statements-in-try) {: #lint_pylint_max-statements-in-try }
<span id="max-statements-in-try"></span>

try 절 본문에 허용되는 최대 문 수입니다(`W0717` 참고).

**기본값**: `5`

**타입**: `int`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pylint]
    max-statements-in-try = 10
    ```
=== "ruff.toml"

    ```toml
    [lint.pylint]
    max-statements-in-try = 10
    ```

---

### `lint.pyupgrade`

`pyupgrade` 플러그인의 옵션입니다.

#### [`keep-runtime-typing`](#lint_pyupgrade_keep-runtime-typing) {: #lint_pyupgrade_keep-runtime-typing }
<span id="keep-runtime-typing"></span>

파일이 `from __future__ import annotations`를 임포트하더라도 [PEP 585](https://peps.python.org/pep-0585/)(`List[int]` -> `list[int]`)와 [PEP 604](https://peps.python.org/pep-0604/)(`Union[str, int]` -> `str | int`) 재작성을 하지 않을지 여부입니다.

이 설정은 대상 Python 버전이 각각 3.9와 3.10 미만인 경우에만 적용되며, 런타임에 타입 어노테이션을 파싱하는 기능에 의존하는 Pydantic과 FastAPI 같은 라이브러리를 사용할 때 가장 흔히 쓰입니다. `from __future__ import annotations`를 사용하면 Python이 타입 어노테이션을 문자열로 취급하므로, 보통 이후 Python 버전에 등장하지만 현재 버전에서는 아직 지원되지 않는 언어 기능(예: `str | int`)을 사용할 수 있습니다. 그러나 런타임 타입 어노테이션에 의존하는 라이브러리는 어노테이션이 현재 Python 버전과 호환되지 않으면 동작하지 않게 됩니다.

예를 들어 다음은 `from __future__ import annotations`가 있으므로 유효한 Python 3.8 코드이지만, Python 3.10 이전에서 `str | int`를 사용하면 Pydantic이 런타임에 `TypeError`를 발생시킵니다.

```python
from __future__ import annotations

import pydantic

class Foo(pydantic.BaseModel):
    bar: str | int
```

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pyupgrade]
    # Preserve types, even if a file imports `from __future__ import annotations`.
    keep-runtime-typing = true
    ```
=== "ruff.toml"

    ```toml
    [lint.pyupgrade]
    # Preserve types, even if a file imports `from __future__ import annotations`.
    keep-runtime-typing = true
    ```

---

### `lint.ruff`

`ruff` 플러그인의 옵션

#### [`allowed-markup-calls`](#lint_ruff_allowed-markup-calls) {: #lint_ruff_allowed-markup-calls }
<span id="allowed-markup-calls"></span>

!!! warning "Deprecated"
    이 옵션은 0.10.0에서 사용 중단되었습니다. `allowed-markup-names` 옵션은 구성의 `flake8-bandit` 섹션으로 옮겨졌습니다.

결과를 [`markupsafe.Markup`](https://markupsafe.palletsprojects.com/en/stable/escaping/#markupsafe.Markup)에 안전하게 전달할 수 있는 콜러블 이름의 목록입니다.

정규화된 전체 이름(예: `clean`이 아니라 `bleach.clean`)의 목록을 받습니다.

이 설정은 다음과 같은 코드에서 거짓 양성을 피하는 데 도움이 됩니다.

```python
from bleach import clean
from markupsafe import Markup

cleaned_markup = Markup(clean(some_user_input))
```

여기서는 [`bleach.clean`](https://bleach.readthedocs.io/en/latest/clean.html)을 사용하면 보통 XSS 취약점이 없음이 보장됩니다.

권장하지는 않지만 이 설정으로 다른 종류의 호출을 허용 목록에 넣을 수도 있습니다. 예를 들어 i18n 번역 함수 호출이 있으며, 이것이 얼마나 안전한지는 구현과 번역의 감사가 얼마나 잘 이루어지는지에 달려 있습니다.

또 다른 일반적인 사용 사례는 [`xml.etree.ElementTree.tostring`](https://docs.python.org/3/library/xml.etree.elementtree.html#xml.etree.ElementTree.tostring)처럼 마크업을 생성하는 함수의 출력이나, 잠재적인 사용자 입력의 정제가 이미 내장되어 있거나 렌더링 전에 이루어져야 하는 템플릿 렌더링 엔진의 출력을 감싸는 것입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.ruff]
    allowed-markup-calls = ["bleach.clean", "my_package.sanitize"]
    ```
=== "ruff.toml"

    ```toml
    [lint.ruff]
    allowed-markup-calls = ["bleach.clean", "my_package.sanitize"]
    ```

---

#### [`extend-markup-names`](#lint_ruff_extend-markup-names) {: #lint_ruff_extend-markup-names }
<span id="extend-markup-names"></span>

!!! warning "Deprecated"
    이 옵션은 0.10.0에서 사용 중단되었습니다. `extend-markup-names` 옵션은 구성의 `flake8-bandit` 섹션으로 옮겨졌습니다.

[`markupsafe.Markup`](https://markupsafe.palletsprojects.com/en/stable/escaping/#markupsafe.Markup)처럼 동작하는 추가 콜러블 이름의 목록입니다.

정규화된 전체 이름(예: `literal`이 아니라 `webhelpers.html.literal`)의 목록을 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.ruff]
    extend-markup-names = ["webhelpers.html.literal", "my_package.Markup"]
    ```
=== "ruff.toml"

    ```toml
    [lint.ruff]
    extend-markup-names = ["webhelpers.html.literal", "my_package.Markup"]
    ```

---

#### [`parenthesize-tuple-in-subscript`](#lint_ruff_parenthesize-tuple-in-subscript) {: #lint_ruff_parenthesize-tuple-in-subscript }
<span id="parenthesize-tuple-in-subscript"></span>

튜플을 키로 사용하는 항목에 접근할 때 튜플을 괄호로 묶는 것을 선호할지 여부입니다(`RUF031` 참고).

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.ruff]
    # Make it a violation to use a tuple in a subscript without parentheses.
    parenthesize-tuple-in-subscript = true
    ```
=== "ruff.toml"

    ```toml
    [lint.ruff]
    # Make it a violation to use a tuple in a subscript without parentheses.
    parenthesize-tuple-in-subscript = true
    ```

---

#### [`strictly-empty-init-modules`](#lint_ruff_strictly-empty-init-modules) {: #lint_ruff_strictly-empty-init-modules }
<span id="strictly-empty-init-modules"></span>

`__init__.py` 파일에 임포트와 `__all__` 할당을 포함한 어떤 코드도 없도록 요구할지 여부입니다(`RUF067` 참고). 모듈 독스트링과 어트리뷰트 독스트링은 여전히 허용됩니다.

**기본값**: `false`

**타입**: `bool`

**사용 예시**:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.ruff]
    # Make it a violation to include any code, including imports, in `__init__.py`
    strictly-empty-init-modules = true
    ```
=== "ruff.toml"

    ```toml
    [lint.ruff]
    # Make it a violation to include any code, including imports, in `__init__.py`
    strictly-empty-init-modules = true
    ```

---
