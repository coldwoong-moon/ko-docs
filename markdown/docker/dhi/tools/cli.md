<!-- 원문: https://docs.docker.com/dhi/tools/cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DHI CLI 사용하기

`docker dhi` 명령줄 인터페이스(CLI)는 Docker Hardened Images를 관리하는 도구입니다.

- 사용할 수 있는 DHI 이미지와 메타데이터의 카탈로그 둘러보기
- SBOM과 출처 증명을 포함한 DHI 이미지의 증명 보기
- DHI 이미지를 Docker Hub 조직으로 미러링하기
- DHI 이미지의 사용자 지정 만들기 및 관리하기
- 엔터프라이즈 패키지 저장소용 인증 정보 생성하기
- 사용자 지정 빌드 모니터링하기

## 설치

`docker dhi` CLI는 [Docker Desktop](../../desktop/index.md) 4.65 이상에서 사용할 수 있습니다. 독립 실행형 `dhictl` 바이너리를 설치할 수도 있습니다.

### Docker Desktop

`docker dhi` 명령은 Docker Desktop 4.65 이상에 포함되어 있습니다. 추가로 설치할 필요가 없습니다.

### 독립 실행형 바이너리

1. [릴리스](https://github.com/docker-hardened-images/dhictl/releases) 페이지에서 플랫폼에 맞는 `dhictl` 바이너리를 다운로드합니다.
2. `PATH`에 있는 디렉터리로 옮깁니다.

    - *Linux*와 *macOS*에서는 `mv dhictl /usr/local/bin/`
    - *Windows*에서는 `dhictl.exe`를 `PATH`에 있는 디렉터리로 옮깁니다.

## 사용법

모든 명령에는 `--help` 플래그로 볼 수 있는 내장 도움말이 있습니다.

```console
$ docker dhi --help
$ docker dhi catalog list --help
```

### DHI 카탈로그 둘러보기

사용할 수 있는 모든 DHI 이미지를 나열합니다.

```console
$ docker dhi catalog list
```

유형, 이름, 규정 준수 여부로 필터링합니다.

```console
$ docker dhi catalog list --type image
$ docker dhi catalog list --filter golang
$ docker dhi catalog list --fips
$ docker dhi catalog list --stig
```

사용할 수 있는 태그와 CVE 수를 포함한 특정 이미지의 세부 정보를 가져옵니다.

```console
$ docker dhi catalog get <image-name>
```

### 증명 보기

DHI 이미지에 첨부된 모든 증명을 나열합니다.

```console
$ docker dhi attestation list dhi/nginx:1.27
$ docker dhi attestation list dhi/nginx:1.27 --platform linux/amd64
$ docker dhi attestation list dhi/nginx:1.27 --predicate-type https://slsa.dev/provenance/v1
$ docker dhi attestation list dhi/nginx:1.27 --json
```

참조자(referrer) 다이제스트로 특정 증명을 가져옵니다.

```console
$ docker dhi attestation get dhi/nginx:1.27 sha256:<digest>
$ docker dhi attestation get dhi/nginx:1.27 sha256:<digest> -o provenance.json
```

이미지의 SPDX SBOM을 표시합니다.

```console
$ docker dhi attestation sbom dhi/nginx:1.27
$ docker dhi attestation sbom dhi/nginx:1.27 --platform linux/amd64
```

### DHI 이미지 미러링하기

**구독:** Docker Hardened Images Select or Enterprise

하나 이상의 DHI 이미지를 Docker Hub 조직으로 미러링하기 시작합니다.

```console
$ docker dhi mirror start --org my-org \
  dhi/golang,my-org/dhi-golang \
  dhi/nginx,my-org/dhi-nginx \
  dhi/prometheus-chart,my-org/dhi-prometheus-chart
```

의존성과 함께 미러링합니다.

```console
$ docker dhi mirror start --org my-org dhi/golang,my-org/dhi-golang --dependencies
```

조직의 미러링된 이미지를 나열합니다.

```console
$ docker dhi mirror list --org my-org
```

미러링된 이미지를 이름이나 유형으로 필터링합니다.

```console
$ docker dhi mirror list --org my-org --filter python
$ docker dhi mirror list --org my-org --type image
$ docker dhi mirror list --org my-org --type helm-chart
```

하나 이상의 이미지 미러링을 중지합니다.

```console
$ docker dhi mirror stop dhi-golang --org my-org
$ docker dhi mirror stop dhi-python dhi-golang --org my-org
```

미러링을 중지하고 저장소를 삭제합니다.

```console
$ docker dhi mirror stop dhi-golang --org my-org --delete
$ docker dhi mirror stop dhi-golang --org my-org --delete --force
```

### DHI 이미지 사용자 지정하기

**구독:** Docker Hardened Images Select or Enterprise

CLI로 DHI 이미지 사용자 지정을 만들고 관리할 수 있습니다. GUI로 사용자 지정을 만드는 자세한 방법은 [Docker Hardened Image 사용자 지정하기](../how-to/customize.md)를 참고하세요.

다음은 CLI 명령의 빠른 참조입니다. 모든 옵션과 플래그에 대한 전체 내용은 [CLI 레퍼런스](../../reference/cli/docker/dhi/index.md)를 참고하세요.

```console
# Prepare a single customization scaffold
$ docker dhi customization prepare golang 1.25 \
  --org my-org \
  --destination my-org/dhi-golang \
  --name "golang with git" \
  > my-customization.yaml

# Prepare a bulk customization scaffold (pipe JSON array via stdin)
$ echo '[{"destination":"my-org/dhi-golang","tag-definition-id":"golang/alpine-3.23/1.24-dev"}]' \
  | docker dhi customization prepare --name "golang with git" --org my-org \
  > my-customization.yaml

# Create a customization
$ docker dhi customization create my-customization.yaml --org my-org

# Create with flag overrides (flags take precedence over the YAML file)
$ docker dhi customization create my-customization.yaml --org my-org \
  --destination my-org/dhi-golang \
  --name "golang with git"

# List customizations
$ docker dhi customization list --org my-org

# Filter customizations by name, repository, or source
$ docker dhi customization list --org my-org --filter git
$ docker dhi customization list --org my-org --repo dhi-golang
$ docker dhi customization list --org my-org --source golang

# Get a customization by ID
$ docker dhi customization get <id> --org my-org

# Update a customization
# The YAML file must include the 'id' field to identify the customization to update
$ docker dhi customization edit my-customization.yaml --org my-org

# Delete a customization by ID
$ docker dhi customization delete <id> --org my-org

# Delete multiple customizations
$ docker dhi customization delete <id1> <id2> --org my-org

# Delete without confirmation prompt
$ docker dhi customization delete <id> --org my-org --force
```

모든 YAML 필드의 전체 레퍼런스는 [이미지 사용자 지정 YAML 파일](../how-to/customize.md#image-customization-yaml-file)을 참고하세요. Helm 차트는 [Helm 차트 사용자 지정 YAML 파일](../how-to/customize.md#helm-chart-customization-yaml-file)을 참고하세요.

### 엔터프라이즈 패키지 인증

**구독:** Docker Hardened Images Enterprise

엔터프라이즈 강화 패키지 저장소에 접근하기 위한 인증 자격 증명을 생성합니다. 이 자격 증명은 자신의 이미지에 규정 준수 패키지와 보안 패치가 적용된 패키지를 설치하도록 패키지 관리자를 구성할 때 사용합니다. 자세한 방법은 [엔터프라이즈 저장소](../how-to/hardened-packages.md#enterprise-repository)를 참고하세요.

Alpine 기반 이미지의 경우:

```console
$ docker dhi auth apk
```

Debian 기반 이미지의 경우:

```console
$ docker dhi auth deb
```

### 사용자 지정 빌드 모니터링하기

**구독:** Docker Hardened Images Select or Enterprise

사용자 지정의 빌드를 나열합니다.

```console
$ docker dhi customization build list <customization-id> --org my-org
$ docker dhi customization build list <customization-id> --org my-org --json
```

특정 빌드의 세부 정보를 가져옵니다.

```console
$ docker dhi customization build get <customization-id> <build-id> --org my-org
$ docker dhi customization build get <customization-id> <build-id> --org my-org --json
```

빌드 로그를 봅니다.

```console
$ docker dhi customization build logs <customization-id> <build-id> --org my-org
$ docker dhi customization build logs <customization-id> <build-id> --org my-org --json
```

### JSON 출력

대부분의 list 및 get 명령은 기계가 읽을 수 있는 출력을 위한 `--json` 플래그를 지원합니다.

```console
$ docker dhi catalog list --json
$ docker dhi catalog get golang --json
$ docker dhi attestation list dhi/nginx:1.27 --json
$ docker dhi mirror list --org my-org --json
$ docker dhi mirror start --org my-org dhi/golang,my-org/dhi-golang --json
$ docker dhi customization list --org my-org --json
$ docker dhi customization build list <customization-id> --org my-org --json
```

## 구성

`docker dhi` CLI는 다음 위치의 YAML 파일로 구성할 수 있습니다.

- *Linux*와 *macOS*에서는 `$HOME/.config/dhictl/config.yaml`
- *Windows*에서는 `%USERPROFILE%\.config\dhictl\config.yaml`

`$XDG_CONFIG_HOME`이 설정되어 있으면 구성 파일은 `$XDG_CONFIG_HOME/dhictl/config.yaml`에 있습니다.

사용할 수 있는 구성 옵션은 다음과 같습니다.

| 옵션 | 환경 변수 | 설명 |
|-------------|----------------------|---------------------------------------------------------------------------------------------------------------------------|
| `org`       | `DHI_ORG`            | 미러 및 사용자 지정 명령에 사용할 기본 Docker Hub 조직. |
| `api_token` | `DHI_API_TOKEN`      | 인증용 액세스 토큰. 개인 액세스 토큰(PAT)이나 조직 액세스 토큰(OAT)을 액세스 토큰으로 교환해 얻습니다. |

환경 변수는 구성 파일의 값보다 우선합니다.

액세스 토큰을 얻으려면 [개인 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md)이나 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 교환합니다.

```console
$ export DHI_API_TOKEN=$(curl -s -X POST https://hub.docker.com/v2/auth/token \
  -H "Content-Type: application/json" \
  -d '{"identifier": "<identifier>", "secret": "<token>"}' \
  | jq -r .access_token)
```

`identifier`에는 PAT의 경우 Docker Hub 사용자 이름을, OAT의 경우 조직 이름을 사용합니다.
