<!-- 원문: https://docs.astral.sh/uv/reference/environment/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 환경 변수

uv는 다음 환경 변수를 정의하고 따릅니다.

### `UV_ASTRAL_MIRROR_URL`
<small class="added-in">`0.11.14`에 추가됨</small>

Astral이 미러링하는 모든 메타데이터와 아티팩트 다운로드의 기본 URL인 `https://releases.astral.sh`를 대체합니다.

설정하면 uv는 구성된 미러 URL만 사용하며 GitHub나 raw GitHub로 대체하지 않습니다. URL의 경로 구성 요소는 유지됩니다. 일반 경로 접미사(예: `/github/versions/main/v1/uv.ndjson`)를 덧붙이기 전에 끝에 있는 슬래시만 제거합니다.

`releases.astral.sh`를 미러링하는 프록시 저장소(예: Artifactory, Nexus)에 유용합니다.

더 구체적인 소스가 우선합니다. CPython 다운로드에서는 [`UV_PYTHON_INSTALL_MIRROR`](#uv_python_install_mirror)와 `python-install-mirror`가 이 변수를 재정의하고, `uv self update`에서는 [`UV_INSTALLER_GITHUB_BASE_URL`](#uv_installer_github_base_url)과 [`UV_INSTALLER_GHE_BASE_URL`](#uv_installer_ghe_base_url)이 이 변수를 재정의합니다.

### `UV_AZURE_ENDPOINT_URL`
<small class="added-in">`0.11.14`에 추가됨</small>

Azure Blob Storage 엔드포인트로 취급할 URL입니다. 이 엔드포인트에 대한 요청은 Azure CLI 자격 증명과 워크로드 ID를 포함한 기본 자격 증명 체인의 Azure 자격 증명으로 서명됩니다.

### `UV_BREAK_SYSTEM_PACKAGES`
<small class="added-in">`0.1.32`에 추가됨</small>

`--break-system-packages` 명령줄 인수와 동일합니다. `true`로 설정하면 uv는 시스템에 설치된 패키지와 충돌하는 패키지의 설치를 허용합니다.

경고: `UV_BREAK_SYSTEM_PACKAGES=true`는 지속적 통합(CI) 또는 컨테이너화된 환경에서 사용하기 위한 것이며, 시스템 Python을 수정하면 예기치 않은 동작이 발생할 수 있으므로 주의해서 사용해야 합니다.

### `UV_BUILD_CONSTRAINT`
<small class="added-in">`0.2.34`에 추가됨</small>

`--build-constraints` 명령줄 인수와 동일합니다. 설정하면 uv는 이 파일을 모든 소스 배포판 빌드의 제약 조건으로 사용합니다. 공백으로 구분된 파일 목록을 사용합니다.

### `UV_CACHE_DIR`
<small class="added-in">`0.0.5`에 추가됨</small>

`--cache-dir` 명령줄 인수와 동일합니다. 설정하면 uv는 기본 캐시 디렉터리 대신 이 디렉터리를 캐시에 사용합니다.

### `UV_COMPILE_BYTECODE`
<small class="added-in">`0.3.3`에 추가됨</small>

`--compile-bytecode` 명령줄 인수와 동일합니다. 설정하면 uv는 설치 후 Python 소스 파일을 바이트코드로 컴파일합니다.

### `UV_COMPILE_BYTECODE_TIMEOUT`
<small class="added-in">`0.7.22`에 추가됨</small>

바이트코드 컴파일의 타임아웃(초)입니다.

### `UV_CONCURRENT_BUILDS`
<small class="added-in">`0.1.43`에 추가됨</small>

uv가 한 번에 동시에 빌드할 소스 배포판의 최대 개수를 설정합니다.

### `UV_CONCURRENT_CACHE_READS`
<small class="added-in">`0.11.29`에 추가됨</small>

캐시된 HTTP 응답을 읽는 데 사용하는 스레드 수를 제어합니다.

### `UV_CONCURRENT_DOWNLOADS`
<small class="added-in">`0.1.43`에 추가됨</small>

uv가 한 번에 동시에 수행할 진행 중인 다운로드의 최대 개수를 설정합니다.

### `UV_CONCURRENT_INSTALLS`
<small class="added-in">`0.1.45`에 추가됨</small>

패키지를 설치하고 압축을 풀 때 사용하는 스레드 수를 제어합니다.

### `UV_CONFIG_FILE`
<small class="added-in">`0.1.34`에 추가됨</small>

`--config-file` 명령줄 인수와 동일합니다. 구성 파일로 사용할 로컬 `uv.toml` 파일의 경로를 받습니다.

### `UV_CONSTRAINT`
<small class="added-in">`0.1.36`에 추가됨</small>

`--constraints` 명령줄 인수와 동일합니다. 설정하면 uv는 이 파일을 제약 조건 파일로 사용합니다. 공백으로 구분된 파일 목록을 사용합니다.

### `UV_CREDENTIALS_DIR`
<small class="added-in">`0.8.15`에 추가됨</small>

일반 텍스트 백엔드를 사용할 때 자격 증명을 저장할 디렉터리입니다.

### `UV_CUSTOM_COMPILE_COMMAND`
<small class="added-in">`0.1.23`에 추가됨</small>

`--custom-compile-command` 명령줄 인수와 동일합니다.

`uv pip compile`이 생성하는 `requirements.txt` 파일의 출력 헤더에서 uv를 재정의하는 데 사용합니다. 래퍼 스크립트 안에서 `uv pip compile`을 호출하는 사용 사례에서 출력 파일에 래퍼 스크립트의 이름을 포함하기 위한 것입니다.

### `UV_DEFAULT_INDEX`
<small class="added-in">`0.4.23`에 추가됨</small>

`--default-index` 명령줄 인수와 동일합니다. 설정하면 uv는 패키지를 검색할 때 이 인덱스를 기본 인덱스로 사용합니다.

### `UV_DEFAULT_INDEX_IS_PROXY`
<small class="added-in">`0.13.13`에 추가됨</small>

기본 인덱스가 구성된 프록시의 URL일 뿐이라면 같은 우선순위로 그 업스트림을 사용합니다. 이렇게 하면 이전 클라이언트는 프록시 URL을 기본 인덱스로 계속 사용하고, uv는 잠금 파일에 업스트림 URL을 기록할 수 있습니다.

### `UV_DEV`
<small class="added-in">`0.8.7`에 추가됨</small>

`--dev` 명령줄 인수와 동일합니다. 설정하면 uv는 개발 의존성을 포함합니다.

### `UV_DOWNLOAD_URL`
<small class="added-in">`0.8.4`에 추가됨</small>

독립 실행형 설치 프로그램을 사용하여 uv를 다운로드할 URL입니다. 기본적으로 uv의 GitHub Releases에서 설치합니다. 하위 호환성을 위해 `INSTALLER_DOWNLOAD_URL`도 별칭으로 지원합니다.

### `UV_ENV_FILE`
<small class="added-in">`0.4.30`에 추가됨</small>

`uv run` 명령을 실행할 때 환경 변수를 로드할 `.env` 파일입니다.

### `UV_EXCLUDE`
<small class="added-in">`0.9.8`에 추가됨</small>

`--excludes` 명령줄 인수와 동일합니다. 설정하면 uv는 이를 제외 파일로 사용합니다. 공백으로 구분된 파일 목록을 사용합니다.

### `UV_EXCLUDE_NEWER`
<small class="added-in">`0.2.12`에 추가됨</small>

`--exclude-newer` 명령줄 인수와 동일합니다. 설정하면 uv는 지정한 날짜 이후에 게시된 배포판을 제외합니다. `exclude-newer`를 비활성화하려면 `false`로 설정하세요.

### `UV_EXTRA_INDEX_URL`
<small class="added-in">`0.1.3`에 추가됨</small>

`--extra-index-url` 명령줄 인수와 동일합니다. 설정하면 uv는 패키지를 검색할 때 공백으로 구분된 이 URL 목록을 추가 인덱스로 사용합니다. (사용 중단: 대신 `UV_INDEX`를 사용하세요.)

### `UV_FIND_LINKS`
<small class="added-in">`0.4.19`에 추가됨</small>

`--find-links` 명령줄 인수와 동일합니다. 설정하면 uv는 쉼표로 구분된 이 추가 위치 목록에서 패키지를 검색합니다.

### `UV_FORK_STRATEGY`
<small class="added-in">`0.5.9`에 추가됨</small>

`--fork-strategy` 인수와 동일합니다. 범용 해석 중의 버전 선택을 제어합니다.

### `UV_FROZEN`
<small class="added-in">`0.4.25`에 추가됨</small>

`--frozen` 명령줄 인수와 동일합니다. 설정하면 uv는 `uv.lock` 파일을 업데이트하지 않고 실행됩니다.

### `UV_GCS_ENDPOINT_URL`
<small class="added-in">`0.9.26`에 추가됨</small>

GCS 호환 스토리지 엔드포인트로 취급할 URL입니다. 이 엔드포인트에 대한 요청은 `GOOGLE_APPLICATION_CREDENTIALS` 환경 변수 또는 Application Default Credentials를 기반으로 한 Google Cloud 인증을 사용하여 서명됩니다.

### `UV_GITHUB_TOKEN`
<small class="added-in">`0.4.10`에 추가됨</small>

자체 업데이트의 `--token` 인수와 동일합니다. 인증에 사용할 GitHub 토큰입니다.

### `UV_GIT_LFS`
<small class="added-in">`0.5.19`에 추가됨</small>

Git 저장소에서 패키지를 설치할 때 Git LFS에 저장된 파일을 가져오도록 활성화합니다.

### `UV_GRAALPY_INSTALL_MIRROR`
<small class="added-in">`0.12.24`에 추가됨</small>

관리형 GraalPy 설치본은 [GitHub](https://github.com/oracle/graalpython/releases)에서 다운로드합니다.

이 변수를 미러 URL로 설정하면 GraalPy 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://github.com/oracle/graalpython/releases/download`를 대체합니다. 예: `https://github.com/oracle/graalpython/releases/download/graal-24.2.2/graalpy-24.2.2-macos-aarch64.tar.gz`. `file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

### `UV_HIDE_BUILD_OUTPUT`
<small class="added-in">`0.9.15`에 추가됨</small>

빌드가 실패한 경우에도 소스 배포판을 빌드할 때 빌드 백엔드의 출력을 표시하지 않습니다.

### `UV_HTTP_CONNECT_TIMEOUT`
<small class="added-in">`0.10.0`에 추가됨</small>

서버에 연결할 때의 타임아웃(초)입니다. (기본값: 10초)

`UV_HTTP_TIMEOUT`이 이 값보다 작으면 `UV_HTTP_TIMEOUT`을 대신 사용합니다.

### `UV_HTTP_RETRIES`
<small class="added-in">`0.7.21`에 추가됨</small>

HTTP 요청의 재시도 횟수입니다. (기본값: 3)

### `UV_HTTP_TIMEOUT`
<small class="added-in">`0.1.7`에 추가됨</small>

HTTP 읽기의 타임아웃(초)입니다. (기본값: 30초)

### `UV_INDEX`
<small class="added-in">`0.4.23`에 추가됨</small>

`--index` 명령줄 인수와 동일합니다. 설정하면 uv는 패키지를 검색할 때 공백으로 구분된 이 추가 인덱스 목록을 사용합니다.

### `UV_INDEX_STRATEGY`
<small class="added-in">`0.1.29`에 추가됨</small>

`--index-strategy` 명령줄 인수와 동일합니다.

예를 들어 `unsafe-best-match`로 설정하면 uv는 검색을 해당 패키지를 포함하는 첫 번째 인덱스 URL로 제한하지 않고, 모든 인덱스 URL에서 사용할 수 있는 해당 패키지의 버전을 고려합니다.

### `UV_INDEX_URL`
<small class="added-in">`0.0.5`에 추가됨</small>

`--index-url` 명령줄 인수와 동일합니다. 설정하면 uv는 패키지를 검색할 때 이 URL을 기본 인덱스로 사용합니다. (사용 중단: 대신 `UV_DEFAULT_INDEX`를 사용하세요.)

### `UV_INDEX_{name}_ARTIFACT_BASE_URL`
<small class="added-in">`0.13.13`에 추가됨</small>

이름이 지정된 인덱스의 `artifact-base-url`을 설정하거나 재정의합니다. 이름이 `my-index`인 인덱스의 경우 `UV_INDEX_MY_INDEX_ARTIFACT_BASE_URL`을 설정하세요.

### `UV_INDEX_{name}_PASSWORD`
<small class="added-in">`0.4.23`에 추가됨</small>

이름이 지정된 인덱스의 HTTP Basic 인증 비밀번호를 제공합니다.

`name` 매개변수는 인덱스의 이름입니다. 예를 들어 이름이 `foo`인 인덱스의 경우 환경 변수 키는 `UV_INDEX_FOO_PASSWORD`입니다.

### `UV_INDEX_{name}_USERNAME`
<small class="added-in">`0.4.23`에 추가됨</small>

이름이 지정된 인덱스의 HTTP Basic 인증 사용자 이름을 제공합니다.

`name` 매개변수는 인덱스의 이름입니다. 예를 들어 이름이 `foo`인 인덱스의 경우 환경 변수 키는 `UV_INDEX_FOO_USERNAME`입니다.

### `UV_INIT_BARE`
<small class="added-in">`0.10.7`에 추가됨</small>

`uv init`의 `--bare` 인수와 동일합니다. 설정하면 uv는 `pyproject.toml`만 만듭니다.

### `UV_INIT_BUILD_BACKEND`
<small class="added-in">`0.8.2`에 추가됨</small>

`uv init`의 `--build-backend` 인수와 동일합니다. 새 프로젝트를 만들 때 사용할 기본 백엔드를 결정합니다.

### `UV_INSECURE_HOST`
<small class="added-in">`0.3.5`에 추가됨</small>

`--allow-insecure-host` 인수와 동일합니다.

### `UV_INSECURE_NO_ZIP_VALIDATION`
<small class="added-in">`0.8.6`에 추가됨</small>

스트리밍되는 wheel과 ZIP 기반 소스 배포판에 대한 ZIP 유효성 검사를 비활성화합니다.

경고: ZIP 유효성 검사를 비활성화하면 무결성 검사를 우회하고 uv가 잠재적으로 악의적인 ZIP 파일을 설치할 수 있게 되어 시스템이 보안 위험에 노출될 수 있습니다. 유효성 검사 실패로 uv가 ZIP 파일을 거부한다면 파일의 형식이 잘못되었을 가능성이 높으므로, 패키지 메인테이너에게 이슈를 제기하는 것을 고려하세요.

### `UV_INSTALLER_GHE_BASE_URL`
<small class="added-in">`0.5.0`에 추가됨</small>

독립 실행형 설치 프로그램과 `self update` 기능을 사용할 때 기본 GitHub Enterprise URL 대신 uv를 다운로드할 URL입니다.

`uv self update`에서는 더 구체적인 이 설치 프로그램 소스가 [`UV_ASTRAL_MIRROR_URL`](#uv_astral_mirror_url)보다 우선합니다.

### `UV_INSTALLER_GITHUB_BASE_URL`
<small class="added-in">`0.5.0`에 추가됨</small>

독립 실행형 설치 프로그램과 `self update` 기능을 사용할 때 기본 GitHub URL 대신 uv를 다운로드할 URL입니다.

`uv self update`에서는 더 구체적인 이 설치 프로그램 소스가 [`UV_ASTRAL_MIRROR_URL`](#uv_astral_mirror_url)보다 우선합니다.

### `UV_INSTALL_DIR`
<small class="added-in">`0.5.0`에 추가됨</small>

독립 실행형 설치 프로그램과 `self update` 기능을 사용하여 uv를 설치할 디렉터리입니다. 기본값은 `~/.local/bin`입니다.

### `UV_ISOLATED`
<small class="added-in">`0.8.14`에 추가됨</small>

`uv run`, `uv check`, `uv tool run`처럼 `--isolated`를 지원하는 명령에 격리된 가상 환경을 사용합니다.

### `UV_KEYRING_PROVIDER`
<small class="added-in">`0.1.19`에 추가됨</small>

`--keyring-provider` 명령줄 인수와 동일합니다. 설정하면 uv는 이 값을 keyring 공급자로 사용합니다.

### `UV_LIBC`
<small class="added-in">`0.7.22`에 추가됨</small>

Python 버전 요청에서 현재 플랫폼을 채울 때 Linux 시스템에서 환경에 따라 결정되는 libc를 재정의합니다. 옵션은 `gnu`, `gnueabi`, `gnueabihf`, `musl`, `musleabi`, `musleabihf`, `none`입니다.

### `UV_LINK_MODE`
<small class="added-in">`0.1.40`에 추가됨</small>

`--link-mode` 명령줄 인수와 동일합니다. 설정하면 uv는 이를 링크 모드로 사용합니다.

### `UV_LOCKED`
<small class="added-in">`0.4.25`에 추가됨</small>

`--locked` 명령줄 인수와 동일합니다. 설정하면 uv는 `uv.lock`이 변경되지 않은 상태로 유지되는지 확인합니다.

### `UV_LOCK_TIMEOUT`
<small class="added-in">`0.9.4`에 추가됨</small>

uv가 파일 잠금을 사용할 수 있게 될 때까지 기다리는 시간(초)입니다.

기본값은 300초(5분)입니다.

### `UV_LOG_CONTEXT`
<small class="added-in">`0.6.4`에 추가됨</small>

로그 메시지에 컨텍스트와 구조를 추가합니다.

`RUST_LOG`나 `-v` 등으로 로깅을 활성화하지 않았다면 효과가 없습니다.

### `UV_MALWARE_CHECK`
<small class="added-in">`0.11.16`에 추가됨</small>

`1`로 설정하면 `uv sync` 후에 실행되는 자동 악성 코드 검사를 활성화합니다.

활성화하면 uv는 잠금 파일을 동기화할 때마다 알려진 악성 코드 권고가 있는지 OSV 데이터베이스를 대상으로 가벼운 검사를 수행합니다. 사용하지 않으려면 이 변수를 `0`으로 설정하세요.

### `UV_MALWARE_CHECK_URL`
<small class="added-in">`0.11.16`에 추가됨</small>

자동 악성 코드 검사의 취약점 서비스 URL을 재정의합니다.

기본값은 OSV API 엔드포인트(`https://api.osv.dev/`)입니다.

### `UV_MANAGED_PYTHON`
<small class="added-in">`0.6.8`에 추가됨</small>

uv가 관리하는 Python 버전의 사용을 요구합니다.

### `UV_NO_BINARY`
<small class="added-in">`0.5.30`에 추가됨</small>

`--no-binary` 명령줄 인수와 동일합니다. 설정하면 uv는 모든 패키지를 소스에서 설치합니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.

### `UV_NO_BINARY_PACKAGE`
<small class="added-in">`0.5.30`에 추가됨</small>

`--no-binary-package` 명령줄 인수와 동일합니다. 설정하면 uv는 공백으로 구분된 주어진 패키지 목록에 대해 미리 빌드된 wheel을 사용하지 않습니다.

### `UV_NO_BUILD`
<small class="added-in">`0.1.40`에 추가됨</small>

`--no-build` 명령줄 인수와 동일합니다. 설정하면 uv는 소스 배포판을 빌드하지 않습니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.

### `UV_NO_BUILD_ISOLATION`
<small class="added-in">`0.1.40`에 추가됨</small>

`--no-build-isolation` 명령줄 인수와 동일합니다. 설정하면 uv는 소스 배포판을 빌드할 때 격리를 건너뜁니다.

### `UV_NO_BUILD_PACKAGE`
<small class="added-in">`0.6.5`에 추가됨</small>

`--no-build-package` 명령줄 인수와 동일합니다. 설정하면 uv는 공백으로 구분된 주어진 패키지 목록의 소스 배포판을 빌드하지 않습니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.

### `UV_NO_CACHE`
<small class="added-in">`0.1.2`에 추가됨</small>

`--no-cache` 명령줄 인수와 동일합니다. 설정하면 uv는 어떤 작업에도 캐시를 사용하지 않습니다.

### `UV_NO_CONFIG`
<small class="added-in">`0.2.30`에 추가됨</small>

`--no-config` 명령줄 인수와 동일합니다. 설정하면 uv는 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 구성 파일을 읽지 않습니다.

### `UV_NO_DEFAULT_GROUPS`
<small class="added-in">`0.9.9`에 추가됨</small>

`--no-default-groups` 명령줄 인수와 동일합니다. 설정하면 uv는 `tool.uv.default-groups`에 정의된 기본 의존성 그룹을 선택하지 않습니다.

### `UV_NO_DEV`
<small class="added-in">`0.8.7`에 추가됨</small>

`--no-dev` 명령줄 인수와 동일합니다. 설정하면 uv는 개발 의존성을 제외합니다.

### `UV_NO_EDITABLE`
<small class="added-in">`0.6.15`에 추가됨</small>

`--no-editable` 명령줄 인수와 동일합니다. 설정하면 uv는 프로젝트와 워크스페이스 멤버를 포함한 모든 편집 가능한 의존성을 편집 불가능한 형태로 설치하거나 내보냅니다.

### `UV_NO_ENV_FILE`
<small class="added-in">`0.4.30`에 추가됨</small>

`uv run` 명령을 실행할 때 `.env` 파일을 무시합니다.

### `UV_NO_GITHUB_FAST_PATH`
<small class="added-in">`0.7.13`에 추가됨</small>

uv가 일부 상황에서 `git fetch`를 건너뛸 수 있게 하는 GitHub 전용 요청을 비활성화합니다.

### `UV_NO_GROUP`
<small class="added-in">`0.9.8`에 추가됨</small>

`--no-group` 명령줄 인수와 동일합니다. 설정하면 uv는 공백으로 구분된 주어진 패키지 목록에 대해 지정한 의존성 그룹을 비활성화합니다.

### `UV_NO_HF_TOKEN`
<small class="added-in">`0.8.1`에 추가됨</small>

`HF_TOKEN`이 설정되어 있더라도 Hugging Face 인증을 비활성화합니다.

### `UV_NO_INSTALLER_METADATA`
<small class="added-in">`0.5.7`에 추가됨</small>

site-packages의 `.dist-info` 디렉터리에 `uv` 설치 프로그램 메타데이터 파일(예: `INSTALLER`, `REQUESTED`, `direct_url.json`)을 쓰는 것을 건너뜁니다.

### `UV_NO_INSTALL_LOCAL`
<small class="added-in">`0.11.20`에 추가됨</small>

`--no-install-local` 명령줄 인수와 동일합니다. 설정하면 uv는 현재 프로젝트, 워크스페이스 멤버 및 기타 로컬(경로 또는 편집 가능) 패키지를 건너뛰고 원격 의존성만 설치합니다.

### `UV_NO_INSTALL_PROJECT`
<small class="added-in">`0.11.20`에 추가됨</small>

`--no-install-project` 명령줄 인수와 동일합니다. 설정하면 uv는 프로젝트의 의존성은 설치하지만 프로젝트 자체는 설치하지 않습니다.

### `UV_NO_INSTALL_WORKSPACE`
<small class="added-in">`0.11.20`에 추가됨</small>

`--no-install-workspace` 명령줄 인수와 동일합니다. 설정하면 uv는 워크스페이스 의존성은 설치하지만 워크스페이스 멤버(현재 프로젝트 포함)는 설치하지 않습니다.

### `UV_NO_MANAGED_PYTHON`
<small class="added-in">`0.6.8`에 추가됨</small>

uv가 관리하는 Python 버전의 사용을 비활성화합니다.

### `UV_NO_MODIFY_PATH`
<small class="added-in">`0.8.4`에 추가됨</small>

독립 실행형 설치 프로그램과 `self update` 기능을 사용하여 uv를 설치할 때 `PATH` 환경 변수를 수정하지 않습니다. 하위 호환성을 위해 `INSTALLER_NO_MODIFY_PATH`도 별칭으로 지원합니다.

### `UV_NO_PROGRESS`
<small class="added-in">`0.2.28`에 추가됨</small>

`--no-progress` 명령줄 인수와 동일합니다. 스피너와 진행률 표시줄 같은 모든 진행 상황 출력을 비활성화합니다.

### `UV_NO_PROJECT`
<small class="added-in">`0.11.8`에 추가됨</small>

`--no-project` 명령줄 인수와 동일합니다.

### `UV_NO_SOURCES`
<small class="added-in">`0.9.8`에 추가됨</small>

`--no-sources` 명령줄 인수와 동일합니다. 설정하면 uv는 의존성을 해석할 때 `[tool.uv.sources]` 어노테이션을 무시합니다.

### `UV_NO_SOURCES_PACKAGE`
<small class="added-in">`0.9.26`에 추가됨</small>

`--no-sources-package` 명령줄 인수와 동일합니다. 설정하면 uv는 공백으로 구분된 주어진 패키지 목록에 대해 `tool.uv.sources` 테이블을 무시합니다.

### `UV_NO_SYNC`
<small class="added-in">`0.4.18`에 추가됨</small>

`--no-sync` 명령줄 인수와 동일합니다. 설정하면 uv는 환경 업데이트를 건너뜁니다.

### `UV_NO_SYSTEM_CONFIG`
<small class="added-in">`0.11.16`에 추가됨</small>

설정하면 uv는 시스템 수준 구성 파일을 읽지 않습니다.

### `UV_NO_VERIFY_HASHES`
<small class="added-in">`0.5.3`에 추가됨</small>

`--no-verify-hashes` 인수와 동일합니다. `requirements.txt` 파일의 해시 검증을 비활성화합니다.

### `UV_NO_WRAP`
<small class="added-in">`0.0.5`에 추가됨</small>

진단의 줄바꿈을 비활성화하는 데 사용합니다.

### `UV_OFFLINE`
<small class="added-in">`0.5.9`에 추가됨</small>

`--offline` 명령줄 인수와 동일합니다. 설정하면 uv는 네트워크 접근을 비활성화합니다.

### `UV_OVERRIDE`
<small class="added-in">`0.2.22`에 추가됨</small>

`--overrides` 명령줄 인수와 동일합니다. 설정하면 uv는 이 파일을 재정의 파일로 사용합니다. 공백으로 구분된 파일 목록을 사용합니다.

### `UV_PIP_SYSTEM_PYTHON`
<small class="added-in">`0.14.0`에 추가됨</small>

`--system` 명령줄 인수와 동일합니다. `true`로 설정하면 uv는 `uv pip`와 `uv python find`에서 Python 인터프리터를 찾을 때 가상 환경을 건너뜁니다.

경고: `UV_PIP_SYSTEM_PYTHON=true`는 지속적 통합(CI) 또는 컨테이너화된 환경에서 사용하기 위한 것이며, 시스템 Python을 수정하면 예기치 않은 동작이 발생할 수 있으므로 주의해서 사용해야 합니다.

### `UV_PRERELEASE`
<small class="added-in">`0.1.16`에 추가됨</small>

`--prerelease` 명령줄 인수와 동일합니다. 예를 들어 `allow`로 설정하면 uv는 모든 의존성에 대해 사전 릴리스 버전을 허용합니다.

### `UV_PREVIEW`
<small class="added-in">`0.1.37`에 추가됨</small>

`--preview` 인수와 동일합니다. 미리 보기 모드를 활성화합니다.

### `UV_PREVIEW_FEATURES`
<small class="added-in">`0.8.4`에 추가됨</small>

`--preview-features` 인수와 동일합니다. 특정 미리 보기 기능을 활성화합니다.

### `UV_PROJECT`
<small class="added-in">`0.4.4`에 추가됨</small>

`--project` 명령줄 인수와 동일합니다.

### `UV_PROJECT_ENVIRONMENT`
<small class="added-in">`0.4.4`에 추가됨</small>

프로젝트 가상 환경에 사용할 디렉터리의 경로를 지정합니다.

자세한 내용은 [프로젝트 문서](../concepts/projects/config.md#project-environment-path)를 참고하세요.

### `UV_PROXY_INDEX`
<small class="added-in">`0.13.13`에 추가됨</small>

`name=URL` 형식으로 이름을 지정한 [프록시 인덱스](../concepts/indexes.md#proxy-indexes)를 공백으로 구분한 목록입니다. 각 프록시에 대해 `UV_PROXY_INDEX_{name}_PROXY_FOR`와 `UV_PROXY_INDEX_{name}_ARTIFACT_BASE_URL`을 설정하세요.

### `UV_PROXY_INDEX_{name}_ARTIFACT_BASE_URL`
<small class="added-in">`0.13.13`에 추가됨</small>

`UV_PROXY_INDEX`에 선언된 프록시에서 패키지를 다운로드할 때의 URL 접두사입니다. 이름이 `my-mirror`인 프록시의 경우 `UV_PROXY_INDEX_MY_MIRROR_ARTIFACT_BASE_URL`을 설정하세요.

### `UV_PROXY_INDEX_{name}_PROXY_FOR`
<small class="added-in">`0.13.13`에 추가됨</small>

`UV_PROXY_INDEX`에 선언된 프록시의 업스트림 인덱스 이름 또는 Simple API URL입니다. 이름이 `my-mirror`인 프록시의 경우 `UV_PROXY_INDEX_MY_MIRROR_PROXY_FOR`를 설정하세요.

### `UV_PUBLISH_ATTESTATIONS`
<small class="added-in">`0.13.14`에 추가됨</small>

`uv publish`의 `--attestations` 명령줄 인수와 동일합니다. uv가 PEP 740 게시 증명을 생성할 시점을 제어합니다.

### `UV_PUBLISH_CHECK_URL`
<small class="added-in">`0.4.30`에 추가됨</small>

`uv publish`의 `--check-url` 명령줄 인수와 동일합니다. 파일이 인덱스에 이미 있으면 업로드하지 않습니다. 값은 인덱스의 URL입니다.

### `UV_PUBLISH_INDEX`
<small class="added-in">`0.5.8`에 추가됨</small>

`uv publish`의 `--index` 명령줄 인수와 동일합니다. 설정하면 uv는 구성에서 이 이름을 가진 인덱스를 게시에 사용합니다.

### `UV_PUBLISH_NO_ATTESTATIONS`
<small class="added-in">`0.9.12`에 추가됨</small>

`uv publish`의 `--no-attestations` 명령줄 인수와 동일합니다. 설정하면 uv는 증명의 생성과 업로드를 건너뜁니다.

### `UV_PUBLISH_PASSWORD`
<small class="added-in">`0.4.16`에 추가됨</small>

`uv publish`의 `--password` 명령줄 인수와 동일합니다. 설정하면 uv는 게시에 이 비밀번호를 사용합니다.

### `UV_PUBLISH_TOKEN`
<small class="added-in">`0.4.16`에 추가됨</small>

`uv publish`의 `--token` 명령줄 인수와 동일합니다. 설정하면 uv는 게시에 이 토큰을 (사용자 이름 `__token__`과 함께) 사용합니다.

### `UV_PUBLISH_URL`
<small class="added-in">`0.4.16`에 추가됨</small>

`--publish-url` 명령줄 인수와 동일합니다. `uv publish`에서 사용할 인덱스의 업로드 엔드포인트 URL입니다.

### `UV_PUBLISH_USERNAME`
<small class="added-in">`0.4.16`에 추가됨</small>

`uv publish`의 `--username` 명령줄 인수와 동일합니다. 설정하면 uv는 게시에 이 사용자 이름을 사용합니다.

### `UV_PYODIDE_INSTALL_MIRROR`
<small class="added-in">`0.12.24`에 추가됨</small>

관리형 Pyodide 설치본은 [GitHub](https://github.com/pyodide/pyodide/releases)에서 다운로드합니다.

이 변수를 미러 URL로 설정하면 Pyodide 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://github.com/pyodide/pyodide/releases/download`를 대체합니다. 예: `https://github.com/pyodide/pyodide/releases/download/0.29.5/xbuildenv-0.29.5.tar.gz`. `file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

### `UV_PYPY_INSTALL_MIRROR`
<small class="added-in">`0.2.35`에 추가됨</small>

관리형 PyPy 설치본은 [python.org](https://downloads.python.org/)에서 다운로드합니다.

이 변수를 미러 URL로 설정하면 PyPy 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://downloads.python.org/pypy`를 대체합니다. 예: `https://downloads.python.org/pypy/pypy3.8-v7.3.7-osx64.tar.bz2`. `file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

### `UV_PYTHON`
<small class="added-in">`0.1.40`에 추가됨</small>

`--python` 명령줄 인수와 동일합니다. 경로로 설정하면 uv는 모든 작업에 이 Python 인터프리터를 사용합니다.

### `UV_PYTHON_ARCH`
<small class="added-in">`0.12.22`에 추가됨</small>

아키텍처를 지정하지 않은 Python 요청에 사용할 아키텍처를 선택합니다(예: `x86_64` 또는 `aarch64`). 인터프리터 실행 파일의 이름을 지정한 요청이 우선합니다.

### `UV_PYTHON_BIN_DIR`
<small class="added-in">`0.4.29`에 추가됨</small>

설치된 관리형 Python 실행 파일에 대한 링크를 둘 디렉터리를 지정합니다.

### `UV_PYTHON_CACHE_DIR`
<small class="added-in">`0.7.0`에 추가됨</small>

관리형 Python 설치본의 아카이브를 설치 전에 캐시할 디렉터리를 지정합니다.

### `UV_PYTHON_CPYTHON_BUILD`
<small class="added-in">`0.8.14`에 추가됨</small>

관리형 CPython 버전을 특정 빌드 버전으로 고정합니다.

CPython의 경우 빌드 날짜여야 합니다(예: "20250814").

### `UV_PYTHON_DOWNLOADS`
<small class="added-in">`0.3.2`에 추가됨</small>

[`python-downloads`](settings.md#python-downloads) 설정과 동일하며, 비활성화한 경우에는 `--no-python-downloads` 옵션과 동일합니다. uv가 Python 다운로드를 허용할지 여부입니다.

### `UV_PYTHON_DOWNLOADS_JSON_URL`
<small class="added-in">`0.6.13`에 추가됨</small>

관리형 Python 설치본 정보는 `uv` 바이너리에 하드코딩되어 있습니다.

이 변수를 Python 설치본의 JSON 목록을 가리키는 로컬 경로나 URL로 설정하면 하드코딩된 목록을 재정의할 수 있습니다.

이를 통해 다운로드 URL을 사용자 지정하거나, 이 `uv` 빌드에 하드코딩된 버전보다 약간 오래되거나 새로운 Python 버전을 사용할 수 있습니다.

### `UV_PYTHON_GRAALPY_BUILD`
<small class="added-in">`0.8.14`에 추가됨</small>

관리형 GraalPy 버전을 특정 빌드 버전으로 고정합니다.

GraalPy의 경우 GraalPy 버전이어야 합니다(예: "24.2.2").

### `UV_PYTHON_INSTALL_BIN`
<small class="added-in">`0.8.0`에 추가됨</small>

Python 실행 파일을 `UV_PYTHON_BIN_DIR` 디렉터리에 설치할지 여부입니다.

### `UV_PYTHON_INSTALL_DIR`
<small class="added-in">`0.2.22`에 추가됨</small>

관리형 Python 설치본을 저장할 디렉터리를 지정합니다.

### `UV_PYTHON_INSTALL_MIRROR`
<small class="added-in">`0.2.35`에 추가됨</small>

관리형 Python 설치본은 Astral의 [`python-build-standalone`](https://github.com/astral-sh/python-build-standalone) 프로젝트에서 다운로드합니다.

이 변수를 미러 URL로 설정하면 Python 설치본에 다른 소스를 사용할 수 있습니다. 제공한 URL은 `https://github.com/astral-sh/python-build-standalone/releases/download`를 대체합니다. 예: `https://github.com/astral-sh/python-build-standalone/releases/download/20240713/cpython-3.12.4%2B20240713-aarch64-apple-darwin-install_only.tar.gz`. `file://` URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.

CPython 다운로드에서는 더 구체적인 이 미러가 [`UV_ASTRAL_MIRROR_URL`](#uv_astral_mirror_url)보다 우선합니다.

### `UV_PYTHON_INSTALL_REGISTRY`
<small class="added-in">`0.8.0`에 추가됨</small>

Python 실행 파일을 Windows 레지스트리에 설치할지 여부입니다.

### `UV_PYTHON_NO_REGISTRY`
<small class="added-in">`0.11.8`에 추가됨</small>

Python 검색과 등록에 Windows 레지스트리를 사용하지 않도록 합니다.

설정하면 uv는 Windows 레지스트리나 Microsoft Store 위치에서 Python 인터프리터를 검색하지 않으며, 관리형 Python 설치본을 Windows 레지스트리에 등록하지 않습니다.

### `UV_PYTHON_PREFERENCE`
<small class="added-in">`0.3.2`에 추가됨</small>

uv가 시스템 Python 버전과 관리형 Python 버전 중 어느 쪽을 선호할지 지정합니다.

### `UV_PYTHON_PYODIDE_BUILD`
<small class="added-in">`0.8.14`에 추가됨</small>

관리형 Pyodide 버전을 특정 빌드 버전으로 고정합니다.

Pyodide의 경우 Pyodide 버전이어야 합니다(예: "0.28.1").

### `UV_PYTHON_PYPY_BUILD`
<small class="added-in">`0.8.14`에 추가됨</small>

관리형 PyPy 버전을 특정 빌드 버전으로 고정합니다.

PyPy의 경우 PyPy 버전이어야 합니다(예: "7.3.20").

### `UV_PYTHON_SEARCH_PATH`
<small class="added-in">`0.11.8`에 추가됨</small>

Python 실행 파일을 검색할 때 `PATH`를 재정의하는 데 사용합니다.

설정하면 uv는 `PATH` 대신 이 변수로 지정한 디렉터리에서 Python 인터프리터를 검색합니다.

### `UV_REQUEST_TIMEOUT`
<small class="added-in">`0.1.6`에 추가됨</small>

HTTP 요청의 타임아웃(초)입니다. `UV_HTTP_TIMEOUT`과 동일합니다.

### `UV_REQUIRE_BUILD_HASHES`
<small class="added-in">`0.13.0`에 추가됨</small>

프로젝트, 빌드, 도구, pip 명령 전반에서 빌드 의존성에 해시를 요구합니다.

### `UV_REQUIRE_HASHES`
<small class="added-in">`0.1.34`에 추가됨</small>

`--require-hashes` 명령줄 인수와 동일합니다. `true`로 설정하면 uv는 모든 의존성에 대해 요구 사항 파일에 해시가 지정되어 있을 것을 요구합니다.

### `UV_RESOLUTION`
<small class="added-in">`0.1.27`에 추가됨</small>

`--resolution` 명령줄 인수와 동일합니다. 예를 들어 `lowest-direct`로 설정하면 uv는 모든 직접 의존성의 호환되는 가장 낮은 버전을 설치합니다.

### `UV_RUN_RLIMIT_NOFILE`
<small class="added-in">`0.12.3`에 추가됨</small>

`uv run`이 실행하는 명령의 열린 파일 디스크립터 소프트 한도를 설정합니다.

한도는 uv가 환경을 준비한 뒤 명령을 생성하기 직전에 적용됩니다. 열린 파일 디스크립터 하드 한도는 변경되지 않습니다. 한도를 적용할 수 없으면 uv는 명령을 실행하지 않고 오류와 함께 종료됩니다. Unix에서만 지원합니다.

### `UV_S3_ENDPOINT_URL`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 호환 스토리지 엔드포인트로 취급할 URL입니다. 이 엔드포인트에 대한 요청은 `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_PROFILE`, `AWS_CONFIG_FILE` 환경 변수를 기반으로 AWS Signature Version 4를 사용하여 서명됩니다.

### `UV_SKIP_WHEEL_FILENAME_CHECK`
<small class="added-in">`0.8.23`에 추가됨</small>

wheel을 설치할 때 wheel 파일 이름이 내용과 일치하는지 검증하지 않습니다. 파일 이름이 일치하지 않는 wheel은 유효하지 않은 것으로 간주하고 해당 패키지 메인테이너가 수정해야 하므로 권장하지 않습니다. 그러나 드물게 유효하지 않은 아티팩트를 우회하는 데 이 옵션을 사용할 수 있습니다.

### `UV_STACK_SIZE`
<small class="added-in">`0.0.5`에 추가됨</small>

uv가 사용하는 스택 크기를 설정하는 데 사용합니다.

값은 바이트 단위이며, `UV_STACK_SIZE`와 `RUST_MIN_STACK`이 모두 설정되지 않은 경우 uv는 4MB(4194304) 스택을 사용합니다. `UV_STACK_SIZE`는 `RUST_MIN_STACK`보다 우선합니다.

일반적인 `RUST_MIN_STACK`의 의미와 달리 이 변수는 메인 스레드의 스택 크기에 영향을 줄 수 있습니다. Windows의 실제 메인 스레드가 1MB에 불과하다는 점을 우회하기 위해 uv가 자체 main2 스레드를 생성하기 때문입니다. 그 스레드의 크기는 `max(UV_STACK_SIZE, 1MB)`입니다.

### `UV_SYSTEM_CERTS`
<small class="added-in">`0.11.0`에 추가됨</small>

`--system-certs` 명령줄 인수와 동일합니다. 시스템 인증서 저장소를 사용하려면 `1`로, 번들로 포함된 Mozilla 루트를 사용하려면 `0`으로 설정하세요.

### `UV_SYSTEM_PYTHON`
<small class="added-in">`0.1.18`에 추가됨</small>

`UV_PIP_SYSTEM_PYTHON`의 사용 중단된 별칭입니다. `UV_PIP_SYSTEM_PYTHON`이 설정되지 않은 경우에만 사용됩니다.

### `UV_TLS_CA_STORE`
<small class="added-in">`0.13.17`에 추가됨</small>

`--tls-ca-store` 명령줄 인수와 동일합니다. 시스템 저장소를 사용하려면 `system`으로, 번들로 포함된 Mozilla 루트를 사용하려면 `bundled`로 설정하세요. `webpki`와 `mozilla`는 모두 `bundled`의 별칭입니다.

macOS와 Windows에서 uv는 기본적으로 시스템 저장소를 사용합니다. Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트를 사용합니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 `system-certs-default` 미리 보기 기능을 활성화하세요.

두 저장소를 모두 신뢰하려면 `UV_TLS_CA_STORE=system,bundled`로 설정하세요. 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.

이 변수는 `UV_SYSTEM_CERTS`보다 우선합니다. `SSL_CERT_FILE` 또는 `SSL_CERT_DIR`로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.

### `UV_TOOL_BIN_DIR`
<small class="added-in">`0.3.0`에 추가됨</small>

도구 실행 파일을 설치할 "bin" 디렉터리를 지정합니다.

### `UV_TOOL_DIR`
<small class="added-in">`0.2.16`에 추가됨</small>

uv가 관리하는 도구를 저장할 디렉터리를 지정합니다.

### `UV_TORCH_BACKEND`
<small class="added-in">`0.6.9`에 추가됨</small>

`--torch-backend` 명령줄 인수와 동일합니다(예: `cpu`, `cu126` 또는 `auto`).

### `UV_UNMANAGED_INSTALL`
<small class="added-in">`0.5.0`에 추가됨</small>

CI 같은 임시 환경에서 설치 프로그램이 셸 프로필이나 환경 변수를 수정하지 않게 하면서 특정 경로에 uv를 설치하는 데 사용합니다.

### `UV_UPLOAD_HTTP_TIMEOUT`
<small class="added-in">`0.9.1`에 추가됨</small>

업로드 HTTP 요청에만 적용되는 타임아웃(초)입니다. (기본값: 900초)

### `UV_VENV_CLEAR`
<small class="added-in">`0.8.0`에 추가됨</small>

`--clear` 명령줄 인수와 동일합니다. 설정하면 uv는 대상 경로에 있는 기존 파일이나 디렉터리를 제거합니다.

### `UV_VENV_RELOCATABLE`
<small class="added-in">`0.10.8`에 추가됨</small>

`--relocatable` 명령줄 인수와 동일합니다. 설정하면 가상 환경을 재배치할 수 있게 됩니다.

### `UV_VENV_SEED`
<small class="added-in">`0.5.21`에 추가됨</small>

`uv venv`로 만든 가상 환경에 시드 패키지(`pip`, `setuptools`, `wheel` 중 하나 이상)를 설치합니다.

`setuptools`와 `wheel`은 Python 3.12 이상의 환경에는 포함되지 않습니다.

### `UV_WORKING_DIR`
<small class="added-in">`0.9.14`에 추가됨</small>

`--directory` 명령줄 인수와 동일합니다. 하위 호환성을 위해 `UV_WORKING_DIRECTORY`(v0.9.1에 추가됨)도 지원합니다.



## 외부에서 정의된 변수

uv는 외부에서 정의된 다음 환경 변수도 읽습니다.

### `ALL_PROXY`
<small class="added-in">`0.1.38`에 추가됨</small>

모든 네트워크 요청에 대한 일반 프록시입니다.

### `ANDROID_API_LEVEL`
<small class="added-in">`0.8.16`에 추가됨</small>

`--python-platform aarch64-linux-android` 및 관련 변형과 함께 사용하여 Android API 수준(즉, 지원되는 최소 Android API 수준)을 설정합니다.

기본값은 `24`입니다.

### `APPDATA`
<small class="added-in">`0.1.42`에 추가됨</small>

Windows 시스템에서 사용자 수준 구성 디렉터리의 경로입니다.

### `AWS_ACCESS_KEY_ID`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 액세스 키 ID입니다.

### `AWS_CONFIG_FILE`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 구성 파일입니다.

### `AWS_DEFAULT_REGION`
<small class="added-in">`0.8.21`에 추가됨</small>

`AWS_REGION`이 설정되지 않은 경우 S3 요청에 서명할 때 사용할 기본 AWS 리전입니다.

### `AWS_PROFILE`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 프로필입니다.

### `AWS_REGION`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 리전입니다.

### `AWS_SECRET_ACCESS_KEY`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 시크릿 액세스 키입니다.

### `AWS_SESSION_TOKEN`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 세션 토큰입니다.

### `AWS_SHARED_CREDENTIALS_FILE`
<small class="added-in">`0.8.21`에 추가됨</small>

S3 요청에 서명할 때 사용할 AWS 공유 자격 증명 파일입니다.

### `BASH_VERSION`
<small class="added-in">`0.1.28`에 추가됨</small>

Bash 셸 사용을 감지하는 데 사용합니다.

### `CLICOLOR_FORCE`
<small class="added-in">`0.1.32`에 추가됨</small>

`anstyle`을 통해 색상을 제어하는 데 사용합니다.

### `COLUMNS`
<small class="added-in">`0.6.2`에 추가됨</small>

줄바꿈에 사용하는 터미널 너비를 재정의합니다. uv가 이 변수를 직접 읽지는 않습니다.

`ncurses(3x)` 등에 설명된 준표준 변수입니다.

### `CONDA_DEFAULT_ENV`
<small class="added-in">`0.5.0`에 추가됨</small>

활성 Conda 환경의 이름을 확인하는 데 사용합니다.

### `CONDA_PREFIX`
<small class="added-in">`0.0.5`에 추가됨</small>

활성 Conda 환경의 경로를 감지하는 데 사용합니다.

### `DEPENDABOT`
<small class="added-in">`0.9.11`에 추가됨</small>

Dependabot에서 실행 중인지 확인하는 데 사용합니다.

### `FISH_VERSION`
<small class="added-in">`0.1.28`에 추가됨</small>

Fish 셸 사용을 감지하는 데 사용합니다.

### `FORCE_COLOR`
<small class="added-in">`0.2.7`에 추가됨</small>

터미널 지원 여부와 관계없이 색상 출력을 강제합니다.

[force-color.org](https://force-color.org)를 참고하세요.

### `GITHUB_ACTIONS`
<small class="added-in">`0.4.16`에 추가됨</small>

현재 프로세스가 GitHub Actions에서 실행 중임을 나타냅니다.

`true`로 설정하면 `uv publish`가 신뢰할 수 있는 게시 흐름을 시도할 수 있습니다.

### `GITLAB_CI`
<small class="added-in">`0.8.18`에 추가됨</small>

현재 프로세스가 GitLab CI에서 실행 중임을 나타냅니다.

`true`로 설정하면 `uv publish`가 신뢰할 수 있는 게시 흐름을 시도할 수 있습니다.

### `HF_TOKEN`
<small class="added-in">`0.8.1`에 추가됨</small>

Hugging Face 요청의 인증 토큰입니다. 설정하면 uv는 `https://huggingface.co/`와 모든 하위 도메인에 요청할 때 이 토큰을 사용합니다.

### `HOME`
<small class="added-in">`0.0.5`에 추가됨</small>

표준 `HOME` 환경 변수입니다.

### `HTTPS_PROXY`
<small class="added-in">`0.1.38`에 추가됨</small>

HTTPS 요청에 대한 프록시입니다.

### `HTTP_PROXY`
<small class="added-in">`0.1.38`에 추가됨</small>

HTTP 요청에 대한 프록시입니다.

### `HTTP_TIMEOUT`
<small class="added-in">`0.1.7`에 추가됨</small>

HTTP 요청의 타임아웃(초)입니다. `UV_HTTP_TIMEOUT`과 동일합니다.

### `IPHONEOS_DEPLOYMENT_TARGET`
<small class="added-in">`0.8.16`에 추가됨</small>

`--python-platform arm64-apple-ios` 및 관련 변형과 함께 사용하여 배포 대상(즉, 지원되는 최소 iOS 버전)을 설정합니다.

기본값은 `13.0`입니다.

### `JPY_SESSION_NAME`
<small class="added-in">`0.2.6`에 추가됨</small>

Jupyter 노트북 안에서 실행 중인지 감지하는 데 사용합니다.

### `KSH_VERSION`
<small class="added-in">`0.2.33`에 추가됨</small>

Ksh 셸 사용을 감지하는 데 사용합니다.

### `LOCALAPPDATA`
<small class="added-in">`0.3.3`에 추가됨</small>

Microsoft Store의 Python 설치본을 찾는 데 사용합니다.

### `MACOSX_DEPLOYMENT_TARGET`
<small class="added-in">`0.1.42`에 추가됨</small>

`--python-platform macos` 및 관련 변형과 함께 사용하여 배포 대상(즉, 지원되는 최소 macOS 버전)을 설정합니다.

기본값은 `13.0`으로, 작성 시점에 지원이 종료되지 않은 가장 오래된 macOS 버전입니다.

### `NETRC`
<small class="added-in">`0.1.16`에 추가됨</small>

.netrc 파일의 위치를 설정하는 데 사용합니다.

### `NO_COLOR`
<small class="added-in">`0.2.7`에 추가됨</small>

색상 출력을 비활성화합니다(`FORCE_COLOR`보다 우선합니다).

[no-color.org](https://no-color.org)를 참고하세요.

### `NO_PROXY`
<small class="added-in">`0.1.38`에 추가됨</small>

프록시를 우회해야 하는 호스트 이름(예: `example.com`) 및/또는 패턴(예: `192.168.1.0/24`)을 쉼표로 구분한 목록입니다.

### `NU_VERSION`
<small class="added-in">`0.1.16`에 추가됨</small>

`NuShell` 사용을 감지하는 데 사용합니다.

### `PAGER`
<small class="added-in">`0.4.18`에 추가됨</small>

표준 `PAGER` posix 환경 변수입니다. `uv`가 적절한 페이저를 구성하는 데 사용합니다.

### `PATH`
<small class="added-in">`0.0.5`에 추가됨</small>

표준 `PATH` 환경 변수입니다.

### `PROMPT`
<small class="added-in">`0.1.16`에 추가됨</small>

(PowerShell이 아닌) Windows 명령 프롬프트의 사용을 감지하는 데 사용합니다.

### `PSModulePath`
<small class="added-in">`0.10.0`에 추가됨</small>

PowerShell 사용을 감지하는 데 사용합니다(모든 플랫폼에서 PowerShell이 설정합니다).

### `PWD`
<small class="added-in">`0.0.5`에 추가됨</small>

표준 `PWD` posix 환경 변수입니다.

### `PYC_INVALIDATION_MODE`
<small class="added-in">`0.1.7`에 추가됨</small>

`--compile`과 함께 실행할 때 사용할 검증 모드입니다.

[`PycInvalidationMode`](https://docs.python.org/3/library/py_compile.html#py_compile.PycInvalidationMode)를 참고하세요.

### `PYTHONPATH`
<small class="added-in">`0.1.22`에 추가됨</small>

Python 모듈 검색 경로에 디렉터리를 추가합니다(예: `PYTHONPATH=/path/to/modules`).

### `PYX_API_KEY`
<small class="added-in">`0.8.15`에 추가됨</small>

pyx API 키입니다(예: `sk-pyx-...`).

### `PYX_AUTH_TOKEN`
<small class="added-in">`0.8.15`에 추가됨</small>

`uv auth token`이 출력하는 pyx 인증 토큰입니다(예: `eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...`).

### `RUFF`
<small class="added-in">`0.11.22`에 추가됨</small>

`uv format`이 사용하는 Ruff 바이너리의 경로입니다.

### `RUST_BACKTRACE`
<small class="added-in">`0.7.22`에 추가됨</small>

설정하면 패닉이 발생했을 때 스택 트레이스 세부 정보를 더 많이 표시하는 데 사용할 수 있습니다. 특히 Windows에서 플랫폼 예외가 발생했을 때 uv가 더 많은 세부 정보를 표시하는 데 사용합니다.

예:

* `RUST_BACKTRACE=1`은 짧은 백트레이스를 출력합니다.
* `RUST_BACKTRACE=full`은 전체 백트레이스를 출력합니다.

자세한 내용은 [Rust 백트레이스 문서](https://doc.rust-lang.org/std/backtrace/index.html)를 참고하세요.

### `RUST_LOG`
<small class="added-in">`0.0.5`에 추가됨</small>

설정하면 uv는 이 값을 `--verbose` 출력의 로그 수준으로 사용합니다. `tracing_subscriber` 크레이트와 호환되는 모든 필터를 받습니다.

예:

* `RUST_LOG=uv=debug`는 명령줄에 `--verbose`를 추가하는 것과 동일합니다.
* `RUST_LOG=trace`는 트레이스 수준 로깅을 활성화합니다.

자세한 내용은 [tracing 문서](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#example-syntax)를 참고하세요.

### `RUST_MIN_STACK`
<small class="added-in">`0.5.19`에 추가됨</small>

uv가 사용하는 스택 크기를 설정하는 데 사용합니다.

값은 바이트 단위이며, `UV_STACK_SIZE`와 `RUST_MIN_STACK`이 모두 설정되지 않은 경우 uv는 4MB(4194304) 스택을 사용합니다. `UV_STACK_SIZE`는 `RUST_MIN_STACK`보다 우선합니다.

`RUST_MIN_STACK`은 Rust 코드를 사용하는 빌드 백엔드 같은 하위 프로세스에도 영향을 미치므로, `UV_STACK_SIZE`를 설정하는 것이 좋습니다.

일반적인 `RUST_MIN_STACK`의 의미와 달리 이 변수는 메인 스레드의 스택 크기에 영향을 줄 수 있습니다. Windows의 실제 메인 스레드가 1MB에 불과하다는 점을 우회하기 위해 uv가 자체 main2 스레드를 생성하기 때문입니다. 그 스레드의 크기는 `max(RUST_MIN_STACK, 1MB)`입니다.

### `SHELL`
<small class="added-in">`0.1.16`에 추가됨</small>

표준 `SHELL` posix 환경 변수입니다.

### `SSL_CERT_DIR`
<small class="added-in">`0.9.10`에 추가됨</small>

TLS 연결에 사용할 PEM 인코딩 CA 인증서 파일이 들어 있는 디렉터리의 경로입니다.

플랫폼별 구분 기호(Unix에서는 `:`, Windows에서는 `;`)로 구분하여 여러 항목을 지정할 수 있습니다.

인증서는 보통 `.pem`, `.crt` 또는 `.cer` 확장자로 저장되지만, uv는 제공된 `SSL_CERT_DIR`의 모든 일반 파일에서 인증서를 읽으려고 시도합니다.

PEM 인증서로 파싱할 수 없는 파일은 무시됩니다. uv는 심볼릭 링크를 따라가며, 대상이 없는 심볼릭 링크는 무시합니다.

PEM으로 인코딩된 파일만 지원합니다. 즉, DER로 인코딩된 파일은 지원하지 않습니다.

비어 있지 않은 값은 기본 인증서 소스(번들로 포함된 Mozilla 루트 또는 시스템 인증서)를 재정의합니다. `SSL_CERT_FILE`도 설정되어 있으면 uv는 파일과 디렉터리 양쪽의 인증서를 모두 신뢰합니다.

### `SSL_CERT_FILE`
<small class="added-in">`0.1.14`에 추가됨</small>

TLS 연결에 사용할 CA 인증서 번들 파일의 경로입니다.

PEM으로 인코딩된 인증서 파일(예: `certs.pem`, `ca-bundle.crt`)이 필요합니다. DER로 인코딩된 파일은 지원하지 않습니다.

비어 있지 않은 값은 기본 인증서 소스(번들로 포함된 Mozilla 루트 또는 시스템 인증서)를 재정의합니다. `SSL_CERT_DIR`도 설정되어 있으면 uv는 파일과 디렉터리 양쪽의 인증서를 모두 신뢰합니다.

### `SSL_CLIENT_CERT`
<small class="added-in">`0.2.11`에 추가됨</small>

설정하면 uv는 이 파일을 mTLS 인증에 사용합니다. 인증서와 개인 키를 모두 PEM 형식으로 담은 단일 파일이어야 합니다.

### `SYSTEMDRIVE`
<small class="added-in">`0.4.26`에 추가됨</small>

Windows 시스템에서 시스템 수준 구성 디렉터리의 경로입니다.

### `TRACING_DURATIONS_FILE`
<small class="added-in">`0.0.5`에 추가됨</small>

`tracing-durations-export` 기능을 통해 트레이싱 소요 시간 파일을 만드는 데 사용합니다.

### `TY`
<small class="added-in">`0.11.22`에 추가됨</small>

`uv check`가 사용하는 ty 바이너리의 경로입니다.

### `USERPROFILE`
<small class="added-in">`0.0.5`에 추가됨</small>

Windows 시스템에서 사용자 프로필의 루트 디렉터리 경로입니다.

### `UV`
<small class="added-in">`0.6.0`에 추가됨</small>

uv를 호출하는 데 사용된 바이너리의 경로입니다.

uv가 생성하는 모든 하위 프로세스에 전파됩니다.

실행 파일이 심볼릭 링크를 통해 호출된 경우, 일부 플랫폼은 심볼릭 링크의 경로를 반환하고 다른 플랫폼은 심볼릭 링크 대상의 경로를 반환합니다.

보안 고려 사항은 <https://doc.rust-lang.org/std/env/fn.current_exe.html#security>를 참고하세요.

### `VIRTUAL_ENV`
<small class="added-in">`0.0.5`에 추가됨</small>

활성화된 가상 환경을 감지하는 데 사용합니다.

### `VIRTUAL_ENV_DISABLE_PROMPT`
<small class="added-in">`0.0.5`에 추가됨</small>

가상 환경이 활성화되기 전에 `1`로 설정하면 터미널 프롬프트 앞에 가상 환경 이름이 붙지 않습니다.

### `XDG_BIN_HOME`
<small class="added-in">`0.2.16`에 추가됨</small>

실행 파일이 설치되는 디렉터리의 경로입니다.

### `XDG_CACHE_HOME`
<small class="added-in">`0.1.17`에 추가됨</small>

Unix 시스템에서 캐시 디렉터리의 경로입니다.

### `XDG_CONFIG_DIRS`
<small class="added-in">`0.4.26`에 추가됨</small>

Unix 시스템에서 시스템 수준 구성 디렉터리의 경로입니다.

### `XDG_CONFIG_HOME`
<small class="added-in">`0.1.34`에 추가됨</small>

Unix 시스템에서 사용자 수준 구성 디렉터리의 경로입니다.

### `XDG_DATA_HOME`
<small class="added-in">`0.2.16`에 추가됨</small>

관리형 Python 설치본과 도구를 저장할 디렉터리의 경로입니다.

### `ZDOTDIR`
<small class="added-in">`0.2.25`에 추가됨</small>

Zsh를 사용할 때 어떤 `.zshenv`를 사용할지 결정하는 데 사용합니다.

### `ZSH_VERSION`
<small class="added-in">`0.1.28`에 추가됨</small>

Zsh 셸 사용을 감지하는 데 사용합니다.

### `_CONDA_ROOT`
<small class="added-in">`0.8.18`에 추가됨</small>

Conda의 루트 설치 경로를 확인하는 데 사용합니다.

