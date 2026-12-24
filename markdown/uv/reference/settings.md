<!-- 원문: https://docs.astral.sh/uv/reference/settings/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

## 프로젝트 메타데이터
### [`build-constraint-dependencies`](#build-constraint-dependencies) {: #build-constraint-dependencies }

빌드 의존성을 해석할 때 적용할 제약 조건입니다.

빌드 제약 조건은 해석이나 설치 중에 패키지를 빌드할 때 선택되는 빌드 의존성의 버전을 제한하는 데 사용합니다.

패키지를 제약 조건으로 포함해도 빌드 중에 그 패키지의 설치가 유발되지는 *않습니다*. 해당 패키지는 프로젝트의 빌드 의존성 그래프 어딘가에서 따로 요청되어야 합니다.

!!! note
    `uv lock`, `uv sync`, `uv run`에서 uv는 워크스페이스 루트에 있는 `pyproject.toml`의 `build-constraint-dependencies`만 읽으며, 다른 워크스페이스 멤버나 `uv.toml` 파일의 선언은 무시합니다.

다운로드한 빌드 의존성 아카이브를 검증하기 위해 해시를 포함할 수 있습니다. 해시를 제공하려면 `requirement`와 `hashes`가 있는 테이블을 사용하세요. uv는 이 해시를 `uv.lock`에 기록합니다.

**기본값**: `[]`

**타입**: `list[str | dict]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
# Ensure that the setuptools v60.0.0 is used whenever a package has a build dependency
# on setuptools.
build-constraint-dependencies = ["setuptools==60.0.0"]
```

---

### [`conflicts`](#conflicts) {: #conflicts }

서로 충돌하는(즉, 상호 배타적인) extra 또는 의존성 그룹의 모음을 선언합니다.

충돌 선언은 둘 이상의 extra가 서로 호환되지 않는 의존성을 가질 때 유용합니다. 예를 들어 extra `foo`는 `numpy==2.0.0`에 의존하고 extra `bar`는 `numpy==2.1.0`에 의존할 수 있습니다. 이러한 의존성은 충돌하지만, 사용자가 `foo`와 `bar`를 동시에 활성화할 것으로 예상되지 않는 경우라면 비호환성에도 불구하고 프로젝트에 대한 범용 해석(universal resolution)을 생성할 수 있습니다.

이러한 충돌을 명시하면 uv는 특정 extra와 그룹의 조합이 상호 배타적이라는 점을 고려하여 프로젝트에 대한 범용 해석을 생성할 수 있습니다. 그 대신, 사용자가 충돌하는 두 extra를 모두 활성화하려고 하면 설치가 실패합니다.

**기본값**: `[]`

**타입**: `list[list[dict]]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
# Require that `package[extra1]` and `package[extra2]` are resolved
# in different forks so that they cannot conflict with one another.
conflicts = [
    [
        { extra = "extra1" },
        { extra = "extra2" },
    ]
]

# Require that the dependency groups `group1` and `group2`
# are resolved in different forks so that they cannot conflict
# with one another.
conflicts = [
    [
        { group = "group1" },
        { group = "group2" },
    ]
]
```

---

### [`constraint-dependencies`](#constraint-dependencies) {: #constraint-dependencies }

프로젝트의 의존성을 해석할 때 적용할 제약 조건입니다.

제약 조건은 해석 중에 선택되는 의존성의 버전을 제한하는 데 사용합니다.

패키지를 제약 조건으로 포함해도 그 자체로 패키지의 설치가 유발되지는 *않습니다*. 해당 패키지는 프로젝트의 직접 의존성이나 전이 의존성 어딘가에서 따로 요청되어야 합니다.

!!! note
    `uv lock`, `uv sync`, `uv run`에서 uv는 워크스페이스 루트에 있는 `pyproject.toml`의 `constraint-dependencies`만 읽으며, 다른 워크스페이스 멤버나 `uv.toml` 파일의 선언은 무시합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
# Ensure that the grpcio version is always less than 1.65, if it's requested by a
# direct or transitive dependency.
constraint-dependencies = ["grpcio<1.65"]
```

---

### [`default-groups`](#default-groups) {: #default-groups }

기본으로 설치할 `dependency-groups`의 목록입니다.

모든 그룹을 기본으로 활성화하는 리터럴 `"all"`일 수도 있습니다.

**기본값**: `["dev"]`

**타입**: `str | list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
default-groups = ["docs"]
```

---

### [`dependency-groups`](#dependency-groups) {: #dependency-groups }

`dependency-groups`에 대한 추가 설정입니다.

현재는 의존성 그룹에 `requires-python` 제약 조건을 추가하는 데에만 사용할 수 있습니다(보통 개발 도구의 Python 요구 버전이 실제 프로젝트보다 높다는 것을 uv에 알리기 위해 사용합니다).

이 설정으로 의존성 그룹을 정의할 수는 없습니다. 의존성 그룹을 정의하려면 최상위 `[dependency-groups]` 테이블을 사용하세요.

**기본값**: `[]`

**타입**: `dict`

**사용 예**:

```toml title="pyproject.toml"

[tool.uv.dependency-groups]
my-group = {requires-python = ">=3.12"}
```

---

### [`dev-dependencies`](#dev-dependencies) {: #dev-dependencies }

프로젝트의 개발 의존성입니다.

개발 의존성은 `uv run`과 `uv sync`에서 기본으로 설치되지만, 프로젝트의 게시된 메타데이터에는 나타나지 않습니다.

이 필드는 더 이상 사용을 권장하지 않습니다. 대신 개발 의존성을 선언하는 표준화된 방법인 `dependency-groups.dev` 필드를 사용하세요. `tool.uv.dev-dependencies`와 `dependency-groups.dev`의 내용을 합쳐 `dev` 의존성 그룹의 최종 요구 사항을 결정합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
dev-dependencies = ["ruff==0.5.0"]
```

---

### [`environments`](#environments) {: #environments }

의존성을 해석할 대상이 되는 지원 환경의 목록입니다.

기본적으로 uv는 `uv lock` 작업 중에 가능한 모든 환경에 대해 해석합니다. 그러나 지원 환경의 집합을 제한하여 성능을 높이고 해 공간에서 충족할 수 없는 분기를 피할 수 있습니다.

이 환경은 `uv pip compile`을 `--universal` 플래그와 함께 호출할 때도 적용됩니다.

**기본값**: `[]`

**타입**: `str | list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
# Resolve for macOS, but not for Linux or Windows.
environments = ["sys_platform == 'darwin'"]
```

---

### [`exclude-dependencies`](#exclude-dependencies) {: #exclude-dependencies }

프로젝트의 의존성을 해석할 때 제외할 의존성입니다.

제외는 다른 패키지가 요청하는지와 관계없이 해석 중에 패키지가 선택되지 않도록 하는 데 사용합니다. 패키지를 제외하면 의존성 목록에서 완전히 생략됩니다.

패키지를 제외 항목으로 포함하면 전이 의존성이 요청하더라도 설치되지 않습니다. 선택적 의존성을 제거하거나 의존성이 깨진 패키지를 우회할 때 유용합니다.

`package`와 `dependencies`가 있는 테이블을 사용하면 제외를 특정 패키지 버전이 선언한 의존성으로 한정할 수 있습니다. `package` 테이블은 의존성을 제외할 패키지를 `name`과 선택 사항인 `version`으로 식별합니다. `version`을 생략하면 제외가 그 패키지의 모든 버전에 적용됩니다. 특정 버전 항목은 모든 버전 항목보다 우선합니다.

!!! note
    `uv lock`, `uv sync`, `uv run`에서 uv는 워크스페이스 루트에 있는 `pyproject.toml`의 `exclude-dependencies`만 읽으며, 다른 워크스페이스 멤버나 `uv.toml` 파일의 선언은 무시합니다.

**기본값**: `[]`

**타입**: `list[str | dict]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
# Exclude Werkzeug from being installed, even if transitive dependencies request it.
exclude-dependencies = [
    "werkzeug",
    { package = { name = "flask", version = "3.0.0" }, dependencies = ["itsdangerous"] },
]
```

---

### [`index`](#index) {: #index }

의존성을 해석할 때 사용할 인덱스입니다.

[PEP 503](https://peps.python.org/pep-0503/)(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.

인덱스는 정의된 순서대로 고려되므로 가장 먼저 정의된 인덱스의 우선순위가 가장 높습니다. 또한 이 설정으로 제공한 인덱스는 [`index_url`](#index-url) 또는 [`extra_index_url`](#extra-index-url)로 지정한 인덱스보다 우선순위가 높습니다. 다른 [인덱스 전략](#index-strategy)을 지정하지 않는 한, uv는 주어진 패키지를 포함하는 첫 번째 인덱스만 고려합니다.

인덱스를 `explicit = true`로 표시하면 다음과 같이 `[tool.uv.sources]`를 통해 명시적으로 선택한 의존성에만 사용됩니다.

```toml
[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cu130"
explicit = true

[tool.uv.sources]
torch = { index = "pytorch" }
```

인덱스를 `default = true`로 표시하면 우선순위 목록의 끝으로 이동하여 패키지를 해석할 때 가장 낮은 우선순위를 갖습니다. 또한 인덱스를 기본으로 표시하면 PyPI 기본 인덱스가 비활성화됩니다.

**기본값**: `[]`

**타입**: `dict`

**사용 예**:

```toml title="pyproject.toml"

[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cu130"
```

---

### [`managed`](#managed) {: #managed }

프로젝트를 uv가 관리하는지 여부입니다. `false`이면 `uv run`을 호출할 때 uv가 프로젝트를 무시합니다.

**기본값**: `true`

**타입**: `bool`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
managed = false
```

---

### [`minimum-libc-version`](#minimum-libc-version) {: #minimum-libc-version }

Linux용으로 해석할 때 지원할 최소 libc 버전입니다.

범용 해석 중에 wheel이 `required-environments`를 충족하려면 구성된 libc 버전을 지원해야 합니다. 예를 들어 `{ glibc = "2.31" }`은 `manylinux_2_17` wheel은 충족하는 것으로 인정하지만 `manylinux_2_34` wheel은 인정하지 않습니다. 설치할 때 현재 시스템에 가장 적합한 wheel을 선택할 수 있도록 둘 다 잠금 파일에 유지됩니다. 생략한 libc는 요구되지 않습니다.

지원할 Linux 아키텍처를 지정하려면 `required-environments`를 사용하세요. 구성된 각 libc 버전에는 해당 환경과 호환되는 wheel이 필요합니다. 일반 Linux wheel은 libc를 제한하지 않으므로 어느 구현이든 충족할 수 있습니다. 사용 가능한 소스 배포판이 있는 패키지는 여전히 선택될 수 있습니다.

이 설정은 `uv lock`과 `uv pip compile --universal`에 적용됩니다.

이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다. 경고를 끄려면 `--preview-features minimum-libc-version`을 사용하거나 `preview-features = ["minimum-libc-version"]`을 구성하세요.

**기본값**: `None`

**타입**: `dict[str, str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
preview-features = ["minimum-libc-version"]
required-environments = [
    "sys_platform == 'linux' and platform_machine == 'x86_64'",
    "sys_platform == 'linux' and platform_machine == 'aarch64'",
]
minimum-libc-version = { glibc = "2.31" }
```

---

### [`override-dependencies`](#override-dependencies) {: #override-dependencies }

프로젝트의 의존성을 해석할 때 적용할 재정의입니다.

재정의는 다른 패키지가 요청한 버전과 관계없이, 그리고 그 버전을 선택하는 것이 일반적으로 잘못된 해석에 해당하는지와 관계없이 패키지의 특정 버전을 강제로 선택하는 데 사용합니다.

제약 조건은 구성 패키지의 요구 사항과 결합된다는 점에서 *추가적*인 반면, 재정의는 구성 패키지의 요구 사항을 완전히 대체한다는 점에서 *절대적*입니다.

패키지를 재정의로 포함해도 그 자체로 패키지의 설치가 유발되지는 *않습니다*. 해당 패키지는 프로젝트의 직접 의존성이나 전이 의존성 어딘가에서 따로 요청되어야 합니다.

`package`와 `dependencies`가 있는 테이블을 사용하면 재정의를 특정 패키지 버전이 선언한 의존성으로 한정할 수 있습니다. `package` 테이블은 의존성을 재정의할 패키지를 `name`과 선택 사항인 `version`으로 식별합니다. `version`을 생략하면 재정의가 그 패키지의 모든 버전에 적용됩니다. `dependencies`의 요구 사항은 이름이 같은 의존성을 대체하고, 패키지가 선언하지 않은 의존성은 추가합니다. `dependencies`에 나열하지 않은 의존성은 변경되지 않습니다.

범위가 지정된 재정의는 현재 레지스트리 버전 지정자만 지원합니다. Git 소스를 포함한 직접 URL 및 경로 소스와 명시적 인덱스는 지원하지 않습니다.

!!! note
    `uv lock`, `uv sync`, `uv run`에서 uv는 워크스페이스 루트에 있는 `pyproject.toml`의 `override-dependencies`만 읽으며, 다른 워크스페이스 멤버나 `uv.toml` 파일의 선언은 무시합니다.

**기본값**: `[]`

**타입**: `list[str | dict]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
override-dependencies = [
    # Always install Werkzeug 2.3.0.
    "werkzeug==2.3.0",
    # Use itsdangerous 2.1.2 when requested by Flask 3.0.0.
    { package = { name = "flask", version = "3.0.0" }, dependencies = ["itsdangerous==2.1.2"] },
]
```

---

### [`package`](#package) {: #package }

프로젝트를 Python 패키지로 간주할지, 패키지가 아닌("가상") 프로젝트로 간주할지 여부입니다.

패키지는 빌드되어 가상 환경에 편집 가능 모드로 설치되므로 빌드 백엔드가 필요합니다. 반면 가상 프로젝트는 빌드되거나 설치되지 *않으며*, 그 의존성만 가상 환경에 포함됩니다.

패키지를 만들려면 `pyproject.toml`에 `build-system`이 있어야 하고, 프로젝트가 빌드 백엔드가 기대하는 구조(예: `src` 레이아웃)를 따라야 합니다.

**기본값**: `true`

**타입**: `bool`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
package = false
```

---

### [`proxy-index`](#proxy-index) {: #proxy-index }

패키지를 해석하고 다운로드할 때 사용할 프록시 인덱스입니다.

`proxy-for`는 업스트림 인덱스를 이름 또는 Simple API URL로 선택합니다. uv는 프록시의 `url`에서 패키지를 조회하고 프록시의 `artifact-base-url` 아래에서 파일을 다운로드합니다.

잠금 파일에는 업스트림 인덱스 URL을 기록합니다. 패키지 파일 URL의 경우 uv는 프록시의 `artifact-base-url`을 업스트림 인덱스의 `artifact-base-url`로 바꿉니다.

**기본값**: `[]`

**타입**: `dict`

**사용 예**:

```toml title="pyproject.toml"

[[tool.uv.index]]
name = "pypi"
url = "https://pypi.org/simple/"
default = true

[[tool.uv.proxy-index]]
name = "socket"
url = "https://proxy.example.com/simple/"
artifact-base-url = "https://proxy.example.com/files/"
proxy-for = "pypi"
```

---

### [`required-environments`](#required-environments) {: #required-environments }

소스 배포판이 없는 패키지에 대해 필요한 플랫폼의 목록입니다.

패키지에 소스 배포판이 없으면 빌드된 배포판(wheel)이 지원하는 플랫폼에서만 사용할 수 있습니다. 예를 들어 패키지가 Linux용 wheel만 게시하면 macOS나 Windows에는 설치할 수 없습니다.

기본적으로 uv는 각 패키지가 지정된 Python 버전과 호환되는 wheel을 하나 이상 포함하도록 요구합니다. `required-environments` 설정을 사용하면 해석 결과에 특정 플랫폼용 wheel이 포함되도록 보장하고, 그러한 wheel이 없으면 실패하게 할 수 있습니다.

`environments` 설정은 uv가 의존성을 해결할 때 고려할 환경의 집합을 _제한하는_ 반면, `required-environments`는 uv가
의존성을 해결할 때 _반드시_ 지원해야 하는 플랫폼의 집합을 _확장합니다_.

예를 들어 `environments = ["sys_platform == 'darwin'"]`은 uv가 macOS에 대해서만 해석하도록 제한합니다(Linux와 Windows는 무시). 반면 `required-environments = ["sys_platform == 'darwin'"]`은 소스 배포판이 없는 모든 패키지가 설치 가능하려면 macOS용 wheel을 포함할 것을 *요구*합니다.

**기본값**: `[]`

**타입**: `str | list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv]
# Require that the package is available on the following platforms:
required-environments = [
    # macOS on Apple Silicon (ARM)
    "sys_platform == 'darwin' and platform_machine == 'arm64'",
    # Linux on x86_64 (Intel/AMD)
    "sys_platform == 'linux' and platform_machine == 'x86_64'",
    # Windows on x86_64 (Intel/AMD)
    "sys_platform == 'win32' and platform_machine == 'AMD64'",
]
```

---

### [`sources`](#sources) {: #sources }

의존성을 해석할 때 사용할 소스입니다.

`tool.uv.sources`는 개발 중에 반영되는 추가 소스로 의존성 메타데이터를 보강합니다. 의존성 소스는 Git 저장소, URL, 로컬 경로 또는 대체 레지스트리일 수 있습니다.

자세한 내용은 [의존성](../concepts/projects/dependencies.md)을 참고하세요.

**기본값**: `{}`

**타입**: `dict`

**사용 예**:

```toml title="pyproject.toml"

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx", tag = "0.27.0" }
pytest = { url = "https://files.pythonhosted.org/packages/6b/77/7440a06a8ead44c7757a64362dd22df5760f9b12dc5f11b6188cd2fc27a0/pytest-8.3.3-py3-none-any.whl" }
pydantic = { path = "/path/to/pydantic", editable = true }
```

---

### `build-backend`

uv 빌드 백엔드(`uv_build`)에 대한 설정입니다.

이 설정은 `uv_build` 백엔드를 사용할 때만 적용되며, 다른 빌드 백엔드(예: hatchling)에는 자체 구성이 있습니다.

glob을 받는 모든 옵션은 [PEP 639](https://packaging.python.org/en/latest/specifications/glob-patterns/)의 이식 가능한 glob 패턴을 사용합니다.

#### [`data`](#build-backend_data) {: #build-backend_data }
<span id="data"></span>

wheel에 포함할 데이터입니다.

각 항목은 디렉터리이며, 그 내용은 wheel의 `<name>-<version>.data/(purelib|platlib|headers|scripts|data)`에 있는 해당 디렉터리로 복사됩니다. 설치 시 이 데이터는 <https://docs.python.org/3.12/library/sysconfig.html#installation-paths>에 정의된 대상 위치로 이동합니다. 보통 작은 데이터 파일은 데이터 포함 기능을 사용하는 대신 Python 모듈 안에 넣어 포함합니다.

- `scripts`: 실행 파일용 디렉터리에 설치됩니다. Unix에서는 `<venv>/bin`, Windows에서는 `<venv>\Scripts`입니다. 이 디렉터리는 가상 환경이 활성화되거나 `uv run`을 사용할 때 `PATH`에 추가되므로, 이 데이터 유형을 사용해 추가 바이너리를 설치할 수 있습니다. Python 진입점에는 대신 `project.scripts`를 사용하는 것을 고려하세요.
- `data`: virtualenv 환경 루트 위에 설치됩니다.

    경고: 기존 파일을 덮어쓸 수 있습니다!

- `headers`: include 디렉터리에 설치됩니다. 이 패키지를 빌드 요구 사항으로 사용하여 Python 패키지를 빌드하는 컴파일러는 include 디렉터리에서 추가 헤더 파일을 찾습니다.
- `purelib` 및 `platlib`: `site-packages` 디렉터리에 설치됩니다. 이 두 옵션은 사용하지 않는 것이 좋습니다.

**기본값**: `{}`

**타입**: `dict[str, str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
data = { headers = "include/headers", scripts = "bin" }
```

---

#### [`default-excludes`](#build-backend_default-excludes) {: #build-backend_default-excludes }
<span id="default-excludes"></span>

`false`로 설정하면 기본 제외 항목이 적용되지 않습니다.

기본 제외 항목: `__pycache__`, `*.pyc`, `*.pyo`.

**기본값**: `true`

**타입**: `bool`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
default-excludes = false
```

---

#### [`module-name`](#build-backend_module-name) {: #build-backend_module-name }
<span id="module-name"></span>

`module-root` 안에 있는 모듈 디렉터리의 이름입니다.

기본 모듈 이름은 패키지 이름의 점과 대시를 밑줄로 바꾼 것입니다.

패키지 이름은 유효한 Python 식별자여야 하며, 디렉터리에는 `__init__.py`가 있어야 합니다. 예외는 스텁 패키지로, 이름이 `-stubs`로 끝나고 그 앞부분이 모듈 이름이며 `__init__.pyi` 파일을 포함합니다.

단일 모듈이 있는 네임스페이스 패키지의 경우 `foo.bar` 또는 `foo-stubs.bar`처럼 점으로 구분된 경로를 사용할 수 있습니다.

여러 모듈이 있는 네임스페이스 패키지의 경우 `["foo", "bar"]`처럼 경로가 목록일 수 있습니다. 패키지마다 단일 모듈을 사용하고, 여러 패키지는 워크스페이스로 나누는 것을 권장합니다.

이 옵션을 사용하면 이름은 다르지만 모듈 이름이 같은 두 패키지를 만들 위험이 있습니다. 그러한 패키지를 함께 설치하면 동작이 정의되지 않으며, 파일이나 디렉터리 트리가 손상되는 경우가 많습니다.

**기본값**: `None`

**타입**: `str | list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
module-name = "sklearn"
```

---

#### [`module-root`](#build-backend_module-root) {: #build-backend_module-root }
<span id="module-root"></span>

모듈 디렉터리를 포함하는 디렉터리입니다.

일반적인 값은 `src`(src 레이아웃, 기본값) 또는 빈 경로(flat 레이아웃)입니다.

**기본값**: `"src"`

**타입**: `str`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
module-root = ""
```

---

#### [`namespace`](#build-backend_namespace) {: #build-backend_namespace }
<span id="namespace"></span>

네임스페이스 패키지를 빌드합니다.

둘 이상의 루트 `__init__.py`를 허용하는 PEP 420 암시적 네임스페이스 패키지를 빌드합니다.

네임스페이스 패키지에 여러 개의 루트 `__init__.py`가 있을 때 이 옵션을 사용하세요. 루트 `__init__.py`가 하나인 네임스페이스 패키지에는 대신 점으로 구분된 `module-name`을 사용하세요.

점으로 구분된 `module-name`과 `namespace = true`를 비교하면, 아래의 첫 번째 예는 `module-name = "cloud.database"`로 표현할 수 있습니다. 루트 `__init__.py`가 `database` 하나이기 때문입니다. 두 번째 예에는 세 개의 루트(`cloud.database`, `cloud.database_pro`, `billing.modules.database_pro`)가 있으므로 `namespace = true`가 필요합니다.

```text
src
└── cloud
    └── database
        ├── __init__.py
        ├── query_builder
        │   └── __init__.py
        └── sql
            ├── parser.py
            └── __init__.py
```

```text
src
├── cloud
│   ├── database
│   │   ├── __init__.py
│   │   ├── query_builder
│   │   │   └── __init__.py
│   │   └── sql
│   │       ├── __init__.py
│   │       └── parser.py
│   └── database_pro
│       ├── __init__.py
│       └── query_builder.py
└── billing
    └── modules
        └── database_pro
            ├── __init__.py
            └── sql.py
```

**기본값**: `false`

**타입**: `bool`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
namespace = true
```

---

#### [`source-exclude`](#build-backend_source-exclude) {: #build-backend_source-exclude }
<span id="source-exclude"></span>

소스 배포판에서 제외할 파일과 디렉터리를 지정하는 glob 표현식입니다.

소스 트리에서 빌드한 wheel이 소스 배포판에서 빌드한 wheel과 일치하도록 이 제외 항목은 wheel에도 적용됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
source-exclude = ["*.bin"]
```

---

#### [`source-include`](#build-backend_source-include) {: #build-backend_source-include }
<span id="source-include"></span>

소스 배포판에 추가로 포함할 파일과 디렉터리를 지정하는 glob 표현식입니다.

`pyproject.toml`과 모듈 디렉터리의 내용은 항상 포함됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
source-include = ["tests/**"]
```

---

#### [`wheel-exclude`](#build-backend_wheel-exclude) {: #build-backend_wheel-exclude }
<span id="wheel-exclude"></span>

wheel에서 제외할 파일과 디렉터리를 지정하는 glob 표현식입니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.build-backend]
wheel-exclude = ["*.bin"]
```

---

### `workspace`

#### [`exclude`](#workspace_exclude) {: #workspace_exclude }
<span id="exclude"></span>

워크스페이스 멤버에서 제외할 패키지입니다. 패키지가 `members`와 `exclude` 모두에 일치하면 제외됩니다.

glob과 명시적 경로를 모두 지원합니다.

glob 구문에 대한 자세한 내용은 [`glob` 문서](https://docs.rs/glob/latest/glob/struct.Pattern.html)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.workspace]
exclude = ["member1", "path/to/member2", "libs/*"]
```

---

#### [`members`](#workspace_members) {: #workspace_members }
<span id="members"></span>

워크스페이스 멤버로 포함할 패키지입니다.

glob과 명시적 경로를 모두 지원합니다.

glob 구문에 대한 자세한 내용은 [`glob` 문서](https://docs.rs/glob/latest/glob/struct.Pattern.html)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

```toml title="pyproject.toml"
[tool.uv.workspace]
members = ["member1", "path/to/member2", "libs/*"]
```

---

## 구성
### [`add-bounds`](#add-bounds) {: #add-bounds }

의존성을 추가할 때 사용할 기본 버전 지정자입니다.

프로젝트에 의존성을 추가할 때 제약 조건이나 URL을 제공하지 않으면, 호환되는 최신 패키지 버전을 기준으로 제약 조건이 추가됩니다. 기본적으로 `>=1.2.3`과 같은 하한 제약 조건을 사용합니다.

`--frozen`을 지정하면 해석을 수행하지 않으며, 의존성은 항상 제약 조건 없이 추가됩니다.

이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.

**기본값**: `"lower"`

**가능한 값**:

- `"lower"`: 하한만 지정합니다. 예: `>=1.2.3`
- `"major"`: semver의 캐럿과 비슷하게 같은 메이저 버전을 허용합니다. 예: `>=1.2.3, <2.0.0`
- `"minor"`: semver의 틸드와 비슷하게 같은 마이너 버전을 허용합니다. 예: `>=1.2.3, <1.3.0`
- `"exact"`: 정확한 버전으로 고정합니다. 예: `==1.2.3`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    add-bounds = "major"
    ```
=== "uv.toml"

    ```toml
    add-bounds = "major"
    ```

---

### [`allow-insecure-host`](#allow-insecure-host) {: #allow-insecure-host }

호스트에 대한 안전하지 않은 연결을 허용합니다.

호스트 이름(예: `localhost`), 호스트와 포트 쌍(예: `localhost:8080`) 또는 URL(예: `https://localhost`)을 받습니다.

경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. `--allow-insecure-host`는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    allow-insecure-host = ["localhost:8080"]
    ```
=== "uv.toml"

    ```toml
    allow-insecure-host = ["localhost:8080"]
    ```

---

### [`attestations`](#attestations) {: #attestations }

PEP 740 게시 증명(attestation)을 생성할 시점을 제어합니다.

`pypi-attestations` 미리 보기 기능을 활성화하면 uv는 PyPI 또는 TestPyPI에서 신뢰할 수 있는 게시(trusted publishing)를 사용할 때 기본적으로 배포판에 서명합니다. 다른 인덱스에서도 서명을 요구하려면 `always`를, 이미 존재하는 증명만 업로드하려면 `never`를 사용하세요.

서명하면 파일 이름과 다이제스트를 Sigstore의 공개 인스턴스로 보내고, 서명 신원과 서명을 공개 투명성 로그에 기록합니다.

**기본값**: `never`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    attestations = "always"
    ```
=== "uv.toml"

    ```toml
    attestations = "always"
    ```

---

### [`cache-dir`](#cache-dir) {: #cache-dir }

캐시 디렉터리의 경로입니다.

기본값은 Linux와 macOS에서는 `$XDG_CACHE_HOME/uv` 또는 `$HOME/.cache/uv`이고, Windows에서는 `%LOCALAPPDATA%\uv\cache`입니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

cache-dir = "./.uv_cache"
```

---

### [`cache-keys`](#cache-keys) {: #cache-keys }

프로젝트의 빌드를 캐시할 때 고려할 키입니다.

캐시 키를 사용하면 수정되었을 때 재빌드를 유발할 파일이나 디렉터리를 지정할 수 있습니다. 기본적으로 uv는 프로젝트 디렉터리의 `pyproject.toml`, `setup.py`, `setup.cfg` 파일이 수정되거나 `src` 디렉터리가 추가 또는 제거될 때마다 프로젝트를 다시 빌드합니다. 즉, 다음과 같습니다.

```toml
cache-keys = [{ file = "pyproject.toml" }, { file = "setup.py" }, { file = "setup.cfg" }, { dir = "src" }]
```

예를 들어 프로젝트가 동적 메타데이터를 사용하여 `requirements.txt` 파일에서 의존성을 읽는다면, `cache-keys = [{ file = "requirements.txt" }, { file = "pyproject.toml" }]`를 지정하여 `requirements.txt` 파일이 수정될 때마다 프로젝트가 다시 빌드되도록 할 수 있습니다(`pyproject.toml`도 함께 감시합니다).

[`glob`](https://docs.rs/glob/0.3.1/glob/struct.Pattern.html) 크레이트의 구문을 따르는 glob을 지원합니다. 예를 들어 프로젝트 디렉터리나 그 하위 디렉터리의 `.toml` 파일이 수정될 때마다 캐시를 무효화하려면 `cache-keys = [{ file = "**/*.toml" }]`를 지정할 수 있습니다. uv가 변경된 파일이 있는지 확인하기 위해 파일 시스템을 순회해야 할 수 있으므로 glob을 사용하면 비용이 클 수 있습니다.

캐시 키에는 버전 관리 정보도 포함할 수 있습니다. 예를 들어 프로젝트가 `setuptools_scm`을 사용하여 Git 커밋에서 버전을 읽는다면, `cache-keys = [{ git = { commit = true } }, { file = "pyproject.toml" }]`를 지정하여 현재 Git 커밋 해시를 캐시 키에 포함할 수 있습니다(`pyproject.toml`도 함께 포함됩니다). `cache-keys = [{ git = { commit = true, tags = true } }]`를 통해 Git 태그도 지원합니다.

캐시 키에는 환경 변수도 포함할 수 있습니다. 예를 들어 프로젝트의 동작이 `MACOSX_DEPLOYMENT_TARGET`이나 다른 환경 변수에 따라 결정된다면, `cache-keys = [{ env = "MACOSX_DEPLOYMENT_TARGET" }]`를 지정하여 환경 변수가 변경될 때마다 캐시를 무효화할 수 있습니다.

캐시 키는 이를 지정한 `pyproject.toml`이 정의하는 프로젝트에만 영향을 미치며(예를 들어 워크스페이스의 모든 멤버에 영향을 미치지 않습니다), 모든 경로와 glob은 프로젝트 디렉터리를 기준으로 해석됩니다.

**기본값**: `[{ file = "pyproject.toml" }, { file = "setup.py" }, { file = "setup.cfg" }]`

**타입**: `list[dict]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    cache-keys = [{ file = "pyproject.toml" }, { file = "requirements.txt" }, { git = { commit = true } }]
    ```
=== "uv.toml"

    ```toml
    cache-keys = [{ file = "pyproject.toml" }, { file = "requirements.txt" }, { git = { commit = true } }]
    ```

---

### [`check-url`](#check-url) {: #check-url }

중복 업로드를 건너뛰기 위해 인덱스 URL에서 기존 파일을 확인합니다.

이 옵션을 사용하면 전체가 아닌 일부 파일만 업로드된 뒤 실패한 게시를 다시 시도할 수 있으며, 같은 파일을 병렬로 업로드하여 발생하는 오류도 처리합니다.

업로드하기 전에 인덱스를 확인합니다. 정확히 같은 파일이 인덱스에 이미 있으면 그 파일은 업로드하지 않습니다. 업로드 중에 오류가 발생하면 동일한 파일이 병렬로 두 번 업로드된 경우를 처리하기 위해 인덱스를 다시 확인합니다.

정확한 동작은 인덱스에 따라 다릅니다. PyPI에 업로드할 때는 `--check-url` 없이도 같은 파일의 업로드가 성공하지만, 대부분의 다른 인덱스에서는 오류가 발생합니다.

인덱스는 지원되는 해시(SHA-256, SHA-384 또는 SHA-512) 중 하나를 제공해야 합니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    check-url = "https://test.pypi.org/simple"
    ```
=== "uv.toml"

    ```toml
    check-url = "https://test.pypi.org/simple"
    ```

---

### [`compile-bytecode`](#compile-bytecode) {: #compile-bytecode }

설치 후 Python 파일을 바이트코드로 컴파일합니다.

기본적으로 uv는 Python(`.py`) 파일을 바이트코드(`__pycache__/*.pyc`)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.

활성화하면 uv는 일관성을 위해 site-packages 디렉터리 전체(현재 작업으로 수정되지 않는 패키지 포함)를 처리합니다. pip와 마찬가지로 오류도 무시합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    compile-bytecode = true
    ```
=== "uv.toml"

    ```toml
    compile-bytecode = true
    ```

---

### [`concurrent-builds`](#concurrent-builds) {: #concurrent-builds }

uv가 한 번에 동시에 빌드할 소스 배포판의 최대 개수입니다.

기본값은 사용 가능한 CPU 코어 수입니다.

**기본값**: `None`

**타입**: `int`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    concurrent-builds = 4
    ```
=== "uv.toml"

    ```toml
    concurrent-builds = 4
    ```

---

### [`concurrent-downloads`](#concurrent-downloads) {: #concurrent-downloads }

uv가 한 번에 동시에 수행할 진행 중인 다운로드의 최대 개수입니다.

**기본값**: `50`

**타입**: `int`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    concurrent-downloads = 4
    ```
=== "uv.toml"

    ```toml
    concurrent-downloads = 4
    ```

---

### [`concurrent-installs`](#concurrent-installs) {: #concurrent-installs }

패키지를 설치하고 압축을 풀 때 사용하는 스레드 수입니다.

기본값은 사용 가능한 CPU 코어 수입니다.

**기본값**: `None`

**타입**: `int`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    concurrent-installs = 4
    ```
=== "uv.toml"

    ```toml
    concurrent-installs = 4
    ```

---

### [`config-settings`](#config-settings) {: #config-settings }

[PEP 517](https://peps.python.org/pep-0517/) 빌드 백엔드에 전달할 설정으로, `KEY=VALUE` 쌍으로 지정합니다.

**기본값**: `{}`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    config-settings = { editable_mode = "compat" }
    ```
=== "uv.toml"

    ```toml
    config-settings = { editable_mode = "compat" }
    ```

---

### [`config-settings-package`](#config-settings-package) {: #config-settings-package }

특정 패키지의 [PEP 517](https://peps.python.org/pep-0517/) 빌드 백엔드에 전달할 설정으로, `KEY=VALUE` 쌍으로 지정합니다.

패키지 이름에서 문자열 키-값 쌍으로의 맵을 받습니다.

**기본값**: `{}`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    config-settings-package = { numpy = { editable_mode = "compat" } }
    ```
=== "uv.toml"

    ```toml
    config-settings-package = { numpy = { editable_mode = "compat" } }
    ```

---

### [`dependency-metadata`](#dependency-metadata) {: #dependency-metadata }

프로젝트의 의존성(직접 또는 전이)에 대해 미리 정의한 정적 메타데이터입니다. 제공하면 리졸버가 레지스트리에 질의하거나 해당 패키지를 소스에서 빌드하는 대신 지정된 메타데이터를 사용할 수 있습니다.

메타데이터는 [Metadata 2.3](https://packaging.python.org/en/latest/specifications/core-metadata/) 표준을 준수하여 제공해야 하지만, 다음 필드만 적용됩니다.

- `name`: 패키지의 이름입니다.
- (선택 사항) `version`: 패키지의 버전입니다. 생략하면 메타데이터가 패키지의 모든 버전에 적용됩니다.
- (선택 사항) `requires-dist`: 패키지의 의존성입니다(예: `werkzeug>=0.14`).
- (선택 사항) `requires-python`: 패키지에 필요한 Python 버전입니다(예: `>=3.10`).
- (선택 사항) `provides-extra`: 패키지가 제공하는 extra입니다.

**기본값**: `[]`

**타입**: `list[dict]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    dependency-metadata = [
        { name = "flask", version = "1.0.0", requires-dist = ["werkzeug"], requires-python = ">=3.6" },
    ]
    ```
=== "uv.toml"

    ```toml
    dependency-metadata = [
        { name = "flask", version = "1.0.0", requires-dist = ["werkzeug"], requires-python = ">=3.6" },
    ]
    ```

---

### [`exclude-newer`](#exclude-newer) {: #exclude-newer }

후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.

날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.

RFC 3339 타임스탬프(예: `2006-12-02T02:07:43Z`), "친숙한" 기간 표기(예: `24 hours`, `1 week`, `30 days`) 또는 ISO 8601 기간(예: `PT24H`, `P7D`, `P30D`)을 받습니다.

기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.

uv는 UTC 오프셋이 없는 날짜와 날짜/시간에 대해 경고합니다. `local-date-exclude-newer` 미리 보기 기능을 활성화하면 이 경고가 오류로 바뀝니다.

`exclude-newer`를 비활성화하려면 `false`로 설정하세요.

**기본값**: `None`

**타입**: `str | false`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    exclude-newer = "2006-12-02T02:07:43Z"
    ```
=== "uv.toml"

    ```toml
    exclude-newer = "2006-12-02T02:07:43Z"
    ```

---

### [`exclude-newer-package`](#exclude-newer-package) {: #exclude-newer-package }

특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.

`PACKAGE = "DATE"` 쌍의 딕셔너리 형식을 받습니다. 여기서 `DATE`는 RFC 3339 타임스탬프(예: `2006-12-02T02:07:43Z`), "친숙한" 기간 표기(예: `24 hours`, `1 week`, `30 days`) 또는 ISO 8601 기간(예: `PT24H`, `P7D`, `P30D`)입니다.

기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.

uv는 UTC 오프셋이 없는 날짜와 날짜/시간에 대해 경고합니다. `local-date-exclude-newer` 미리 보기 기능을 활성화하면 이 경고가 오류로 바뀝니다.

패키지를 `false`로 설정하면 전역 [`exclude-newer`](#exclude-newer) 제약 조건에서 완전히 면제됩니다.

**기본값**: `None`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    exclude-newer-package = { tqdm = "2022-04-04T00:00:00Z", markupsafe = false }
    ```
=== "uv.toml"

    ```toml
    exclude-newer-package = { tqdm = "2022-04-04T00:00:00Z", markupsafe = false }
    ```

---

### [`extra-build-dependencies`](#extra-build-dependencies) {: #extra-build-dependencies }

패키지에 대한 추가 빌드 의존성입니다.

프로젝트 의존성의 PEP 517 빌드 환경을 추가 패키지로 확장할 수 있습니다. `pip` 같은 패키지가 있다고 가정하면서도 이를 빌드 의존성으로 선언하지 않는 패키지에 유용합니다.

**기본값**: `[]`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    extra-build-dependencies = { pytest = ["setuptools"] }
    ```
=== "uv.toml"

    ```toml
    extra-build-dependencies = { pytest = ["setuptools"] }
    ```

---

### [`extra-build-variables`](#extra-build-variables) {: #extra-build-variables }

특정 패키지를 빌드할 때 설정할 추가 환경 변수입니다.

지정한 패키지를 빌드할 때 환경 변수가 환경에 추가됩니다.

**기본값**: `{}`

**타입**: `dict[str, dict[str, str]]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    extra-build-variables = { flash-attn = { FLASH_ATTENTION_SKIP_CUDA_BUILD = "TRUE" } }
    ```
=== "uv.toml"

    ```toml
    extra-build-variables = { flash-attn = { FLASH_ATTENTION_SKIP_CUDA_BUILD = "TRUE" } }
    ```

---

### [`extra-index-url`](#extra-index-url) {: #extra-index-url }

`--index-url`에 더해 사용할 추가 패키지 인덱스 URL입니다.

[PEP 503](https://peps.python.org/pep-0503/)(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.

이 플래그로 제공한 모든 인덱스는 [`index_url`](#index-url) 또는 `default = true`인 [`index`](#index)로 지정한 인덱스보다 우선합니다. 여러 인덱스를 제공하면 앞에 있는 값이 우선합니다.

여러 인덱스가 있을 때 uv의 해석 전략을 제어하려면 [`index_strategy`](#index-strategy)를 참고하세요.

(사용 중단: 대신 `index`를 사용하세요.)

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    extra-index-url = ["https://download.pytorch.org/whl/cpu"]
    ```
=== "uv.toml"

    ```toml
    extra-index-url = ["https://download.pytorch.org/whl/cpu"]
    ```

---

### [`find-links`](#find-links) {: #find-links }

레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.

경로인 경우 대상은 최상위 수준에 wheel 파일(`.whl`) 또는 소스 배포판(예: `.tar.gz` 또는 `.zip`) 형태의 패키지를 포함하는 디렉터리여야 합니다.

URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    find-links = ["https://download.pytorch.org/whl/torch_stable.html"]
    ```
=== "uv.toml"

    ```toml
    find-links = ["https://download.pytorch.org/whl/torch_stable.html"]
    ```

---

### [`fork-strategy`](#fork-strategy) {: #fork-strategy }

Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.

기본적으로 uv는 지원되는 각 Python 버전(`requires-python`)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.

`fewest`에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.

**기본값**: `"requires-python"`

**가능한 값**:

- `"fewest"`: 각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다
- `"requires-python"`: 지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    fork-strategy = "fewest"
    ```
=== "uv.toml"

    ```toml
    fork-strategy = "fewest"
    ```

---

### [`graalpy-install-mirror`](#graalpy-install-mirror) {: #graalpy-install-mirror }

관리형 GraalPy 설치본을 다운로드할 때 사용할 미러 URL입니다.

기본적으로 관리형 GraalPy 설치본은 [GitHub](https://github.com/oracle/graalpython/releases)에서 다운로드합니다. 이 변수를 미러 URL로 설정하면 GraalPy 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://github.com/oracle/graalpython/releases/download`를 대체합니다. 예: `https://github.com/oracle/graalpython/releases/download/graal-24.2.2/graalpy-24.2.2-macos-aarch64.tar.gz`.

`file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

graalpy-install-mirror = "https://github.com/oracle/graalpython/releases/download"
```

---

### [`http-proxy`](#http-proxy) {: #http-proxy }

사용할 HTTP 프록시의 URL입니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

http-proxy = "http://proxy.example.com"
```

---

### [`https-proxy`](#https-proxy) {: #https-proxy }

사용할 HTTPS 프록시의 URL입니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

https-proxy = "https://proxy.example.com"
```

---

### [`index`](#index) {: #index }

의존성을 해석할 때 사용할 패키지 인덱스입니다.

[PEP 503](https://peps.python.org/pep-0503/)(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.

인덱스는 정의된 순서대로 고려되므로 가장 먼저 정의된 인덱스의 우선순위가 가장 높습니다. 또한 이 설정으로 제공한 인덱스는 [`index_url`](#index-url) 또는 [`extra_index_url`](#extra-index-url)로 지정한 인덱스보다 우선순위가 높습니다. 다른 [인덱스 전략](#index-strategy)을 지정하지 않는 한, uv는 주어진 패키지를 포함하는 첫 번째 인덱스만 고려합니다.

인덱스를 `explicit = true`로 표시하면 다음과 같이 `[tool.uv.sources]`를 통해 명시적으로 선택한 의존성에만 사용됩니다.

```toml
[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cu130"
explicit = true

[tool.uv.sources]
torch = { index = "pytorch" }
```

인덱스를 `default = true`로 표시하면 우선순위 목록의 끝으로 이동하여 패키지를 해석할 때 가장 낮은 우선순위를 갖습니다. 또한 인덱스를 기본으로 표시하면 PyPI 기본 인덱스가 비활성화됩니다.

**기본값**: `"[]"`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [[tool.uv.index]]
    name = "pytorch"
    url = "https://download.pytorch.org/whl/cu130"
    ```
=== "uv.toml"

    ```toml
    [[index]]
    name = "pytorch"
    url = "https://download.pytorch.org/whl/cu130"
    ```

---

### [`index-strategy`](#index-strategy) {: #index-strategy }

여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.

기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(`first-index`). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 "의존성 혼동(dependency confusion)" 공격을 방지합니다.

**기본값**: `"first-index"`

**가능한 값**:

- `"first-index"`: 주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다
- `"unsafe-first-match"`: 모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다
- `"unsafe-best-match"`: 모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 "최선의" 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    index-strategy = "unsafe-best-match"
    ```
=== "uv.toml"

    ```toml
    index-strategy = "unsafe-best-match"
    ```

---

### [`index-url`](#index-url) {: #index-url }

Python 패키지 인덱스의 URL입니다(기본값: <https://pypi.org/simple>).

[PEP 503](https://peps.python.org/pep-0503/)(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.

이 설정으로 제공한 인덱스는 [`extra_index_url`](#extra-index-url) 또는 [`index`](#index)로 지정한 인덱스보다 우선순위가 낮습니다.

(사용 중단: 대신 `index`를 사용하세요.)

**기본값**: `"https://pypi.org/simple"`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    index-url = "https://test.pypi.org/simple"
    ```
=== "uv.toml"

    ```toml
    index-url = "https://test.pypi.org/simple"
    ```

---

### [`keyring-provider`](#keyring-provider) {: #keyring-provider }

인덱스 URL 인증에 `keyring` 사용을 시도합니다.

현재는 `--keyring-provider subprocess`만 지원하며, 이는 uv가 `keyring` CLI를 사용하여 인증을 처리하도록 구성합니다.

**기본값**: `"disabled"`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    keyring-provider = "subprocess"
    ```
=== "uv.toml"

    ```toml
    keyring-provider = "subprocess"
    ```

---

### [`link-mode`](#link-mode) {: #link-mode }

전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.

기본값은 macOS와 Linux에서는 `clone`(Copy-on-Write라고도 함)이고, Windows에서는 `hardlink`입니다.

경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(`uv cache clean`) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.

**기본값**: `"clone" (macOS, Linux) or "hardlink" (Windows)`

**가능한 값**:

- `"clone"`: 소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다
- `"copy"`: 소스의 패키지를 대상으로 복사합니다
- `"hardlink"`: 소스의 패키지를 대상으로 하드 링크합니다
- `"symlink"`: 소스의 패키지를 대상으로 심볼릭 링크합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    link-mode = "copy"
    ```
=== "uv.toml"

    ```toml
    link-mode = "copy"
    ```

---

### [`no-binary`](#no-binary) {: #no-binary }

미리 빌드된 wheel을 설치하지 않습니다.

주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-binary = true
    ```
=== "uv.toml"

    ```toml
    no-binary = true
    ```

---

### [`no-binary-package`](#no-binary-package) {: #no-binary-package }

특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-binary-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    no-binary-package = ["ruff"]
    ```

---

### [`no-build`](#no-build) {: #no-build }

소스 배포판을 빌드하지 않습니다.

활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-build = true
    ```
=== "uv.toml"

    ```toml
    no-build = true
    ```

---

### [`no-build-isolation`](#no-build-isolation) {: #no-build-isolation }

소스 배포판을 빌드할 때 격리를 비활성화합니다.

[PEP 518](https://peps.python.org/pep-0518/)로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-build-isolation = true
    ```
=== "uv.toml"

    ```toml
    no-build-isolation = true
    ```

---

### [`no-build-isolation-package`](#no-build-isolation-package) {: #no-build-isolation-package }

특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.

[PEP 518](https://peps.python.org/pep-0518/)로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-build-isolation-package = ["package1", "package2"]
    ```
=== "uv.toml"

    ```toml
    no-build-isolation-package = ["package1", "package2"]
    ```

---

### [`no-build-package`](#no-build-package) {: #no-build-package }

특정 패키지의 소스 배포판을 빌드하지 않습니다.

워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-build-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    no-build-package = ["ruff"]
    ```

---

### [`no-cache`](#no-cache) {: #no-cache }

캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-cache = true
    ```
=== "uv.toml"

    ```toml
    no-cache = true
    ```

---

### [`no-index`](#no-index) {: #no-index }

모든 레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 `--find-links`로 제공한 의존성에 의존합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-index = true
    ```
=== "uv.toml"

    ```toml
    no-index = true
    ```

---

### [`no-proxy`](#no-proxy) {: #no-proxy }

프록시에서 제외할 호스트의 목록입니다.

**기본값**: `None`

**타입**: `list[str]`

**사용 예**:

```toml title="uv.toml"

no-proxy = ["localhost", "127.0.0.1"]
```

---

### [`no-sources`](#no-sources) {: #no-sources }

의존성을 해석할 때 `tool.uv.sources` 테이블을 무시합니다. 로컬 또는 Git 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-sources = true
    ```
=== "uv.toml"

    ```toml
    no-sources = true
    ```

---

### [`no-sources-package`](#no-sources-package) {: #no-sources-package }

지정한 패키지에 대해 `tool.uv.sources`를 무시합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    no-sources-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    no-sources-package = ["ruff"]
    ```

---

### [`offline`](#offline) {: #offline }

네트워크 접근을 비활성화하고, 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일에만 의존합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    offline = true
    ```
=== "uv.toml"

    ```toml
    offline = true
    ```

---

### [`prerelease`](#prerelease) {: #prerelease }

사전 릴리스 버전을 고려할 때 사용할 전략입니다.

기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(`if-necessary`).

**기본값**: `"if-necessary"`

**가능한 값**:

- `"disallow"`: 모든 사전 릴리스 버전을 허용하지 않습니다
- `"allow"`: 모든 사전 릴리스 버전을 허용합니다
- `"if-necessary"`: 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다
- `"explicit"`: 명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다
- `"if-necessary-or-explicit"`: `if-necessary`의 사용 중단된 별칭입니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    prerelease = "allow"
    ```
=== "uv.toml"

    ```toml
    prerelease = "allow"
    ```

---

### [`prerelease-package`](#prerelease-package) {: #prerelease-package }

특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.

패키지별 모드는 전역 [`prerelease`](#prerelease) 모드보다 우선합니다. 패키지 이름을 지원되는 사전 릴리스 모드에 매핑하는 딕셔너리를 받습니다.

**기본값**: `{}`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    prerelease-package = { numpy = "allow", scipy = "disallow" }
    ```
=== "uv.toml"

    ```toml
    prerelease-package = { numpy = "allow", scipy = "disallow" }
    ```

---

### [`preview-features`](#preview-features) {: #preview-features }

특정 또는 모든 실험적 미리 보기 기능을 활성화할지 여부입니다.

알 수 없는 기능 이름은 경고와 함께 무시됩니다.

**기본값**: `false`

**타입**: `bool | list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    preview-features = true
    # or
    preview-features = ["json-output"]
    ```
=== "uv.toml"

    ```toml
    preview-features = true
    # or
    preview-features = ["json-output"]
    ```

---

### [`proxy-index`](#proxy-index) {: #proxy-index }

패키지를 해석하고 다운로드할 때 사용할 프록시 인덱스입니다.

`proxy-for`는 업스트림 인덱스를 이름 또는 Simple API URL로 선택합니다. uv는 프록시의 `url`에서 패키지를 조회하고 프록시의 `artifact-base-url` 아래에서 파일을 다운로드합니다.

잠금 파일에는 업스트림 인덱스 URL을 기록합니다. 패키지 파일 URL의 경우 uv는 프록시의 `artifact-base-url`을 업스트림 인덱스의 `artifact-base-url`로 바꿉니다.

**기본값**: `"[]"`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [[tool.uv.index]]
    name = "pypi"
    url = "https://pypi.org/simple/"
    default = true

    [[tool.uv.proxy-index]]
    name = "socket"
    url = "https://proxy.example.com/simple/"
    artifact-base-url = "https://proxy.example.com/files/"
    proxy-for = "pypi"
    ```
=== "uv.toml"

    ```toml
    [[index]]
    name = "pypi"
    url = "https://pypi.org/simple/"
    default = true

    [[proxy-index]]
    name = "socket"
    url = "https://proxy.example.com/simple/"
    artifact-base-url = "https://proxy.example.com/files/"
    proxy-for = "pypi"
    ```

---

### [`publish-url`](#publish-url) {: #publish-url }

Python 패키지 인덱스에 패키지를 게시하기 위한 URL입니다(기본값: <https://upload.pypi.org/legacy/>).

**기본값**: `"https://upload.pypi.org/legacy/"`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    publish-url = "https://test.pypi.org/legacy/"
    ```
=== "uv.toml"

    ```toml
    publish-url = "https://test.pypi.org/legacy/"
    ```

---

### [`pyodide-install-mirror`](#pyodide-install-mirror) {: #pyodide-install-mirror }

관리형 Pyodide 설치본을 다운로드할 때 사용할 미러 URL입니다.

기본적으로 관리형 Pyodide 설치본은 [GitHub](https://github.com/pyodide/pyodide/releases)에서 다운로드합니다. 이 변수를 미러 URL로 설정하면 Pyodide 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://github.com/pyodide/pyodide/releases/download`를 대체합니다. 예: `https://github.com/pyodide/pyodide/releases/download/0.29.5/xbuildenv-0.29.5.tar.gz`.

`file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

pyodide-install-mirror = "https://github.com/pyodide/pyodide/releases/download"
```

---

### [`pypy-install-mirror`](#pypy-install-mirror) {: #pypy-install-mirror }

관리형 PyPy 설치본을 다운로드할 때 사용할 미러 URL입니다.

기본적으로 관리형 PyPy 설치본은 [downloads.python.org](https://downloads.python.org/)에서 다운로드합니다. 이 변수를 미러 URL로 설정하면 PyPy 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://downloads.python.org/pypy`를 대체합니다. 예: `https://downloads.python.org/pypy/pypy3.8-v7.3.7-osx64.tar.bz2`.

`file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

pypy-install-mirror = "https://downloads.python.org/pypy"
```

---

### [`python-downloads`](#python-downloads) {: #python-downloads }

Python 다운로드를 허용할지 여부입니다.

**기본값**: `"automatic"`

**가능한 값**:

- `"automatic"`: 필요할 때 관리형 Python 설치본을 자동으로 다운로드합니다
- `"manual"`: 관리형 Python 설치본을 자동으로 다운로드하지 않으며, 명시적으로 설치해야 합니다
- `"never"`: Python 다운로드를 절대 허용하지 않습니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    python-downloads = "manual"
    ```
=== "uv.toml"

    ```toml
    python-downloads = "manual"
    ```

---

### [`python-downloads-json-url`](#python-downloads-json-url) {: #python-downloads-json-url }

사용자 지정 Python 설치본의 JSON을 가리키는 URL입니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

python-downloads-json-url = "/etc/uv/python-downloads.json"
```

---

### [`python-install-mirror`](#python-install-mirror) {: #python-install-mirror }

관리형 Python 설치본을 다운로드하기 위한 미러 URL입니다.

기본적으로 관리형 Python 설치본은 [`python-build-standalone`](https://github.com/astral-sh/python-build-standalone)에서 다운로드합니다. 이 변수를 미러 URL로 설정하면 Python 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://github.com/astral-sh/python-build-standalone/releases/download`를 대체합니다. 예: `https://github.com/astral-sh/python-build-standalone/releases/download/20240713/cpython-3.12.4%2B20240713-aarch64-apple-darwin-install_only.tar.gz`.

`file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

```toml title="uv.toml"

python-install-mirror = "https://github.com/astral-sh/python-build-standalone/releases/download"
```

---

### [`python-preference`](#python-preference) {: #python-preference }

시스템에 이미 있는 Python 설치본과 uv가 다운로드하여 설치한 Python 설치본 중 어느 쪽을 선호할지 지정합니다.

**기본값**: `"managed"`

**가능한 값**:

- `"only-managed"`: 관리형 Python 설치본만 사용하며, 시스템 Python 설치본은 절대 사용하지 않습니다
- `"managed"`: 시스템 Python 설치본보다 관리형 Python 설치본을 선호합니다
- `"system"`: 관리형 Python 설치본보다 시스템 Python 설치본을 선호합니다
- `"only-system"`: 시스템 Python 설치본만 사용하며, 관리형 Python 설치본은 절대 사용하지 않습니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    python-preference = "managed"
    ```
=== "uv.toml"

    ```toml
    python-preference = "managed"
    ```

---

### [`reinstall`](#reinstall) {: #reinstall }

이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. `refresh`를 함께 적용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    reinstall = true
    ```
=== "uv.toml"

    ```toml
    reinstall = true
    ```

---

### [`reinstall-package`](#reinstall-package) {: #reinstall-package }

이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. `refresh-package`를 함께 적용합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    reinstall-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    reinstall-package = ["ruff"]
    ```

---

### [`require-build-hashes`](#require-build-hashes) {: #require-build-hashes }

모든 빌드 의존성에 해시를 요구합니다.

uv는 빌드 의존성을 다운로드할 때 `build-constraint-dependencies`에 제공된 해시를 확인합니다. 전이 의존성을 포함한 모든 빌드 의존성에 해시를 요구하려면 이 설정을 활성화하세요. `build-system.requires`에서 URL 프래그먼트로 해시를 제공할 수도 있습니다. 빌드 백엔드가 반환한 해시는 인정되지 않습니다.

uv에 번들로 포함된 `uv_build` 백엔드에는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다. 이미 설치된 패키지와 이전에 빌드된 wheel은 확인하지 않습니다.

이 설정은 `uv pip` 명령에도 적용되며, `[tool.uv.pip]`에서 재정의할 수 있습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    require-build-hashes = true
    ```
=== "uv.toml"

    ```toml
    require-build-hashes = true
    ```

---

### [`required-version`](#required-version) {: #required-version }

uv 버전에 대한 요구 사항을 강제합니다.

런타임에 uv의 버전이 요구 사항을 충족하지 않으면 uv가 오류와 함께 종료됩니다.

`==0.5.0` 또는 `>=0.5.0`과 같은 [PEP 440](https://peps.python.org/pep-0440/) 지정자를 받습니다.

**기본값**: `null`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    required-version = ">=0.5.0"
    ```
=== "uv.toml"

    ```toml
    required-version = ">=0.5.0"
    ```

---

### [`resolution`](#resolution) {: #resolution }

주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.

기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(`highest`).

**기본값**: `"highest"`

**가능한 값**:

- `"highest"`: 각 패키지의 호환되는 가장 높은 버전으로 해석합니다
- `"lowest"`: 각 패키지의 호환되는 가장 낮은 버전으로 해석합니다
- `"lowest-direct"`: 직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    resolution = "lowest-direct"
    ```
=== "uv.toml"

    ```toml
    resolution = "lowest-direct"
    ```

---

### [`system-certs`](#system-certs) {: #system-certs }

플랫폼의 네이티브 인증서 저장소에서 TLS 인증서를 로드할지 여부입니다.

이 설정을 활성화하면 [`tls-ca-store`](#tls-ca-store)를 `"system"`으로 설정한 것과 같은 루트를 선택합니다. 비활성화하면 uv는 번들로 포함된 Mozilla 루트(`"bundled"`)를 사용합니다.

**기본값**: `true (macOS and Windows) or false (Linux)`

**타입**: `bool`

**사용 예**:

```toml title="uv.toml"

system-certs = true
```

---

### [`tls-ca-store`](#tls-ca-store) {: #tls-ca-store }

TLS 인증서를 검증할 때 신뢰할 인증 기관(CA) 저장소입니다.

운영 체제의 인증서 저장소에는 `"system"`을, uv에 번들로 포함된 Mozilla 루트에는 `"bundled"`를 사용하세요. 둘 다 신뢰하려면 목록을 지정하세요. `"bundled"`를 포함하면 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있습니다.

macOS와 Windows에서 uv는 기본적으로 시스템 저장소를 사용합니다. Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트를 사용합니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 `system-certs-default` 미리 보기 기능을 활성화하세요.

단일 파일 안에서 uv는 [`system-certs`](#system-certs)보다 `tls-ca-store`를 선호합니다. 여러 파일에 걸쳐서는 둘 중 하나의 옵션을 설정한 가장 우선순위가 높은 파일이 선택을 결정합니다. 예를 들어 프로젝트의 `uv.toml`에 있는 `system-certs = true`는 사용자의 `uv.toml`에 있는 `tls-ca-store = "bundled"`를 재정의합니다.

**기본값**: `"system" (macOS and Windows) or "bundled" (Linux)`

**타입**: `str | list[str]`

**사용 예**:

```toml title="uv.toml"

tls-ca-store = ["system", "bundled"]
```

---

### [`torch-backend`](#torch-backend) {: #torch-backend }

PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다.

설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.

예를 들어 `cpu`로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, `cu126`으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.

`auto` 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.

이 설정은 `uv pip` 명령에만 적용됩니다.

이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.

**기본값**: `null`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    torch-backend = "auto"
    ```
=== "uv.toml"

    ```toml
    torch-backend = "auto"
    ```

---

### [`trusted-publishing`](#trusted-publishing) {: #trusted-publishing }

신뢰할 수 있는 게시(trusted publishing)를 구성합니다.

기본적으로 uv는 지원되는 환경에서 실행될 때 신뢰할 수 있는 게시를 확인하지만, 구성되어 있지 않으면 무시합니다.

uv가 신뢰할 수 있는 게시를 지원하는 환경에는 GitHub Actions와 GitLab CI/CD가 있습니다.

**기본값**: `automatic`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    trusted-publishing = "always"
    ```
=== "uv.toml"

    ```toml
    trusted-publishing = "always"
    ```

---

### [`upgrade`](#upgrade) {: #upgrade }

기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    upgrade = true
    ```
=== "uv.toml"

    ```toml
    upgrade = true
    ```

---

### [`upgrade-package`](#upgrade-package) {: #upgrade-package }

기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다.

단독 패키지 이름(`ruff`)과 버전 지정자(`ruff<0.5.0`)를 모두 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv]
    upgrade-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    upgrade-package = ["ruff"]
    ```

---

### `audit`

#### [`ignore`](#audit_ignore) {: #audit_ignore }
<span id="ignore"></span>

감사 중에 무시할 취약점 ID의 목록입니다.

제공한 ID(별칭 포함) 중 하나라도 일치하는 취약점은 감사 결과에서 제외됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.audit]
    ignore = ["PYSEC-2022-43017", "GHSA-5239-wwwm-4pmq"]
    ```
=== "uv.toml"

    ```toml
    [audit]
    ignore = ["PYSEC-2022-43017", "GHSA-5239-wwwm-4pmq"]
    ```

---

#### [`ignore-until-fixed`](#audit_ignore-until-fixed) {: #audit_ignore-until-fixed }
<span id="ignore-until-fixed"></span>

감사 중에 무시할 취약점 ID의 목록이되, 사용할 수 있는 수정 버전이 없는 동안에만 무시합니다.

제공한 ID(별칭 포함) 중 하나라도 일치하는 취약점은 알려진 수정 버전이 없는 한 감사 결과에서 제외됩니다. 수정 버전이 나오면 그 취약점은 다시 보고됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.audit]
    ignore-until-fixed = ["PYSEC-2022-43017"]
    ```
=== "uv.toml"

    ```toml
    [audit]
    ignore-until-fixed = ["PYSEC-2022-43017"]
    ```

---

#### [`malware-check`](#audit_malware-check) {: #audit_malware-check }
<span id="malware-check"></span>

동기화 작업 중에 자동 악성 코드 검사를 실행할지 여부입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.audit]
    malware-check = true
    ```
=== "uv.toml"

    ```toml
    [audit]
    malware-check = true
    ```

---

#### [`malware-check-url`](#audit_malware-check-url) {: #audit_malware-check-url }
<span id="malware-check-url"></span>

자동 악성 코드 검사에 사용할 취약점 서비스 URL입니다.

**기본값**: `"https://api.osv.dev/"`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.audit]
    malware-check-url = "https://example.com"
    ```
=== "uv.toml"

    ```toml
    [audit]
    malware-check-url = "https://example.com"
    ```

---

### `pip`

`uv pip` 명령줄 인터페이스에만 해당하는 설정입니다.

이 값은 `uv pip` 네임스페이스 밖의 명령(예: `uv lock`, `uvx`)을 실행할 때는 무시됩니다.

#### [`all-extras`](#pip_all-extras) {: #pip_all-extras }
<span id="all-extras"></span>

모든 선택적 의존성을 포함합니다.

`pyproject.toml`, `setup.py`, `setup.cfg` 소스에만 적용됩니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    all-extras = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    all-extras = true
    ```

---

#### [`allow-empty-requirements`](#pip_allow-empty-requirements) {: #pip_allow-empty-requirements }
<span id="allow-empty-requirements"></span>

빈 요구 사항으로 `uv pip sync`를 실행하는 것을 허용합니다. 이 경우 환경에서 모든 패키지가 제거됩니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    allow-empty-requirements = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    allow-empty-requirements = true
    ```

---

#### [`annotation-style`](#pip_annotation-style) {: #pip_annotation-style }
<span id="annotation-style"></span>

출력 파일에 포함되는 주석 어노테이션의 스타일로, 각 패키지의 출처를 나타내는 데 사용합니다.

**기본값**: `"split"`

**가능한 값**:

- `"line"`: 어노테이션을 쉼표로 구분하여 한 줄에 표시합니다
- `"split"`: 각 어노테이션을 별도의 줄에 표시합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    annotation-style = "line"
    ```
=== "uv.toml"

    ```toml
    [pip]
    annotation-style = "line"
    ```

---

#### [`break-system-packages`](#pip_break-system-packages) {: #pip_break-system-packages }
<span id="break-system-packages"></span>

uv가 `EXTERNALLY-MANAGED` Python 설치본을 수정하도록 허용합니다.

경고: `--break-system-packages`는 지속적 통합(CI) 환경에서 `apt` 같은 외부 패키지 관리자가 관리하는 Python 설치본에 설치할 때 사용하기 위한 것입니다. 그러한 Python 설치본은 다른 패키지 관리자(uv나 pip 등)에 의한 수정을 명시적으로 권장하지 않으므로 주의해서 사용해야 합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    break-system-packages = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    break-system-packages = true
    ```

---

#### [`compile-bytecode`](#pip_compile-bytecode) {: #pip_compile-bytecode }
<span id="compile-bytecode"></span>

설치 후 Python 파일을 바이트코드로 컴파일합니다.

기본적으로 uv는 Python(`.py`) 파일을 바이트코드(`__pycache__/*.pyc`)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.

활성화하면 uv는 일관성을 위해 site-packages 디렉터리 전체(현재 작업으로 수정되지 않는 패키지 포함)를 처리합니다. pip와 마찬가지로 오류도 무시합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    compile-bytecode = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    compile-bytecode = true
    ```

---

#### [`config-settings`](#pip_config-settings) {: #pip_config-settings }
<span id="config-settings"></span>

[PEP 517](https://peps.python.org/pep-0517/) 빌드 백엔드에 전달할 설정으로, `KEY=VALUE` 쌍으로 지정합니다.

**기본값**: `{}`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    config-settings = { editable_mode = "compat" }
    ```
=== "uv.toml"

    ```toml
    [pip]
    config-settings = { editable_mode = "compat" }
    ```

---

#### [`config-settings-package`](#pip_config-settings-package) {: #pip_config-settings-package }
<span id="config-settings-package"></span>

특정 패키지의 [PEP 517](https://peps.python.org/pep-0517/) 빌드 백엔드에 전달할 설정으로, `KEY=VALUE` 쌍으로 지정합니다.

**기본값**: `{}`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    config-settings-package = { numpy = { editable_mode = "compat" } }
    ```
=== "uv.toml"

    ```toml
    [pip]
    config-settings-package = { numpy = { editable_mode = "compat" } }
    ```

---

#### [`custom-compile-command`](#pip_custom-compile-command) {: #pip_custom-compile-command }
<span id="custom-compile-command"></span>

`uv pip compile`이 생성하는 출력 파일의 맨 위에 포함할 헤더 주석입니다.

`uv pip compile`을 감싸는 사용자 지정 빌드 스크립트와 명령을 반영하는 데 사용합니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    custom-compile-command = "./custom-uv-compile.sh"
    ```
=== "uv.toml"

    ```toml
    [pip]
    custom-compile-command = "./custom-uv-compile.sh"
    ```

---

#### [`dependency-metadata`](#pip_dependency-metadata) {: #pip_dependency-metadata }
<span id="dependency-metadata"></span>

프로젝트의 의존성(직접 또는 전이)에 대해 미리 정의한 정적 메타데이터입니다. 제공하면 리졸버가 레지스트리에 질의하거나 해당 패키지를 소스에서 빌드하는 대신 지정된 메타데이터를 사용할 수 있습니다.

메타데이터는 [Metadata 2.3](https://packaging.python.org/en/latest/specifications/core-metadata/) 표준을 준수하여 제공해야 하지만, 다음 필드만 적용됩니다.

- `name`: 패키지의 이름입니다.
- (선택 사항) `version`: 패키지의 버전입니다. 생략하면 메타데이터가 패키지의 모든 버전에 적용됩니다.
- (선택 사항) `requires-dist`: 패키지의 의존성입니다(예: `werkzeug>=0.14`).
- (선택 사항) `requires-python`: 패키지에 필요한 Python 버전입니다(예: `>=3.10`).
- (선택 사항) `provides-extra`: 패키지가 제공하는 extra입니다.

**기본값**: `[]`

**타입**: `list[dict]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    dependency-metadata = [
        { name = "flask", version = "1.0.0", requires-dist = ["werkzeug"], requires-python = ">=3.6" },
    ]
    ```
=== "uv.toml"

    ```toml
    [pip]
    dependency-metadata = [
        { name = "flask", version = "1.0.0", requires-dist = ["werkzeug"], requires-python = ">=3.6" },
    ]
    ```

---

#### [`emit-build-options`](#pip_emit-build-options) {: #pip_emit-build-options }
<span id="emit-build-options"></span>

`uv pip compile`이 생성하는 출력 파일에 `--no-binary` 및 `--only-binary` 항목을 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    emit-build-options = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    emit-build-options = true
    ```

---

#### [`emit-find-links`](#pip_emit-find-links) {: #pip_emit-find-links }
<span id="emit-find-links"></span>

`uv pip compile`이 생성하는 출력 파일에 `--find-links` 항목을 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    emit-find-links = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    emit-find-links = true
    ```

---

#### [`emit-index-annotation`](#pip_emit-index-annotation) {: #pip_emit-index-annotation }
<span id="emit-index-annotation"></span>

각 패키지를 해석하는 데 사용한 인덱스를 나타내는 주석 어노테이션(예: `# from https://pypi.org/simple`)을 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    emit-index-annotation = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    emit-index-annotation = true
    ```

---

#### [`emit-index-url`](#pip_emit-index-url) {: #pip_emit-index-url }
<span id="emit-index-url"></span>

`uv pip compile`이 생성하는 출력 파일에 `--index-url` 및 `--extra-index-url` 항목을 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    emit-index-url = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    emit-index-url = true
    ```

---

#### [`emit-marker-expression`](#pip_emit-marker-expression) {: #pip_emit-marker-expression }
<span id="emit-marker-expression"></span>

고정된 의존성 집합이 유효한 조건을 나타내는 마커 문자열을 출력할지 여부입니다.

마커 표현식이 거짓이더라도 고정된 의존성이 유효할 수 있지만, 표현식이 참이면 요구 사항이 올바른 것으로 알려져 있습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    emit-marker-expression = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    emit-marker-expression = true
    ```

---

#### [`exclude-newer`](#pip_exclude-newer) {: #pip_exclude-newer }
<span id="exclude-newer"></span>

후보 패키지를 주어진 시점 이전에 업로드된 것으로 제한합니다.

날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.

RFC 3339 타임스탬프(예: `2006-12-02T02:07:43Z`), "친숙한" 기간 표기(예: `24 hours`, `1 week`, `30 days`) 또는 ISO 8601 기간(예: `PT24H`, `P7D`, `P30D`)을 받습니다.

기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.

uv는 UTC 오프셋이 없는 날짜와 날짜/시간에 대해 경고합니다. `local-date-exclude-newer` 미리 보기 기능을 활성화하면 이 경고가 오류로 바뀝니다.

`exclude-newer`를 비활성화하려면 `false`로 설정하세요.

**기본값**: `None`

**타입**: `str | false`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    exclude-newer = "2006-12-02T02:07:43Z"
    ```
=== "uv.toml"

    ```toml
    [pip]
    exclude-newer = "2006-12-02T02:07:43Z"
    ```

---

#### [`exclude-newer-package`](#pip_exclude-newer-package) {: #pip_exclude-newer-package }
<span id="exclude-newer-package"></span>

특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.

`PACKAGE = "DATE"` 쌍의 딕셔너리 형식을 받습니다. 여기서 `DATE`는 RFC 3339 타임스탬프(예: `2006-12-02T02:07:43Z`), "친숙한" 기간 표기(예: `24 hours`, `1 week`, `30 days`) 또는 ISO 8601 기간(예: `PT24H`, `P7D`, `P30D`)입니다.

기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.

uv는 UTC 오프셋이 없는 날짜와 날짜/시간에 대해 경고합니다. `local-date-exclude-newer` 미리 보기 기능을 활성화하면 이 경고가 오류로 바뀝니다.

패키지를 `false`로 설정하면 전역 [`exclude-newer`](#exclude-newer) 제약 조건에서 완전히 면제됩니다.

**기본값**: `None`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    exclude-newer-package = { tqdm = "2022-04-04T00:00:00Z", markupsafe = false }
    ```
=== "uv.toml"

    ```toml
    [pip]
    exclude-newer-package = { tqdm = "2022-04-04T00:00:00Z", markupsafe = false }
    ```

---

#### [`extra`](#pip_extra) {: #pip_extra }
<span id="extra"></span>

지정한 extra의 선택적 의존성을 포함합니다. 두 번 이상 지정할 수 있습니다.

`pyproject.toml`, `setup.py`, `setup.cfg` 소스에만 적용됩니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    extra = ["dev", "docs"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    extra = ["dev", "docs"]
    ```

---

#### [`extra-build-dependencies`](#pip_extra-build-dependencies) {: #pip_extra-build-dependencies }
<span id="extra-build-dependencies"></span>

패키지에 대한 추가 빌드 의존성입니다.

프로젝트 의존성의 PEP 517 빌드 환경을 추가 패키지로 확장할 수 있습니다. `pip` 같은 패키지가 있다고 가정하면서도 이를 빌드 의존성으로 선언하지 않는 패키지에 유용합니다.

**기본값**: `[]`

**타입**: `dict`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    extra-build-dependencies = { pytest = ["setuptools"] }
    ```
=== "uv.toml"

    ```toml
    [pip]
    extra-build-dependencies = { pytest = ["setuptools"] }
    ```

---

#### [`extra-build-variables`](#pip_extra-build-variables) {: #pip_extra-build-variables }
<span id="extra-build-variables"></span>

특정 패키지를 빌드할 때 설정할 추가 환경 변수입니다.

지정한 패키지를 빌드할 때 환경 변수가 환경에 추가됩니다.

**기본값**: `{}`

**타입**: `dict[str, dict[str, str]]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    extra-build-variables = { flash-attn = { FLASH_ATTENTION_SKIP_CUDA_BUILD = "TRUE" } }
    ```
=== "uv.toml"

    ```toml
    [pip]
    extra-build-variables = { flash-attn = { FLASH_ATTENTION_SKIP_CUDA_BUILD = "TRUE" } }
    ```

---

#### [`extra-index-url`](#pip_extra-index-url) {: #pip_extra-index-url }
<span id="extra-index-url"></span>

`--index-url`에 더해 사용할 추가 패키지 인덱스 URL입니다.

[PEP 503](https://peps.python.org/pep-0503/)(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.

이 플래그로 제공한 모든 인덱스는 [`index_url`](#index-url)로 지정한 인덱스보다 우선합니다. 여러 인덱스를 제공하면 앞에 있는 값이 우선합니다.

여러 인덱스가 있을 때 uv의 해석 전략을 제어하려면 [`index_strategy`](#index-strategy)를 참고하세요.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    extra-index-url = ["https://download.pytorch.org/whl/cpu"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    extra-index-url = ["https://download.pytorch.org/whl/cpu"]
    ```

---

#### [`find-links`](#pip_find-links) {: #pip_find-links }
<span id="find-links"></span>

레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.

경로인 경우 대상은 최상위 수준에 wheel 파일(`.whl`) 또는 소스 배포판(예: `.tar.gz` 또는 `.zip`) 형태의 패키지를 포함하는 디렉터리여야 합니다.

URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    find-links = ["https://download.pytorch.org/whl/torch_stable.html"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    find-links = ["https://download.pytorch.org/whl/torch_stable.html"]
    ```

---

#### [`fork-strategy`](#pip_fork-strategy) {: #pip_fork-strategy }
<span id="fork-strategy"></span>

Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.

기본적으로 uv는 지원되는 각 Python 버전(`requires-python`)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.

`fewest`에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.

**기본값**: `"requires-python"`

**가능한 값**:

- `"fewest"`: 각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다
- `"requires-python"`: 지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    fork-strategy = "fewest"
    ```
=== "uv.toml"

    ```toml
    [pip]
    fork-strategy = "fewest"
    ```

---

#### [`generate-hashes`](#pip_generate-hashes) {: #pip_generate-hashes }
<span id="generate-hashes"></span>

출력 파일에 배포판 해시를 포함합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    generate-hashes = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    generate-hashes = true
    ```

---

#### [`group`](#pip_group) {: #pip_group }
<span id="group"></span>

다음 의존성 그룹을 포함합니다.

**기본값**: `None`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    group = ["dev", "docs"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    group = ["dev", "docs"]
    ```

---

#### [`index-strategy`](#pip_index-strategy) {: #pip_index-strategy }
<span id="index-strategy"></span>

여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.

기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(`first-index`). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 "의존성 혼동(dependency confusion)" 공격을 방지합니다.

**기본값**: `"first-index"`

**가능한 값**:

- `"first-index"`: 주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다
- `"unsafe-first-match"`: 모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다
- `"unsafe-best-match"`: 모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 "최선의" 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    index-strategy = "unsafe-best-match"
    ```
=== "uv.toml"

    ```toml
    [pip]
    index-strategy = "unsafe-best-match"
    ```

---

#### [`index-url`](#pip_index-url) {: #pip_index-url }
<span id="index-url"></span>

Python 패키지 인덱스의 URL입니다(기본값: <https://pypi.org/simple>).

[PEP 503](https://peps.python.org/pep-0503/)(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.

이 설정으로 제공한 인덱스는 [`extra_index_url`](#extra-index-url)로 지정한 인덱스보다 우선순위가 낮습니다.

**기본값**: `"https://pypi.org/simple"`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    index-url = "https://test.pypi.org/simple"
    ```
=== "uv.toml"

    ```toml
    [pip]
    index-url = "https://test.pypi.org/simple"
    ```

---

#### [`keyring-provider`](#pip_keyring-provider) {: #pip_keyring-provider }
<span id="keyring-provider"></span>

인덱스 URL 인증에 `keyring` 사용을 시도합니다.

현재는 `--keyring-provider subprocess`만 지원하며, 이는 uv가 `keyring` CLI를 사용하여 인증을 처리하도록 구성합니다.

**기본값**: `disabled`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    keyring-provider = "subprocess"
    ```
=== "uv.toml"

    ```toml
    [pip]
    keyring-provider = "subprocess"
    ```

---

#### [`link-mode`](#pip_link-mode) {: #pip_link-mode }
<span id="link-mode"></span>

전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.

기본값은 macOS와 Linux에서는 `clone`(Copy-on-Write라고도 함)이고, Windows에서는 `hardlink`입니다.

경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(`uv cache clean`) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.

**기본값**: `"clone" (macOS, Linux) or "hardlink" (Windows)`

**가능한 값**:

- `"clone"`: 소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다
- `"copy"`: 소스의 패키지를 대상으로 복사합니다
- `"hardlink"`: 소스의 패키지를 대상으로 하드 링크합니다
- `"symlink"`: 소스의 패키지를 대상으로 심볼릭 링크합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    link-mode = "copy"
    ```
=== "uv.toml"

    ```toml
    [pip]
    link-mode = "copy"
    ```

---

#### [`no-annotate`](#pip_no-annotate) {: #pip_no-annotate }
<span id="no-annotate"></span>

`uv pip compile`이 생성하는 출력 파일에서 각 패키지의 출처를 나타내는 주석 어노테이션을 제외합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-annotate = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-annotate = true
    ```

---

#### [`no-binary`](#pip_no-binary) {: #pip_no-binary }
<span id="no-binary"></span>

미리 빌드된 wheel을 설치하지 않습니다.

주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.

여러 패키지를 제공할 수 있습니다. `:all:`로 모든 패키지의 바이너리를 비활성화합니다. `:none:`으로 이전에 지정한 패키지를 지웁니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-binary = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-binary = ["ruff"]
    ```

---

#### [`no-build`](#pip_no-build) {: #pip_no-build }
<span id="no-build"></span>

소스 배포판을 빌드하지 않습니다.

활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.

`--only-binary :all:`의 별칭입니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-build = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-build = true
    ```

---

#### [`no-build-isolation`](#pip_no-build-isolation) {: #pip_no-build-isolation }
<span id="no-build-isolation"></span>

소스 배포판을 빌드할 때 격리를 비활성화합니다.

[PEP 518](https://peps.python.org/pep-0518/)로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-build-isolation = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-build-isolation = true
    ```

---

#### [`no-build-isolation-package`](#pip_no-build-isolation-package) {: #pip_no-build-isolation-package }
<span id="no-build-isolation-package"></span>

특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.

[PEP 518](https://peps.python.org/pep-0518/)로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-build-isolation-package = ["package1", "package2"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-build-isolation-package = ["package1", "package2"]
    ```

---

#### [`no-deps`](#pip_no-deps) {: #pip_no-deps }
<span id="no-deps"></span>

패키지 의존성을 무시하고, 대신 명령줄에 명시적으로 나열한 패키지만 결과 요구 사항 파일에 추가합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-deps = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-deps = true
    ```

---

#### [`no-emit-package`](#pip_no-emit-package) {: #pip_no-emit-package }
<span id="no-emit-package"></span>

출력 해석 결과에서 생략할 패키지를 지정합니다. 그 의존성은 여전히 해석 결과에 포함됩니다. pip-compile의 `--unsafe-package` 옵션과 동일합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-emit-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-emit-package = ["ruff"]
    ```

---

#### [`no-extra`](#pip_no-extra) {: #pip_no-extra }
<span id="no-extra"></span>

`all-extras`를 지정한 경우 지정한 선택적 의존성을 제외합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    all-extras = true
    no-extra = ["dev", "docs"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    all-extras = true
    no-extra = ["dev", "docs"]
    ```

---

#### [`no-header`](#pip_no-header) {: #pip_no-header }
<span id="no-header"></span>

`uv pip compile`이 생성하는 출력 파일의 맨 위에 있는 주석 헤더를 제외합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-header = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-header = true
    ```

---

#### [`no-index`](#pip_no-index) {: #pip_no-index }
<span id="no-index"></span>

모든 레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 `--find-links`로 제공한 의존성에 의존합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-index = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-index = true
    ```

---

#### [`no-sources`](#pip_no-sources) {: #pip_no-sources }
<span id="no-sources"></span>

의존성을 해석할 때 `tool.uv.sources` 테이블을 무시합니다. 로컬 또는 Git 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-sources = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-sources = true
    ```

---

#### [`no-sources-package`](#pip_no-sources-package) {: #pip_no-sources-package }
<span id="no-sources-package"></span>

지정한 패키지에 대해 `tool.uv.sources`를 무시합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-sources-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-sources-package = ["ruff"]
    ```

---

#### [`no-strip-extras`](#pip_no-strip-extras) {: #pip_no-strip-extras }
<span id="no-strip-extras"></span>

출력 파일에 extra를 포함합니다.

extra가 끌어오는 패키지는 이미 출력 파일에 의존성으로 직접 포함되므로, 기본적으로 uv는 extra를 제거합니다. 또한 `--no-strip-extras`로 생성한 출력 파일은 `install` 및 `sync` 호출에서 제약 조건 파일로 사용할 수 없습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-strip-extras = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-strip-extras = true
    ```

---

#### [`no-strip-markers`](#pip_no-strip-markers) {: #pip_no-strip-markers }
<span id="no-strip-markers"></span>

`uv pip compile`이 생성하는 출력 파일에 환경 마커를 포함합니다.

`compile`이 생성하는 해석 결과는 대상 환경에 대해서만 올바름이 보장되므로, 기본적으로 uv는 환경 마커를 제거합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    no-strip-markers = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    no-strip-markers = true
    ```

---

#### [`only-binary`](#pip_only-binary) {: #pip_only-binary }
<span id="only-binary"></span>

미리 빌드된 wheel만 사용하고, 소스 배포판을 빌드하지 않습니다.

활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 주어진 패키지의 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.

여러 패키지를 제공할 수 있습니다. `:all:`로 모든 패키지에 wheel을 요구합니다. `:none:`으로 이전에 지정한 패키지를 지웁니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    only-binary = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    only-binary = ["ruff"]
    ```

---

#### [`output-file`](#pip_output-file) {: #pip_output-file }
<span id="output-file"></span>

`uv pip compile`이 생성한 요구 사항을 주어진 `requirements.txt` 파일에 씁니다.

파일이 이미 있으면 `--upgrade`도 함께 지정하지 않는 한 의존성을 해석할 때 기존 버전을 선호합니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    output-file = "requirements.txt"
    ```
=== "uv.toml"

    ```toml
    [pip]
    output-file = "requirements.txt"
    ```

---

#### [`prefix`](#pip_prefix) {: #pip_prefix }
<span id="prefix"></span>

지정한 디렉터리에 가상 환경이 있는 것처럼, 그 아래의 `lib`, `bin` 및 기타 최상위 폴더에 패키지를 설치합니다.

일반적으로 다른 환경에 설치하려면 `--python`을 사용하는 것이 좋습니다. `--prefix`로 설치한 스크립트와 기타 아티팩트는 `--prefix` 디렉터리에 추가된 인터프리터가 아니라 설치를 수행한 인터프리터를 참조하므로 이식할 수 없게 되기 때문입니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    prefix = "./prefix"
    ```
=== "uv.toml"

    ```toml
    [pip]
    prefix = "./prefix"
    ```

---

#### [`prerelease`](#pip_prerelease) {: #pip_prerelease }
<span id="prerelease"></span>

사전 릴리스 버전을 고려할 때 사용할 전략입니다.

기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(`if-necessary`).

**기본값**: `"if-necessary"`

**가능한 값**:

- `"disallow"`: 모든 사전 릴리스 버전을 허용하지 않습니다
- `"allow"`: 모든 사전 릴리스 버전을 허용합니다
- `"if-necessary"`: 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다
- `"explicit"`: 명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다
- `"if-necessary-or-explicit"`: `if-necessary`의 사용 중단된 별칭입니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    prerelease = "allow"
    ```
=== "uv.toml"

    ```toml
    [pip]
    prerelease = "allow"
    ```

---

#### [`python`](#pip_python) {: #pip_python }
<span id="python"></span>

패키지를 설치할 Python 인터프리터입니다.

기본적으로 uv는 현재 작업 디렉터리 또는 상위 디렉터리의 가상 환경에 설치합니다. `--python` 옵션을 사용하면 다른 인터프리터를 지정할 수 있으며, 이는 지속적 통합(CI) 환경이나 기타 자동화된 워크플로에서 사용하기 위한 것입니다.

지원되는 형식:
- `3.10`은 Windows에서는 레지스트리에서 설치된 Python 3.10을 찾고(`py --list-paths` 참고), Linux와 macOS에서는 `python3.10`을 찾습니다.
- `python3.10` 또는 `python.exe`는 `PATH`에서 주어진 이름의 바이너리를 찾습니다.
- `/home/ferris/.local/bin/python3.10`은 주어진 경로에 있는 바로 그 Python을 사용합니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    python = "3.10"
    ```
=== "uv.toml"

    ```toml
    [pip]
    python = "3.10"
    ```

---

#### [`python-platform`](#pip_python-platform) {: #pip_python-platform }
<span id="python-platform"></span>

요구 사항을 해석할 대상 플랫폼입니다.

`x86_64-unknown-linux-gnu` 또는 `aarch64-apple-darwin`처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 "타깃 트리플(target triple)"로 나타냅니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    python-platform = "x86_64-unknown-linux-gnu"
    ```
=== "uv.toml"

    ```toml
    [pip]
    python-platform = "x86_64-unknown-linux-gnu"
    ```

---

#### [`python-version`](#pip_python-version) {: #pip_python-version }
<span id="python-version"></span>

해석된 요구 사항이 지원해야 하는 최소 Python 버전입니다(예: `3.8` 또는 `3.8.17`).

패치 버전을 생략하면 최소 패치 버전으로 가정합니다. 예를 들어 `3.8`은 `3.8.0`으로 매핑됩니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    python-version = "3.8"
    ```
=== "uv.toml"

    ```toml
    [pip]
    python-version = "3.8"
    ```

---

#### [`reinstall`](#pip_reinstall) {: #pip_reinstall }
<span id="reinstall"></span>

이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. `refresh`를 함께 적용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    reinstall = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    reinstall = true
    ```

---

#### [`reinstall-package`](#pip_reinstall-package) {: #pip_reinstall-package }
<span id="reinstall-package"></span>

이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. `refresh-package`를 함께 적용합니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    reinstall-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    reinstall-package = ["ruff"]
    ```

---

#### [`require-build-hashes`](#pip_require-build-hashes) {: #pip_require-build-hashes }
<span id="require-build-hashes"></span>

`uv pip` 명령에서 모든 빌드 의존성에 해시를 요구합니다.

`[tool.uv]`의 `require-build-hashes`를 재정의합니다. 런타임 의존성에는 해시를 요구하지 않습니다. 런타임 의존성에는 `require-hashes`를 사용하세요.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    require-build-hashes = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    require-build-hashes = true
    ```

---

#### [`require-hashes`](#pip_require-hashes) {: #pip_require-hashes }
<span id="require-hashes"></span>

각 요구 사항에 일치하는 해시를 요구합니다.

해시 확인 모드는 전부 아니면 전무입니다. 활성화하면 *모든* 요구 사항에 해당하는 해시 또는 해시 집합을 제공해야 합니다. 또한 활성화하면 *모든* 요구 사항을 정확한 버전(예: `==1.0.0`)으로 고정하거나 직접 URL로 지정해야 합니다.

해시 확인 모드에는 다음과 같은 여러 추가 제약이 있습니다.

- Git 의존성은 지원하지 않습니다.
- 편집 가능한 설치는 지원하지 않습니다.
- 로컬 의존성은 디렉터리가 아니라 특정 wheel(`.whl`) 또는 소스 아카이브(`.zip`, `.tar.gz`)를 가리키는 경우가 아니면 지원하지 않습니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    require-hashes = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    require-hashes = true
    ```

---

#### [`resolution`](#pip_resolution) {: #pip_resolution }
<span id="resolution"></span>

주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.

기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(`highest`).

**기본값**: `"highest"`

**가능한 값**:

- `"highest"`: 각 패키지의 호환되는 가장 높은 버전으로 해석합니다
- `"lowest"`: 각 패키지의 호환되는 가장 낮은 버전으로 해석합니다
- `"lowest-direct"`: 직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    resolution = "lowest-direct"
    ```
=== "uv.toml"

    ```toml
    [pip]
    resolution = "lowest-direct"
    ```

---

#### [`strict`](#pip_strict) {: #pip_strict }
<span id="strict"></span>

Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지와 기타 문제를 감지합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    strict = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    strict = true
    ```

---

#### [`system`](#pip_system) {: #pip_system }
<span id="system"></span>

패키지를 시스템 Python 환경에 설치합니다.

기본적으로 uv는 현재 작업 디렉터리 또는 상위 디렉터리의 가상 환경에 설치합니다. `--system` 옵션은 대신 시스템 `PATH`에서 찾은 첫 번째 Python을 사용하도록 uv에 지시합니다.

경고: `--system`은 지속적 통합(CI) 환경에서 사용하기 위한 것이며, 시스템 Python 설치본을 수정할 수 있으므로 주의해서 사용해야 합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    system = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    system = true
    ```

---

#### [`target`](#pip_target) {: #pip_target }
<span id="target"></span>

패키지를 가상 환경이나 시스템 Python 환경이 아니라 지정한 디렉터리에 설치합니다. 패키지는 디렉터리의 최상위 수준에 설치됩니다.

**기본값**: `None`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    target = "./target"
    ```
=== "uv.toml"

    ```toml
    [pip]
    target = "./target"
    ```

---

#### [`torch-backend`](#pip_torch-backend) {: #pip_torch-backend }
<span id="torch-backend"></span>

PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다.

설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.

예를 들어 `cpu`로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, `cu126`으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.

`auto` 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.

이 설정은 `uv pip` 명령에만 적용됩니다.

이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.

**기본값**: `null`

**타입**: `str`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    torch-backend = "auto"
    ```
=== "uv.toml"

    ```toml
    [pip]
    torch-backend = "auto"
    ```

---

#### [`universal`](#pip_universal) {: #pip_universal }
<span id="universal"></span>

범용 해석을 수행하여 모든 운영 체제, 아키텍처, Python 구현과 호환되는 단일 `requirements.txt` 출력 파일을 생성하려고 시도합니다.

범용 모드에서는 현재 Python 버전(또는 사용자가 제공한 `--python-version`)을 하한으로 취급합니다. 예를 들어 `--universal --python-version 3.7`은 Python 3.7 이상에 대한 범용 해석을 생성합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    universal = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    universal = true
    ```

---

#### [`upgrade`](#pip_upgrade) {: #pip_upgrade }
<span id="upgrade"></span>

기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다.

**기본값**: `false`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    upgrade = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    upgrade = true
    ```

---

#### [`upgrade-package`](#pip_upgrade-package) {: #pip_upgrade-package }
<span id="upgrade-package"></span>

기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다.

단독 패키지 이름(`ruff`)과 버전 지정자(`ruff<0.5.0`)를 모두 받습니다.

**기본값**: `[]`

**타입**: `list[str]`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    upgrade-package = ["ruff"]
    ```
=== "uv.toml"

    ```toml
    [pip]
    upgrade-package = ["ruff"]
    ```

---

#### [`verify-hashes`](#pip_verify-hashes) {: #pip_verify-hashes }
<span id="verify-hashes"></span>

요구 사항 파일에 제공된 해시를 검증합니다.

`--require-hashes`와 달리 `--verify-hashes`는 모든 요구 사항에 해시가 있을 것을 요구하지 않습니다. 대신 해시가 포함된 요구 사항의 해시만 검증합니다.

**기본값**: `true`

**타입**: `bool`

**사용 예**:

=== "pyproject.toml"

    ```toml
    [tool.uv.pip]
    verify-hashes = true
    ```
=== "uv.toml"

    ```toml
    [pip]
    verify-hashes = true
    ```

---

