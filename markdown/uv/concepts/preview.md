<!-- 원문: https://docs.astral.sh/uv/concepts/preview/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 미리 보기 기능

uv에는 선택적으로 사용할 수 있는 미리 보기 기능이 있습니다. 이는 모든 사용자에게 활성화하기 전에 커뮤니티의 피드백을 받을
기회를 제공하고, 변경 사항이 전체적으로 이롭다는 확신을 높이기 위한 것입니다.

## 미리 보기 기능 활성화하기

모든 미리 보기 기능을 활성화하려면 `--preview` 플래그를 사용하세요:

```console
$ uv run --preview ...
```

또는 `UV_PREVIEW` 환경 변수를 설정하세요:

```console
$ UV_PREVIEW=1 uv run ...
```

특정 미리 보기 기능을 활성화하려면 `--preview-features` 플래그를 사용하세요:

```console
$ uv run --preview-features foo ...
```

`--preview-features` 플래그를 반복하여 여러 기능을 활성화할 수 있습니다:

```console
$ uv run --preview-features foo --preview-features bar ...
```

또는 쉼표로 구분된 목록으로 기능을 제공할 수 있습니다:

```console
$ uv run --preview-features foo,bar ...
```

`UV_PREVIEW_FEATURES` 환경 변수도 비슷하게 사용할 수 있습니다. 예:

```console
$ UV_PREVIEW_FEATURES=foo,bar uv run ...
```

`uv.toml`, `pyproject.toml`의 `[tool.uv]` 아래, PEP 723 메타데이터에서도 미리 보기 기능을 활성화할 수 있습니다:

```toml
preview-features = ["foo", "bar"]
```

모든 미리 보기 기능을 활성화하려면 `preview-features = true`를 설정하세요.

일부 미리 보기 기능은 구성 파일을 불러오기 전에 적용되므로 구성에서 활성화할 수 없습니다.

하위 호환성을 위해, 존재하지 않는 미리 보기 기능을 활성화하면 어디에서 지정했든 오류가 아니라 경고가 표시됩니다.

## 미리 보기 기능 사용하기

동작 변경이 사용자의 상호 작용을 조건으로 하는 경우, 미리 보기 설정을 바꾸지 않고도 미리 보기 기능을 사용할 수 있는
경우가 많습니다. 예를 들어 `pylock.toml` 지원이 미리 보기 상태인 동안에도, 추가 구성 없이 `pylock.toml` 파일과 함께
`uv pip install`을 사용할 수 있습니다. `pylock.toml` 파일을 지정하는 것 자체가 그 기능을 사용하려는 의도를 나타내기
때문입니다. 하지만 기능이 미리 보기 상태라는 경고가 표시됩니다. 미리 보기 기능을 활성화하면 경고가 표시되지 않습니다.

## lockfile의 미리 보기 기능

미리 보기 기능이 `uv.lock`의 구조를 바꾸면, 그 기능이 활성화되어 있는 동안에만 그 lockfile에서 설치할 수 있습니다.
lockfile을 다운그레이드하려면 기능을 비활성화하고 `uv sync --refresh`를 실행하세요. uv가 그 기능 없이는 고정된 패키지를
읽을 수 없다면 버전이나 해시를 유지할 수 없습니다. 이 경우 `uv sync --refresh --upgrade`를 사용하여 모든 패키지를
처음부터 해결하세요.

## 사용 가능한 미리 보기 기능

다음 미리 보기 기능을 사용할 수 있습니다:

### `add-bounds` {#add-bounds}

[`add-bounds`](https://docs.astral.sh/uv/reference/settings/#add-bounds) 설정은 `uv add`가 추가하는 기본 버전 경계를 제어합니다. 기본 하한 대신 의존성을 메이저 또는 마이너 버전 범위로 제한하거나 정확한 버전으로 고정할 수 있습니다.

### `adjust-ulimit` {#adjust-ulimit}

Unix에서 uv는 시작할 때 프로세스의 열린 파일 수 소프트 제한을 하드 제한까지 올립니다. 이는 동시 작업 중에 "too many open files" 오류를 피하는 데 도움이 되며, 자식 프로세스는 올라간 제한을 상속합니다.

### `artifact-hash-filtering` {#artifact-hash-filtering}

`uv pip compile --generate-hashes` 명령은 생성되는 해시를 선택된 바이너리 및 빌드 정책이 허용하는 아티팩트로 제한합니다. 예를 들어 소스 빌드가 비활성화되어 있으면 소스 배포판의 해시가 생략됩니다.

### `audit-command` {#audit-command}

`uv audit`과 `uv tool audit` 명령은 프로젝트와 설치된 도구의 의존성에 알려진 취약점이 있는지 확인합니다. 도구 감사는 [`tool-install-locks`](#tool-install-locks) 기능이 기록한 lockfile을 사용합니다. 두 기능을 모두 활성화하면 `uv tool audit`의 미리 보기 경고가 표시되지 않습니다.

### `auth-helper` {#auth-helper}

[`uv auth helper`](authentication/cli.md#using-credentials-with-external-tools) 명령을 사용하면 외부 도구가 uv를 통해 HTTP 자격 증명을 가져올 수 있습니다. 현재 Bazel 자격 증명 도우미 프로토콜을 지원하며, 표준 입력에서 JSON 요청을 읽고, 자격 증명을 사용할 수 있으면 인증 헤더가 담긴 JSON 응답을 씁니다.

### `azure-endpoint` {#azure-endpoint}

uv는 Azure 자격 증명을 사용하여 Azure Blob Storage 엔드포인트에 대한 요청을 인증할 수 있습니다. 엔드포인트를 식별하려면 [`UV_AZURE_ENDPOINT_URL`](https://docs.astral.sh/uv/reference/environment/#uv_azure_endpoint_url)을 설정하세요. 인증에는 Azure CLI 자격 증명과 워크로드 ID를 포함한 기본 Azure 자격 증명 체인이 사용됩니다.

### `batch-export` {#batch-export}

`uv export --batch` 옵션은 `[[export]]` 항목이 있는 TOML 매니페스트에서 여러 의존성 선택을 내보냅니다. 각 항목은 `output-file`과 자체 패키지, extra, 의존성 그룹 선택을 지정합니다. 출력 경로는 매니페스트를 기준으로 합니다.

### `build-dependency-check` {#build-dependency-check}

격리되지 않은 `uv build`를 실행하기 전에 uv는 선택된 환경이 선언된 빌드 요구 사항, 백엔드가 보고한 빌드 요구 사항, 전이 빌드 요구 사항을 만족하는지 확인합니다. 이를 통해 빌드하기 전에 누락되었거나 호환되지 않는 빌드 의존성을 보고합니다. 확인을 건너뛰려면 `--skip-dependency-check`를 사용하세요.

### `build-dependency-hashes` {#build-dependency-hashes}

`--require-build-hashes` 옵션은 전이 의존성을 포함한 모든 빌드 의존성에 해시를 요구합니다. 빌드, 프로젝트 해결, 설치 중에 빌드 의존성을 다운로드할 때 적용됩니다. 구성과 예외는 [프로젝트 빌드 의존성 해시](projects/build.md#project-build-dependency-hashes)를 참조하세요.

### `build-lazy-imports` {#build-lazy-imports}

uv는 CPython 3.15 이상에서 빌드 백엔드를 호출할 때 지연 임포트를 활성화합니다. 이렇게 하면 빌드 중에 임포트가 수행하는 작업을 줄일 수 있지만, 서드파티 빌드 백엔드에서 임포트 시점의 부수 효과가 달라질 수도 있습니다.

### `cache-physical-space` {#cache-physical-space}

캐시 정리가 macOS와 Linux에서 하드링크와 쓰기 시 복사(copy-on-write) 복제를 고려하여 회수된 물리적 디스크 공간을 보고합니다. 항목에 할당된 크기를 측정할 수 없으면 uv는 하한을 보고합니다. 다른 플랫폼에서는 더 대략적인 추정치를 계속 사용합니다. 자세한 내용은 [캐시 지우기](cache.md#clearing-the-cache)를 참조하세요.

### `cache-size` {#cache-size}

`uv cache size` 명령은 uv 캐시의 전체 크기를 보고합니다. 사람이 읽을 수 있는 출력과 기계가 읽을 수 있는 바이트 수를 지원합니다. 이 기능을 활성화하면 미리 보기 경고가 표시되지 않습니다.

### `centralized-project-envs` {#centralized-project-envs}

uv는 기본 [프로젝트 가상 환경](projects/layout.md#centralized-project-environments)을 캐시에 저장하고 `.venv`를 캐시된 환경에 링크하려고 시도합니다. 인터프리터를 바꾸면 나중에 재사용할 수 있는 별도의 캐시된 환경이 선택됩니다. 명시적인 환경 경로와 `--active`로 선택한 환경은 중앙 집중화되지 않습니다.

### `check-command` {#check-command}

`uv check` 명령은 ty로 Python 타입 검사를 실행합니다. 프로젝트의 환경을 사용하여 임포트를 해결하며, 검사하기 전에 그 환경을 동기화할 수 있습니다. 이 기능을 활성화하면 미리 보기 경고가 표시되지 않습니다.

### `detect-module-conflicts` {#detect-module-conflicts}

uv는 여러 패키지가 같은 환경에 충돌하는 Python 모듈을 설치하면 경고합니다. 이러한 충돌이 있으면 패키지들의 배포판 이름이 다르더라도 임포트가 설치 순서에 따라 달라질 수 있습니다.

### `extra-build-dependencies` {#extra-build-dependencies}

[`extra-build-dependencies`](projects/config.md#augmenting-build-dependencies) 설정은 빌드 격리를 비활성화하지 않고 패키지의 선언된 빌드 의존성을 보강합니다. 누락된 빌드 의존성을 제공하거나, `match-runtime = true`를 사용하여 빌드 의존성이 프로젝트 환경과 같은 버전을 사용하도록 할 수 있습니다.

### `format-command` {#format-command}

`uv format` 명령은 Ruff로 Python 코드의 서식을 지정하며, 필요하면 포매터를 다운로드합니다. `--check`로 서식을 확인하거나 `--diff`로 제안된 변경 사항을 표시할 수도 있습니다. 이 기능을 활성화하면 미리 보기 경고가 표시되지 않습니다.

### `frozen-lockfile` {#frozen-lockfile}

frozen 프로젝트 명령이 워크스페이스의 `pyproject.toml` 파일 없이 `uv.lock`을 사용할 수 있습니다. 탐색하려면 리비전 5 이상의 lockfile이 필요하며, 이 lockfile에는 매니페스트 없이 의존성을 선택하는 데 필요한 워크스페이스 정보가 기록됩니다.

### `gcs-endpoint` {#gcs-endpoint}

uv는 Google Cloud 자격 증명을 사용하여 Google Cloud Storage 엔드포인트에 대한 요청을 인증할 수 있습니다. 엔드포인트를 식별하려면 [`UV_GCS_ENDPOINT_URL`](https://docs.astral.sh/uv/reference/environment/#uv_gcs_endpoint_url)을 설정하세요. 인증에는 `GOOGLE_APPLICATION_CREDENTIALS`나 애플리케이션 기본 자격 증명(Application Default Credentials)이 사용됩니다.

### `http2-keep-alive` {#http2-keep-alive}

활성 요청이 있는 HTTP/2 연결에서 uv는 15초 동안 들어오는 데이터가 없으면 `PING`을 보냅니다. 상대가 확인 응답 기한을 넘기면 uv는 연결을 닫으며, 그 연결을 공유하는 모든 요청이 중단됩니다. 일부 서버는 클라이언트가 ping을 보낼 수 있는 빈도를 제한합니다.

확인 응답 타임아웃은 읽기 타임아웃의 3분의 1이며, 최소 10초, 최대 20초입니다. 기본값이 30초인 [`UV_HTTP_TIMEOUT`](https://docs.astral.sh/uv/reference/environment/#uv_http_timeout)에서는 상대가 10초 안에 응답해야 합니다. 업로드에는 [업로드 타임아웃](https://docs.astral.sh/uv/reference/environment/#uv_upload_http_timeout)이 사용됩니다. 상대가 ping에 확인 응답을 하더라도 요청은 데이터를 기다리다가 여전히 타임아웃될 수 있습니다.

### `index-by-name` {#index-by-name}

`--index`와 `--default-index` 옵션이 URL뿐만 아니라 구성된 패키지 인덱스의 이름도 받습니다. 예를 들어 `--index internal`은 이름이 `internal`인 구성된 인덱스를 선택하므로, 명령줄에서 URL을 반복할 필요가 없습니다.

### `index-exclude-newer` {#index-exclude-newer}

구성된 각 패키지 인덱스가 자체 [`exclude-newer`](indexes.md#configuring-exclude-newer-for-an-index) 기준 시점을 설정하여, 그 인덱스가 제공하는 패키지에 대한 전역 기준 시점을 재정의할 수 있습니다. 인덱스의 기준 시점을 비활성화하려면 값을 `false`로 설정하세요. 패키지별 `exclude-newer-package` 값은 여전히 우선합니다.

### `index-hash-algorithm` {#index-hash-algorithm}

구성된 각 패키지 인덱스가 `hash-algorithm` 설정으로 [해시 알고리즘을 요구](indexes.md#requiring-a-hash-algorithm)할 수 있습니다. uv는 그 알고리즘의 해시를 lockfile에 기록하며, 배포판이 이를 알리지 않으면 사용 가능한 다른 알고리즘을 선택하지 않고 실패합니다.

### `init-project-flag` {#init-project-flag}

`uv init` 명령이 사용 중단된 `--project` 옵션을 거부합니다. 프로젝트를 만들 위치를 선택하려면 `uv init my-project`처럼 대상 디렉터리를 위치 인자로 전달하세요.

### `json-output` {#json-output}

`uv tree`처럼 `--output-format json`을 지원하는 명령은 다른 도구에서 사용할 수 있는 기계가 읽을 수 있는 출력을 만들 수 있습니다. JSON 스키마는 실험적이며 경고 없이 변경될 수 있습니다. 이 기능을 활성화하면 미리 보기 경고가 표시되지 않습니다.

### `local-date-exclude-newer` {#local-date-exclude-newer}

구성 파일에서 `exclude-newer`와 `exclude-newer-package`가 UTC 오프셋이 없는 날짜와 날짜/시각을 거부합니다. 명령줄과 `UV_EXCLUDE_NEWER`는 여전히 로컬 날짜를 받아들이고 시스템 시간대를 사용합니다.

### `lock-without-metadata` {#lock-without-metadata}

uv가 원격 URL과 Git 의존성을 제외하고 `uv.lock`에서 `package.metadata` 테이블을 생략합니다. 네트워크 접근 없이 그 소스들이 요청되었는지 또는 오래되었는지 확인할 수 있도록 해당 의존성의 메타데이터는 유지됩니다.

### `lockfile-format-check` {#lockfile-format-check}

`--locked`나 `--check`를 사용하는 명령이 lockfile을 파싱할 수 있더라도 표준이 아닌 lockfile 서식을 거부합니다. 이렇게 하면 해결이 최신 상태인지 확인하는 것 외에 서식도 lockfile 확인의 일부가 됩니다.

### `lockfile-normalization` {#lockfile-normalization}

uv가 lockfile을 쓸 때 동등한 의존성 선언을 결합합니다. 이렇게 하면 기록된 요구 사항, 제약 조건, 재정의, 제외, 의존성 그룹에서 중복된 선언이 줄어듭니다.

### `malware-check` {#malware-check}

`uv sync` 명령과 다른 설치 명령이 패키지를 설치하기 전에 [OSV](https://osv.dev)를 사용하여 악성코드가 있는지 확인할 수 있습니다. 이는 알려진 악성 패키지를 확인하는 반면, [`uv audit`](#audit-command)은 의존성에 알려진 취약점이 있는지 확인합니다.

### `metadata-json` {#metadata-json}

uv 빌드 백엔드가 빌드된 wheel에 표준 `METADATA`와 `WHEEL` 파일과 함께 `METADATA.json`과 `WHEEL.json` 파일을 포함합니다. 이 추가 파일은 패키지와 wheel 메타데이터를 JSON 형식으로 제공합니다.

### `minimum-libc-version` {#minimum-libc-version}

[`minimum-libc-version`](resolution.md#minimum-libc-version) 설정은 범용 해결에서 지원해야 하는 가장 오래된 glibc 또는 musl 버전을 지정합니다. `required-environments`와 함께 사용하면 더 새로운 libc 버전용 wheel을 제외하지 않으면서, 선택된 Linux 환경에 호환되는 wheel을 요구할 수 있습니다.

### `missing-exclude-newer-package-lock` {#missing-exclude-newer-package-lock}

uv가 해결된 의존성에 해당 패키지가 없으면 lockfile에서 `exclude-newer-package` 항목을 생략합니다. 이렇게 하면 관련 없는 패키지의 기준 시점이 `uv.lock`에 남지 않습니다.

### `native-auth` {#native-auth}

`uv auth` 명령이 [시스템 네이티브 위치](authentication/http.md#the-uv-credentials-store)에 자격 증명을 저장합니다. macOS에서는 Keychain Services, Windows에서는 Credential Manager, Linux에서는 Secret Service API를 사용합니다. uv는 다른 애플리케이션이 저장한 자격 증명이 아니라 자신이 직접 저장한 자격 증명만 가져옵니다.

### `package-conflicts` {#package-conflicts}

워크스페이스 멤버가 extra나 의존성 그룹 간의 충돌 외에 패키지 수준에서도 [충돌하는 의존성](resolution.md#conflicting-dependencies)을 선언할 수 있습니다. 이렇게 하면 요구 사항이 호환되지 않는 멤버들도 함께 설치하지 않는 한 lockfile을 공유할 수 있습니다.

### `packaged-init` {#packaged-init}

`uv init` 명령이 기본적으로 `src/` 레이아웃, 빌드 시스템, 스크립트 진입점이 있는 패키징된 애플리케이션을 만듭니다. 이렇게 하면 `--package`를 사용하지 않아도 새 애플리케이션이 설치 가능한 패키지 구조를 갖습니다.

### `project-directory-must-exist` {#project-directory-must-exist}

`--project` 옵션이 유효하지 않은 경로에 대해 경고하고 현재 디렉터리에서 계속하는 대신 그 경로를 거부합니다. `uv init`을 제외하고, 경로는 이미 디렉터리로 존재하거나 `pyproject.toml` 파일을 가리켜야 합니다. 이 기능은 구성을 불러오기 전에 적용되므로 명령줄이나 환경 변수로 활성화해야 합니다.

### `proxy-index` {#proxy-index}

[프록시 인덱스](indexes.md#proxy-indexes)를 사용할 수 있게 합니다.

### `publish-require-normalized` {#publish-require-normalized}

`uv publish` 명령이 정규화된 배포판 파일 이름을 요구합니다. 이름이 정규화되지 않은 파일은 업로드할 배포판을 선택할 때 건너뜁니다.

### `pylock` {#pylock}

`uv pip install`과 `uv pip sync` 명령이 표준 Python lockfile 형식인 `pylock.toml` 파일에서 의존성을 설치할 수 있습니다. 예를 들어 `uv pip install -r pylock.toml`이나 `uv pip sync pylock.toml`을 사용하세요. 이 기능을 활성화하면 미리 보기 경고가 표시되지 않습니다.

### `pypi-attestations` {#pypi-attestations}

`uv publish`에 게시 증명 지원을 추가합니다. 증명을 생성하려면 신뢰할 수 있는 게시(trusted publishing)가 필요합니다.

### `python-install-default` {#python-install-default}

`uv python install --default` 옵션은 버전이 붙은 실행 파일과 함께 `python`과 `python3` 실행 파일을 설치하여, 마이너 버전을 지정하지 않고도 uv가 관리하는 Python을 사용할 수 있게 합니다. 버전을 요청하지 않았고 `.python-version` 파일도 없으면, 이 기능을 활성화할 경우 `uv python install`이 기본적으로 이 실행 파일들을 만듭니다. 설치 위치와 기존 실행 파일의 처리에 대한 자세한 내용은 [Python 실행 파일 설치하기](python-versions.md#installing-python-executables)를 참조하세요.

### `reject-dynamic-version-exact` {#reject-dynamic-version-exact}

uv가 동적 버전이 lockfile에서 생략된 로컬 패키지의 정확한 버전으로 범위가 한정된 재정의와 제외를 거부합니다. 범위가 현재 빌드와 일치하지 않더라도 빌드마다 버전이 바뀔 수 있습니다. 범위에서 `version`을 생략하거나 정적 패키지 버전을 선언하세요.

### `relocatable-envs-default` {#relocatable-envs-default}

uv가 진입점과 활성화 스크립트에 상대 경로를 사용하여 기본적으로 재배치 가능한 가상 환경을 만듭니다. 이렇게 하면 이러한 스크립트를 무효화하지 않고 환경을 옮길 수 있지만, 임의의 바이너리와 비표준 스크립트는 재배치 가능하다고 보장되지 않습니다. 사용하지 않으려면 `uv venv --no-relocatable`을 사용하세요.

### `resolution-inputs` {#resolution-inputs}

uv가 lockfile에서 불필요한 런타임 제약 조건과 사용되지 않은 재정의, 제외, 의존성 메타데이터, 패키지별 업로드 기준 시점을 생략합니다. 되돌아가기(backtracking)를 포함하여 해결 중에 어떤 설정이 참조되었는지 기록하므로, 최종 의존성 그래프에 해당 패키지가 없더라도 해결에 영향을 준 설정은 유지될 수 있습니다.

### `s3-endpoint` {#s3-endpoint}

uv는 AWS Signature Version 4를 사용하여 S3 호환 스토리지 엔드포인트에 대한 요청을 인증할 수 있습니다. 엔드포인트를 식별하려면 [`UV_S3_ENDPOINT_URL`](https://docs.astral.sh/uv/reference/environment/#uv_s3_endpoint_url)을 설정하세요. 자격 증명은 구성된 AWS 자격 증명 소스에서 가져옵니다.

### `sbom-export` {#sbom-export}

`uv export --format cyclonedx1.5` 명령은 소프트웨어 자재 명세서를 CycloneDX 1.5 JSON 형식으로 내보냅니다. 이는 소프트웨어 인벤토리 도구와 보안 도구에서 사용할 수 있는 형식으로 고정된 의존성을 기술합니다.

### `special-conda-env-names` {#special-conda-env-names}

이름이 `base`나 `root`인 Conda 환경이 이름이 있는 다른 환경과 마찬가지로 경로를 사용하여 분류됩니다. 이름만으로는 uv가 사용자가 만든 환경을 기본 Conda 설치본으로 취급하지 않습니다.

### `system-certs-default` {#system-certs-default}

Linux에서 기본적으로 [시스템 인증서](authentication/certificates.md)를 활성화합니다.

### `target-workspace-discovery` {#target-workspace-discovery}

로컬 `uv run` 대상의 경우 uv가 현재 작업 디렉터리가 아니라 대상이 있는 디렉터리에서 프로젝트와 워크스페이스 탐색을 시작합니다. 이 기능은 구성을 불러오기 전에 적용되므로 명령줄이나 환경 변수로 활성화해야 합니다.

### `toml-backwards-compatibility` {#toml-backwards-compatibility}

소스 배포판을 빌드할 때 uv 빌드 백엔드가 이전 빌드 도구와의 호환성을 위해 `pyproject.toml`을 TOML 1.0으로 다시 씁니다. 원본 파일은 소스 배포판에 `pyproject.toml.orig`로 포함됩니다.

### `tool-install-locks` {#tool-install-locks}

uv가 설치된 각 도구와 함께 `uv.lock` 파일을 저장하고 이후의 설치와 업그레이드에 재사용합니다. lockfile에는 도구의 해결된 의존성이 기록되며, `uv tool audit`이 사용하는 의존성 정보도 제공합니다.

### `venv-safe-clear` {#venv-safe-clear}

`uv venv --clear` 옵션이 `pyvenv.cfg` 파일이 없는 디렉터리를 지우는 것을 거부합니다. 이렇게 하면 대상이 가상 환경이 아닐 때 관련 없는 파일이 제거되는 것을 피할 수 있습니다. 그러한 디렉터리를 지우는 것을 명시적으로 허용하려면 `--force`를 사용하세요.

### `wheel-variants` {#wheel-variants}

[wheel 변형](https://peps.python.org/pep-0825/)에 대한 실험적 지원을 활성화합니다.

### `workspace-dir` {#workspace-dir}

`uv workspace dir` 명령은 워크스페이스 루트의 경로를 출력합니다. 특정 워크스페이스 멤버의 경로를 출력하려면 `--package my-package`처럼 `--package`를 사용하세요.

### `workspace-list` {#workspace-list}

`uv workspace list` 명령은 워크스페이스 멤버의 이름을 한 줄에 하나씩 나열합니다. 워크스페이스 디렉터리를 다른 도구에 전달하는 경우처럼 대신 경로를 표시하려면 `--paths`를 사용하세요.

### `workspace-list-scripts` {#workspace-list-scripts}

`uv workspace list --scripts` 명령은 워크스페이스 루트 아래에서 인라인 메타데이터가 있는 독립 실행형 Python 스크립트를 나열합니다. 스크립트 경로를 워크스페이스 루트를 기준으로 출력하므로, 도구가 워크스페이스 멤버와 별도로 스크립트를 탐색할 수 있습니다.

### `workspace-metadata` {#workspace-metadata}

`uv workspace metadata` 명령은 다른 도구에서 사용할 수 있도록 워크스페이스와 해결된 의존성에 대한 구조화된 정보를 제공합니다. 출력은 실험적이며 변경될 수 있습니다. 임포트 가능한 모듈에서 이를 제공하는 패키지로의 매핑을 포함하려면 `--sync`를 사용하세요.

## 미리 보기 기능 비활성화하기

`--no-preview` 옵션을 사용하여 미리 보기 기능을 비활성화할 수 있습니다.
