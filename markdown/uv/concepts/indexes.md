<!-- 원문: https://docs.astral.sh/uv/concepts/indexes/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 패키지 인덱스

기본적으로 uv는 의존성 해결과 패키지 설치에 [Python Package Index(PyPI)](https://pypi.org)를 사용합니다. 하지만
`[[tool.uv.index]]` 구성 옵션(과 이에 해당하는 명령줄 옵션 `--index`)을 통해 비공개 인덱스를 포함한 다른 패키지
인덱스를 사용하도록 구성할 수 있습니다.

## 인덱스 정의하기

의존성을 해결할 때 추가 인덱스를 포함하려면 `pyproject.toml`에 `[[tool.uv.index]]` 항목을 추가하세요:

```toml
[[tool.uv.index]]
# Optional name for the index.
name = "pytorch"
# Required URL for the index.
url = "https://download.pytorch.org/whl/cpu"
```

인덱스의 우선순위는 정의된 순서를 따릅니다. 즉, 구성 파일에 나열된 첫 번째 인덱스가 의존성을 해결할 때 가장 먼저
조회되며, 명령줄로 제공된 인덱스는 구성 파일의 인덱스보다 우선합니다.

기본적으로 uv는 Python Package Index(PyPI)를 "기본" 인덱스, 즉 다른 어떤 인덱스에서도 패키지를 찾지 못했을 때 사용하는
인덱스로 포함합니다. 인덱스 목록에서 PyPI를 제외하려면 다른 인덱스 항목에 `default = true`를 설정하세요(또는
`--default-index` 명령줄 옵션을 사용하세요):

```toml
[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cpu"
default = true
```

기본 인덱스는 인덱스 목록에서의 위치와 관계없이 항상 가장 낮은 우선순위로 취급됩니다.

인덱스 이름에는 영숫자, 대시, 밑줄, 마침표만 사용할 수 있으며 유효한 ASCII여야 합니다.

명령줄에서 (`--index`나 `--default-index`로) 또는 환경 변수(`UV_INDEX`나 `UV_DEFAULT_INDEX`)로 인덱스를 제공할
때는 URL, 구성된 이름, 또는 `<name>=<url>` 구문을 사용하세요:

```shell
# On the command line.
$ uv lock --index pytorch=https://download.pytorch.org/whl/cpu
# Via an environment variable.
$ UV_INDEX=pytorch=https://download.pytorch.org/whl/cpu uv lock
```

`--preview-features index-by-name`을 사용하면 구성된 인덱스 이름이 일치하는 경로보다 우선합니다.

## 프록시 인덱스

!!! note

    프록시 인덱스는 [미리 보기](preview.md) 상태이며 향후 릴리스에서 변경될 수 있습니다. 미리 보기 경고를 표시하지
    않으려면 `--preview-features proxy-index`를 전달하거나 uv 구성에서 `preview-features = ["proxy-index"]`를
    설정하세요.

프록시 인덱스는 lockfile에 기록된 업스트림 인덱스와 패키지 다운로드 URL을 바꾸지 않고, 패키지 해결과 다운로드를 다른
레지스트리를 통해 라우팅합니다.

이는 로컬 정책에 따라 일부 기여자는 새로 게시된 패키지를 제외하는 레지스트리를 사용해야 하고, 다른 기여자는 업스트림
인덱스를 직접 사용하는 경우에 유용합니다. 프록시와 업스트림 인덱스의 관계를 구성하면 두 그룹이 lockfile의 URL을 바꾸지
않고 lockfile을 공유할 수 있습니다.

프록시 인덱스를 구성하려면 `proxy-for`를 업스트림 인덱스의 이름이나 Simple API URL로 설정한
`[[tool.uv.proxy-index]]` 항목을 추가하세요. 프록시의 `url`은 uv가 패키지를 조회할 위치를, `artifact-base-url`은
패키지를 다운로드할 위치를 알려 줍니다. `uv.toml`에서는 대신 `[[proxy-index]]`를 사용하세요.

URL 대상은 암시적 기본값일 때의 PyPI를 포함하여 기존 인덱스를 선택합니다. 이 값은 자격 증명, 쿼리, 프래그먼트가 없는
절대 HTTP(S) URL이어야 합니다. PyPI를 기본 인덱스로 사용하는 여러 프로젝트에서 PyPI를 프록시하려면, 사용자 수준
[`uv.toml`](configuration-files.md)에 다음 항목을 추가하세요:

```toml title="uv.toml"
[[proxy-index]]
name = "mirror"
url = "https://proxy.example.com/simple/"
artifact-base-url = "https://proxy.example.com/files/"
proxy-for = "https://pypi.org/simple/"
```

!!! note

    PyPI의 `artifact-base-url` 기본값은 `https://files.pythonhosted.org/packages/`입니다.

환경 변수로 프록시 인덱스를 구성할 수도 있습니다. 다음 설정은 위의 `uv.toml` 항목과 동등합니다.

```bash
export UV_PROXY_INDEX=mirror=https://proxy.example.com/simple/
export UV_PROXY_INDEX_MIRROR_PROXY_FOR=https://pypi.org/simple/
export UV_PROXY_INDEX_MIRROR_ARTIFACT_BASE_URL=https://proxy.example.com/files/
```

`UV_PROXY_INDEX`는 공백으로 구분된 하나 이상의 `name=URL` 항목을 받습니다. 각 프록시에는 두 개의 동반 변수가 모두
필요합니다. [인덱스 자격 증명](#authentication)과 마찬가지로 변수 이름에서 프록시 이름을 대문자로 바꾸고 하이픈과
마침표를 밑줄로 바꾸세요. `UV_PROXY_INDEX_{name}_PROXY_FOR`를 업스트림의 Simple API URL이나 정확한 이름으로
설정하세요.

각 업스트림에 대해 uv는 일치하는 첫 번째 프록시 선언 전체를 사용합니다. uv는 `UV_PROXY_INDEX`를 시작으로 프로젝트,
사용자, 시스템 구성 순으로, 각 소스 안에서는 선언 순서대로 프록시를 읽습니다.

한 프록시가 다른 프록시를 재정의하더라도 프록시 이름은 환경과 구성 파일 전체에서 고유해야 합니다.

이름이 `mirror`인 프록시의 인증에는 `UV_INDEX_MIRROR_USERNAME`과 `UV_INDEX_MIRROR_PASSWORD`를 사용하세요.

`uv.lock`에 기록된 파일을 다운로드할 때, uv는 프록시의 패키지 목록에서 조회하지 않고 프록시를 사용하도록 URL을 다시
씁니다. 목록에서 파일을 숨겨도 다운로드가 차단되지는 않으며, 프록시가 다운로드 자체를 거부해야 합니다. uv는 여전히
캐시된 사본을 재사용할 수 있습니다.

`pylock.toml`에서 설치할 때 uv는 `packages.index`가 해당 패키지의 업스트림 인덱스를 식별하는 경우에만 프록시를 사용할
수 있습니다. 이 필드가 없으면 uv는 기록된 아티팩트 URL에서 직접 다운로드합니다.
`uv pip compile --format pylock.toml`은 프록시된 인덱스에서 파일을 선택하면 `packages.index`에 업스트림 URL을
기록합니다.

다른 인덱스를 프록시하려면 그 인덱스의 `artifact-base-url`을 구성하세요. 이름으로 선택하려면 업스트림에 `name`을
지정하세요:

```toml title="uv.toml"
[[index]]
name = "private"
url = "https://packages.example.com/simple/"
artifact-base-url = "https://downloads.example.com/packages/"

[[proxy-index]]
name = "private-mirror"
url = "https://proxy.example.com/simple/"
artifact-base-url = "https://proxy.example.com/files/"
proxy-for = "private"
```

이름이 있는 업스트림에는 `UV_INDEX_{name}_ARTIFACT_BASE_URL`을 사용하여 `artifact-base-url`을 설정하거나 재정의할 수
있습니다. 예를 들어 다음 환경 변수는 `uv lock`에 위의 `uv.toml`과 같은 구성을 제공합니다.

```bash
export UV_INDEX=private=https://packages.example.com/simple/
export UV_INDEX_PRIVATE_ARTIFACT_BASE_URL=https://downloads.example.com/packages/
export UV_PROXY_INDEX=private-mirror=https://proxy.example.com/simple/
export UV_PROXY_INDEX_PRIVATE_MIRROR_PROXY_FOR=private
export UV_PROXY_INDEX_PRIVATE_MIRROR_ARTIFACT_BASE_URL=https://proxy.example.com/files/
```

패키지 파일은 각 인덱스의 `artifact-base-url` 뒤에 같은 경로를 가져야 합니다. 예를 들어
`https://downloads.example.com/packages/example/package.whl`은
`https://proxy.example.com/files/example/package.whl`에 매핑됩니다. 패키지 파일 경로를 바꾸는 프록시는 지원되지
않습니다. uv는 고정할 때 업스트림 경로를 확인하지 않으므로, 경로를 바꾸는 프록시는 프록시를 통해서만 작동하는
lockfile을 만들 수 있습니다. 확인하려면 캐시가 비어 있는 새 환경에서 프록시 없이 frozen 설치를 시도해 보세요.

uv는 기존 `uv.lock`을 내보낼 때를 포함하여, `uv.lock`이나 `pylock.toml`에 쓰는 프록시된 아티팩트마다 지원되는 해시를
요구합니다. `uv sync --frozen`은 기존 `uv.lock`에 해시가 없는 프록시된 아티팩트를 설치할 수 있지만, 해시가 있으면
검증합니다.

`wheel-variants` 미리 보기가 활성화되어 있으면 uv는 프록시가 알린 URL에서 `*-variants.json` 메타데이터를 가져옵니다.
이 메타데이터에는 `artifact-base-url` 매핑이 적용되지 않습니다.

아티팩트 다운로드에 다른 호스트의 인증이 필요하다면 `artifact-base-url`에 자격 증명을 구성하세요.

### 이전 버전의 uv와 미러 공유하기

이미 `UV_DEFAULT_INDEX`를 PyPI 미러로 설정했다면, 그대로 두고 그 미러를 프록시로 선언할 수 있습니다.

```bash
export UV_DEFAULT_INDEX=https://proxy.example.com/simple/
export UV_PROXY_INDEX="mirror=$UV_DEFAULT_INDEX"
export UV_PROXY_INDEX_MIRROR_PROXY_FOR=https://pypi.org/simple/
export UV_PROXY_INDEX_MIRROR_ARTIFACT_BASE_URL=https://proxy.example.com/files/
export UV_DEFAULT_INDEX_IS_PROXY=1
```

`uv lock`을 실행하여 `uv.lock`의 미러 URL을 PyPI와 `files.pythonhosted.org` URL로 바꾸세요. lockfile이 이미 그
URL을 사용한다면 그대로 유지됩니다. uv는 미러를 통해 패키지를 조회하고 파일을 다운로드합니다.

기본값을 명령줄, 환경, 파일 중 어디에서 설정했든 업스트림은 자신이 대체하는 기본값의 우선순위를 유지합니다. 여기서
PyPI는 여전히 프로젝트의 기본값보다 우선합니다.

이는 기본값이 프록시 URL 자체이고 `proxy-for`가 기본 인덱스를 선택할 때 작동합니다. 여러 프록시가 그 인덱스를
제공한다면 첫 번째 프록시만 이를 대신할 수 있습니다. `--index https://pypi.org/simple/`도 전달하면 URL이 그 추가
인덱스와 먼저 일치하므로 uv가 구성을 거부합니다. 구성 파일에 프록시를 선언할 수 있지만, 이전 버전의 uv가 같은 파일을
읽고 `[[proxy-index]]`를 거부할 수 있다면 환경에 두세요.

업데이트된 lockfile을 공유하기 전에 이전 클라이언트가 `files.pythonhosted.org`에 접근할 수 있는지 확인하세요.
`UV_PROXY_INDEX`를 무시하는 버전은 여전히 미러에 대해 해결하지만, `uv sync --frozen`은 lockfile의 URL에서
다운로드합니다. 네트워크가 직접 다운로드를 차단한다면 lockfile을 마이그레이션하기 전에 해당 클라이언트를
업그레이드하세요. 이전 버전에서는 `uv lock --check`가 실패할 수도 있고 `uv lock`이 미러 URL을 다시 쓸 수도 있습니다.

`uv add --default-index <mirror-url>`은 `pyproject.toml`에 미러를 남기지 않습니다. 이후 명령에서 옵션을 다시
전달하거나 `UV_DEFAULT_INDEX`를 설정된 상태로 유지하세요.

## 패키지를 인덱스에 고정하기

`tool.uv.sources` 항목에 인덱스를 지정하여 패키지를 특정 인덱스에 고정할 수 있습니다. 패키지를 프록시된 인덱스에
고정하려면 업스트림 인덱스의 이름을 사용하세요. 예를 들어 `torch`가 _항상_ `pytorch` 인덱스에서 설치되게 하려면
`pyproject.toml`에 다음을 추가하세요:

```toml
[tool.uv.sources]
torch = { index = "pytorch" }

[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cpu"
```

마찬가지로 플랫폼에 따라 다른 인덱스에서 가져오려면, 환경 마커로 구분되는 소스 목록을 제공할 수 있습니다:

```toml title="pyproject.toml"
[project]
dependencies = ["torch"]

[tool.uv.sources]
torch = [
  { index = "pytorch-cpu", marker = "sys_platform == 'darwin'"},
  { index = "pytorch-cu130", marker = "sys_platform != 'darwin'"},
]

[[tool.uv.index]]
name = "pytorch-cpu"
url = "https://download.pytorch.org/whl/cpu"

[[tool.uv.index]]
name = "pytorch-cu130"
url = "https://download.pytorch.org/whl/cu130"
```

인덱스를 `explicit = true`로 표시하면, 명시적으로 고정하지 않은 패키지가 그 인덱스에서 설치되는 것을 막을 수
있습니다. 예를 들어 `torch`는 `pytorch` 인덱스에서 설치하고 다른 모든 패키지는 PyPI에서 설치하려면
`pyproject.toml`에 다음을 추가하세요:

```toml
[tool.uv.sources]
torch = { index = "pytorch" }

[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cpu"
explicit = true
```

`tool.uv.sources`에서 참조하는 이름이 있는 인덱스는 프로젝트의 `pyproject.toml` 파일 안에 정의되어야 합니다.
명령줄, 환경 변수, 사용자 수준 구성으로 제공된 인덱스는 인식되지 않습니다.

!!! note

    워크스페이스에서 멤버는 자체 `pyproject.toml`이나 워크스페이스 루트의 `pyproject.toml`에 정의된 인덱스를 참조할 수
    있습니다. 둘 다 같은 이름의 인덱스를 정의하면 멤버의 정의가 우선합니다.

    하지만 `cache-control`, `ignore-error-codes`, `ignore-file-sizes` 같은 인덱스별 설정은 워크스페이스 구성에서
    읽습니다. 이러한 설정을 적용하려면 한 멤버만 인덱스를 사용하더라도 워크스페이스 루트에 인덱스를 정의하세요.

인덱스가 `default = true`와 `explicit = true` 둘 다로 표시되어 있으면 명시적 인덱스(즉, `tool.uv.sources`를 통해서만
사용 가능)로 취급되면서, 기본 인덱스에서 PyPI도 제거됩니다.

## 여러 인덱스에서 검색하기

기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 그 첫 번째 인덱스에 있는 것으로 해결을
제한합니다(`first-index`).

예를 들어 `[[tool.uv.index]]`로 내부 인덱스를 지정했을 때 패키지가 그 내부 인덱스에 있으면, 그 패키지는 _항상_ 내부
인덱스에서 설치되고 PyPI에서는 절대 설치되지 않습니다. 이는 공격자가 내부 패키지와 같은 이름의 악성 패키지를 PyPI에
게시하여 내부 패키지 대신 악성 패키지가 설치되게 하는 "의존성 혼동(dependency confusion)" 공격을 막기 위한
것입니다. 예를 들어 2022년 12월의
[`torchtriton` 공격](https://pytorch.org/blog/compromised-nightly-dependency/)을 참조하세요.

다른 인덱스 동작을 사용하려면 `--index-strategy` 명령줄 옵션이나 `UV_INDEX_STRATEGY` 환경 변수를 사용하세요. 다음
값을 지원합니다:

- `first-index`(기본값): 모든 인덱스에서 각 패키지를 검색하되, 후보 버전을 패키지가 있는 첫 번째 인덱스의 버전으로
  제한합니다.
- `unsafe-first-match`: 모든 인덱스에서 각 패키지를 검색하되, 다른 인덱스에 더 새로운 버전이 있더라도 호환되는 버전이
  있는 첫 번째 인덱스를 우선합니다.
- `unsafe-best-match`: 모든 인덱스에서 각 패키지를 검색하고, 후보 버전을 모두 합친 집합에서 가장 좋은 버전을
  선택합니다.

`unsafe-best-match`는 pip의 동작에 가장 가깝지만 사용자를 "의존성 혼동" 공격의 위험에 노출시킵니다.

## 인증

대부분의 비공개 패키지 인덱스는 패키지에 접근할 때 인증을 요구하며, 보통 사용자 이름과 비밀번호(또는 액세스 토큰)를
사용합니다.

!!! tip

    특정 비공개 인덱스 제공업체에 인증하는 방법은 전용 가이드를 참조하세요:
    [Azure Artifacts](../guides/integration/azure.md),
    [Google Artifact Registry](../guides/integration/google.md),
    [AWS CodeArtifact](../guides/integration/aws.md),
    [JFrog Artifactory](../guides/integration/jfrog.md).

### 자격 증명 직접 제공하기

환경 변수를 사용하거나 URL에 포함하여 자격 증명을 직접 제공할 수 있습니다.

예를 들어 사용자 이름(`public`)과 비밀번호(`koala`)가 필요한 `internal-proxy`라는 인덱스가 있다면, `pyproject.toml`에
(자격 증명 없이) 인덱스를 정의하세요:

```toml
[[tool.uv.index]]
name = "internal-proxy"
url = "https://example.com/simple"
```

이제 `UV_INDEX_INTERNAL_PROXY_USERNAME`과 `UV_INDEX_INTERNAL_PROXY_PASSWORD` 환경 변수를 설정할 수 있습니다. 여기서
`INTERNAL_PROXY`는 인덱스 이름을 대문자로 바꾸고 영숫자가 아닌 문자를 밑줄로 바꾼 것입니다:

```sh
export UV_INDEX_INTERNAL_PROXY_USERNAME=public
export UV_INDEX_INTERNAL_PROXY_PASSWORD=koala
```

환경 변수로 자격 증명을 제공하면 일반 텍스트인 `pyproject.toml` 파일에 민감한 정보를 저장하지 않을 수 있습니다.

또는 인덱스 정의에 자격 증명을 직접 포함할 수 있습니다:

```toml
[[tool.uv.index]]
name = "internal"
url = "https://public:koala@pypi-proxy.corp.dev/simple"
```

보안을 위해 자격 증명은 `uv.lock` 파일에 _절대_ 저장되지 않습니다. 따라서 uv는 설치할 때 인증된 URL에 _반드시_ 접근할
수 있어야 합니다.

### 자격 증명 제공자 사용하기

자격 증명을 직접 제공하는 것 외에도 uv는 netrc와 keyring에서 자격 증명을 탐색하는 기능을 지원합니다. 특정 자격 증명
제공자를 설정하는 방법은 [HTTP 인증](authentication/http.md) 문서를 참조하세요.

기본적으로 uv는 제공자를 조회하기 전에 인증되지 않은 요청을 시도합니다. 요청이 실패하면 자격 증명을 검색합니다. 자격
증명을 찾으면 인증된 요청을 시도합니다.

!!! note

    사용자 이름이 설정되어 있으면 uv는 인증되지 않은 요청을 하기 전에 자격 증명을 검색합니다.

일부 인덱스(예: GitLab)는 인증되지 않은 요청을 PyPI 같은 공개 인덱스로 전달하므로 uv가 자격 증명을 검색하지 않게
됩니다. 이 동작은 `authenticate` 설정을 사용하여 인덱스별로 바꿀 수 있습니다. 예를 들어 항상 자격 증명을 검색하려면
다음과 같이 합니다:

```toml hl_lines="4"
[[tool.uv.index]]
name = "example"
url = "https://example.com/simple"
authenticate = "always"
```

`authenticate`가 `always`로 설정되어 있으면 uv는 자격 증명을 적극적으로 검색하고, 찾을 수 없으면 오류를 발생시킵니다.

### 오류 코드 무시하기

[첫 번째 인덱스 전략](#searching-across-multiple-indexes)을 사용할 때 uv는 HTTP 401 Unauthorized나 HTTP 403
Forbidden 상태 코드를 만나면 인덱스 검색을 중단합니다. 한 가지 예외로, uv는 `pytorch` 인덱스를 검색할 때 403을
무시합니다(이 인덱스는 패키지가 없을 때 403을 반환하기 때문입니다).

기본적으로 uv는 인덱스에서 배포판 메타데이터나 아카이브를 가져올 때 HTTP 오류를 만나도 해결을 중단합니다. 그 오류를
무시하면 영향을 받는 패키지 버전이 사용할 수 없는 것으로 표시되어 리졸버가 다른 버전을 시도할 수 있습니다.

인덱스에서 어떤 오류 코드를 무시할지 구성하려면 `ignore-error-codes` 설정을 사용하세요. 예를 들어 비공개 인덱스에서
403은 무시하고 401은 무시하지 않으려면 다음과 같이 합니다:

```toml
[[tool.uv.index]]
name = "private-index"
url = "https://private-index.com/simple"
authenticate = "always"
ignore-error-codes = [403]
```

uv는 `404 Not Found`를 만나면 항상 인덱스 검색을 계속합니다. 이는 재정의할 수 없습니다.

### 인증 비활성화하기

자격 증명 유출을 방지하기 위해 인덱스의 인증을 비활성화할 수 있습니다:

```toml hl_lines="4"
[[tool.uv.index]]
name = "example"
url = "https://example.com/simple"
authenticate = "never"
```

`authenticate`가 `never`로 설정되어 있으면 uv는 해당 인덱스의 자격 증명을 절대 검색하지 않으며, 자격 증명이 직접
제공되면 오류를 발생시킵니다.

### 캐시 제어 헤더 사용자 정의하기

기본적으로 uv는 인덱스가 제공하는 캐시 제어 헤더를 따릅니다. 예를 들어 PyPI는 패키지 메타데이터를 `max-age=600`
헤더와 함께 제공하여 uv가 패키지 메타데이터를 10분 동안 캐시할 수 있게 하고, wheel과 소스 배포판은
`max-age=365000000, immutable` 헤더와 함께 제공하여 uv가 아티팩트를 무기한 캐시할 수 있게 합니다.

인덱스의 캐시 제어 헤더를 재정의하려면 `cache-control` 설정을 사용하세요:

```toml
[[tool.uv.index]]
name = "example"
url = "https://example.com/simple"
cache-control = { api = "max-age=600", files = "max-age=365000000, immutable" }
```

`cache-control` 설정은 두 개의 선택적 키를 가진 객체를 받습니다:

- `api`: Simple API 요청(패키지 메타데이터)의 캐싱을 제어합니다.
- `files`: 아티팩트 다운로드(wheel과 소스 배포판)의 캐싱을 제어합니다.

이 키의 값은
[HTTP Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) 구문을 따르는
문자열입니다. 예를 들어 uv가 항상 패키지 메타데이터를 다시 검증하게 하려면 `api = "no-cache"`를 설정하세요:

```toml
[[tool.uv.index]]
name = "example"
url = "https://example.com/simple"
cache-control = { api = "no-cache" }
```

이 설정은 주로, 의도치 않게 캐싱을 비활성화하는 경우가 많은 비공개 인덱스의 기본 캐시 제어 헤더를 재정의하는 데
사용됩니다. 일반적으로 캐싱 헤더에 대한 PyPI의 방식을 따르는 것, 즉 `api = "max-age=600"`과
`files = "max-age=365000000, immutable"`로 설정하는 것을 권장합니다.

### 잘못된 파일 크기 무시하기

기본적으로 uv는 wheel이나 소스 배포판이 인덱스가 보고한 크기를 초과하면 다운로드를 중단합니다. 인덱스가 잘못된 크기를
보고한다면 그 인덱스에 `ignore-file-sizes = true`를 설정하세요. uv는 여전히 해시를 검증합니다.

```toml
[[tool.uv.index]]
name = "internal"
url = "https://internal.example.com/simple"
ignore-file-sizes = true
```

인덱스에 `ignore-file-sizes = true`가 설정되어 있으면 uv는 `pylock.toml` 파일을 생성할 때 그 인덱스의 파일 크기를
생략합니다. 이 설정은 `pylock.toml`에서 설치할 때 uv가 크기를 확인하는 방식에는 영향을 주지 않습니다.

### 해시 알고리즘 요구하기

인덱스가 배포판에 대해 여러 해시를 알리면 uv는 lockfile에 기록할 단일 해시를 선택합니다. 인덱스에서 해결된 배포판에
특정 알고리즘을 요구하려면 `hash-algorithm` 설정을 사용하세요:

```toml
[tool.uv]
preview-features = ["index-hash-algorithm"]

[[tool.uv.index]]
name = "private-index"
url = "https://private-index.com/simple"
hash-algorithm = "sha256"
```

고정된 배포판이 요구된 알고리즘을 알리지 않으면 uv는 다른 해시 알고리즘으로 대체하지 않고 실패합니다.

### 인덱스에 `exclude-newer` 구성하기

[`exclude-newer`](resolution.md#reproducible-resolutions)를 사용한다면 특정 인덱스에 다른 기준 시점을 구성할 수
있습니다:

```toml
[[tool.uv.index]]
name = "internal"
url = "https://internal.example.com/simple"
exclude-newer = "7 days"
```

인덱스별 값은 그 인덱스에서 제공되는 패키지에만 영향을 줍니다. `exclude-newer-package`로 그 인덱스의 개별 패키지에
대한 기준 시점을 재정의할 수 있습니다:

```toml
[[tool.uv.index]]
name = "internal"
url = "https://internal.example.com/simple"
exclude-newer = "7 days"
exclude-newer-package = { example = false }
```

`[tool.uv.exclude-newer-package]`나 명령줄의 패키지별 재정의는 인덱스별 패키지 재정의보다 우선합니다.

인덱스가 `upload-time` 메타데이터를 제공하지 않는다면 그 인덱스의 기준 시점을 완전히 비활성화할 수 있습니다:

```toml
[[tool.uv.index]]
name = "internal"
url = "https://internal.example.com/simple"
exclude-newer = false
```

## "플랫" 인덱스

기본적으로 `[[tool.uv.index]]` 항목은 [PEP 503](https://peps.python.org/pep-0503/) Simple Repository API를
구현하는 PyPI 방식의 레지스트리로 간주됩니다. 하지만 uv는 wheel과 소스 배포판의 플랫 목록을 담은 로컬 디렉터리나 HTML
페이지인 "플랫" 인덱스도 지원합니다. pip에서는 이러한 인덱스를 `--find-links` 옵션으로 지정합니다.

`pyproject.toml`에 플랫 인덱스를 정의하려면 `format = "flat"` 옵션을 사용하세요:

```toml
[[tool.uv.index]]
name = "example"
url = "/path/to/directory"
format = "flat"
```

플랫 인덱스는 Simple Repository API 인덱스와 같은 기능 집합(예: `explicit = true`)을 지원합니다.
`tool.uv.sources`를 사용하여 패키지를 플랫 인덱스에 고정할 수도 있습니다.

## `--index-url`과 `--extra-index-url`

`[[tool.uv.index]]` 구성 옵션 외에도 uv는 호환성을 위해 pip 방식의 `--index-url`과 `--extra-index-url` 명령줄
옵션을 지원합니다. `--index-url`은 기본 인덱스를 정의하고 `--extra-index-url`은 추가 인덱스를 정의합니다.

이 옵션은 `[[tool.uv.index]]` 구성 옵션과 함께 사용할 수 있으며 같은 우선순위 규칙을 따릅니다:

- 기본 인덱스는 레거시 `--index-url` 인자로 정의했든, 권장되는 `--default-index` 인자로 정의했든,
  `default = true`인 `[[tool.uv.index]]` 항목으로 정의했든 항상 가장 낮은 우선순위로 취급됩니다.
- 인덱스는 레거시 `--extra-index-url` 인자, 권장되는 `--index` 인자, `[[tool.uv.index]]` 항목 중 어느 것으로
  정의했든 정의된 순서대로 조회됩니다.

사실상 `--index-url`과 `--extra-index-url`은 이름 없는 `[[tool.uv.index]]` 항목으로 생각할 수 있으며, 전자에는
`default = true`가 활성화되어 있습니다. 이런 맥락에서 `--index-url`은 `--default-index`에, `--extra-index-url`은
`--index`에 매핑됩니다.
