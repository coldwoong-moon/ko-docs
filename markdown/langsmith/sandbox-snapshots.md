<!-- 원문: https://docs.langchain.com/langsmith/sandbox-snapshots | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 샌드박스 스냅샷

샌드박스를 위한 재사용 가능한 파일 시스템 이미지를 빌드하고 캡처합니다.

**스냅샷**(snapshot)은 재사용 가능한 샌드박스 파일 시스템입니다. 사용자 지정 파일 시스템 이미지에서 샌드박스를 부팅하려면 컨테이너 이미지로 사용자 지정 스냅샷을 빌드하세요.

실행 중인 샌드박스에서 스냅샷을 캡처할 수도 있습니다. 패키지를 설치하거나, 데이터 파일을 쓰거나, 상태를 구성하세요. 그런 다음 결과를 스냅샷으로 만들어 새 출발점으로 재사용하세요.

![Sandboxes 스냅샷 페이지](../../langsmith/img/sb-snapshots.png.webp)

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](sandbox-sdk.md#migrate-from-sandboxclient)를 참고하세요.

## 시스템 스냅샷 이해하기

스냅샷을 선택하지 않고 샌드박스를 만들면 LangSmith는 내장된 `system/default:latest` 스냅샷을 사용합니다. 현재 기본값은 `ubuntu:26.04` 컨테이너 이미지에서 시작하며 아래에 나열된 도구를 포함합니다. 이전 셀프 호스팅 릴리스에는 다른 Ubuntu 버전과 패키지 집합이 들어 있을 수 있습니다.

### 기본 도구 살펴보기

기본 파일 시스템에는 다음 도구가 포함되어 있습니다. 이 목록은 설치된 기능의 요약이며 완전한 소프트웨어 자재 명세서(SBOM)가 아닙니다.

| 범주 | 포함된 도구 |
| --- | --- |
| 언어와 패키지 관리자 | pip와 venv가 포함된 Python 3, uv와 uvx, npm이 포함된 Node.js 24, pnpm, Yarn, Go, Ruby. |
| 소스 제어 | Git, GitHub CLI(`gh`), `gh stack` 확장. |
| 빌드 및 컨테이너 도구 | `build-essential`, CMake, pkg-config, Docker, Docker Buildx, Docker Compose, BuildKit. |
| 셸 및 파일 유틸리티 | Bash, Zsh, tmux, ttyd, ripgrep, fd, jq, bat, tree, zip, unzip, rsync, 일반적인 Linux 유틸리티. |
| 네트워킹 및 데이터 도구 | curl, wget, OpenSSH 클라이언트와 서버, DNS 및 네트워크 진단, SQLite, PostgreSQL 클라이언트. |
| 브라우저 자동화 | Chrome for Testing과 `agent-browser`. |
| 문서 처리 | `python-docx`, `python-pptx`, `defusedxml`이 포함된 `openpyxl`, `anydoc`. [Fleet 문서 의존성](https://docs.langchain.com/langsmith/fleet/computer-use#prepare-a-custom-image-for-fleet)을 참고하세요. |
| LangSmith 도구 | LangSmith CLI와 Custom Apps 개발 서버. |

패키지 버전은 LangSmith 릴리스마다 바뀔 수 있습니다. 설치된 정확한 패키지와 전이 의존성을 감사하려면 [셀프 호스팅 배포에서 기본 스냅샷 파일 시스템 검사하기](#inspect-the-default-snapshot-filesystem-in-self-hosted-deployments)에 설명된 대로 배포된 이미지의 파일 시스템을 검사하세요.

### 시스템 스냅샷 선택하기

시스템 스냅샷은 LangSmith가 유지 관리하며 여러 워크스페이스가 공유하는 읽기 전용 시작 파일 시스템입니다. 일반 워크로드에는 `system/default:latest`를 사용하거나, 자체 컨테이너 이미지로 [사용자 지정 스냅샷을 빌드](#build-a-snapshot-from-a-container-image)하세요. 다른 시스템 스냅샷은 특정 LangSmith 기능을 뒷받침하며 해당 기능이 자동으로 선택합니다. 내용을 감사할 수 있도록 여기에 나열합니다.

참조는 `system/<name>:<tag>` 형식을 사용합니다. 태그를 생략하면 `latest`가 선택됩니다. `system/` 네임스페이스는 예약되어 있어 그 안에서 스냅샷을 빌드하거나, 캡처하거나, 태그를 다시 지정하거나, 삭제할 수 없습니다. 시스템 스냅샷을 사용하는 샌드박스에서 캡처한 스냅샷은 워크스페이스에 속합니다.

| 스냅샷 참조 | 사용하는 곳 | 기반과 추가 내용 |
| --- | --- | --- |
| `system/default:latest` | 일반 개발과 [Fleet 컴퓨터](https://docs.langchain.com/langsmith/fleet/computer-use) | [기본 도구](#inspect-the-default-tools)가 포함된 Ubuntu 26.04. |
| `system/custom-apps:latest` | [사용자 지정 앱](custom-apps.md) | 기본 파일 시스템과 함께, `/workspace/app`에 준비된 앱 스타터와 설치된 의존성. |
| `system/code-evaluators:latest` | Python 및 JavaScript [코드 평가자](code-evaluator-ui.md) | 기본 파일 시스템과 함께 NumPy, pandas, jsonschema, SciPy, scikit-learn, LangSmith Python 및 JavaScript SDK. |
| `system/prebuilt-voice-evaluator:latest` | 관리형 [음성 지표 평가](evaluators.md#voice-evaluation) | 기본 파일 시스템과 함께 `/opt/venv`의 NumPy, `ffmpeg`, `ffprobe`, `/opt/langsmith_eval`의 음성 평가 모듈. |
| `system/taskset-runner:latest` | 태스크셋 실행 | 기본 파일 시스템과 함께, `/opt/smith-harbor/.venv`의 Python 3.12 환경에 있는 Harbor와 `smith-harbor`. 오프라인 사용을 위해 `langgraph-cli`가 캐시되어 있습니다. |

사용할 수 있는 카탈로그는 LangSmith 버전에 따라 다릅니다. 셀프 호스팅 배포에서는 LangSmith 릴리스의 `sandbox-host` 이미지에서 제공됩니다. [셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)를 참고하세요.

LangSmith는 `latest`가 가리키는 내용을 업데이트할 수 있으며, 기존 샌드박스는 원래 스냅샷 ID를 유지합니다. 특정 버전을 재사용해야 한다면 변경될 수 있는 태그 대신 스냅샷 ID를 사용하세요.

### 셀프 호스팅 배포에서 기본 스냅샷 파일 시스템 검사하기

셀프 호스팅 배포에서 LangSmith는 샌드박스 런타임 컨테이너 이미지인 `sandbox-host`에 내장된 파일 시스템으로 기본 스냅샷을 만듭니다.

1. `sandbox-host` 이미지를 빌드하는 동안 LangSmith는 `ubuntu:26.04`에서 시작해 기본 도구를 설치합니다.
2. LangSmith는 그 파일 시스템을 압축된 16GiB ext4 파일로 `/opt/sandbox-host/bin/builder-base.ext4.gz`에 패키징합니다.
3. `sandbox-host`가 시작되면 LangSmith는 내장된 파일 시스템을 시스템 스냅샷으로 등록합니다.

현재 호스트 이미지에는 `/opt/sandbox-host/bin/system-snapshots.json`도 있습니다. 이 매니페스트에는 각 스냅샷의 이름, 태그, 페이로드 경로, 파일 시스템 체크섬, 용량, 아키텍처, 실행 구성이 기록되어 있습니다. 이름이 지정된 변형의 압축 파일은 `/opt/sandbox-host/bin/system-snapshots/` 아래에 있습니다. 변형을 감사하려면 기본 페이로드 대신 매니페스트의 `payload_path`에 있는 파일을 복사하세요. 아래의 압축 해제 명령과 추출 명령을 재사용하려면 사본을 로컬에 `builder-base.ext4.gz`로 저장하세요.

기본 스냅샷 파일 시스템의 원본은 별도로 가져오는 컨테이너 이미지가 아니라 압축된 ext4 파일입니다.

`sandbox-host` 컨테이너 이미지를 스캔하는 것만으로는 이 압축된 아티팩트 안의 파일이 검사되지 않습니다. 기본 스냅샷을 확인하려면 내장된 파일 시스템을 별도로 추출해 스캔하세요.

!!! note

    이 절차는 기본 스냅샷 파일 시스템을 확인합니다. LangSmith는 샌드박스가 시작될 때 다른 필수 런타임 구성 요소를 별도로 제공하며, 이는 스냅샷에 포함되지 않습니다.

기본 스냅샷을 독립적으로 검사하려면 Helm 릴리스에 구성된 정확한 `sandbox-host` 컨테이너 이미지를 사용하세요. 이미지를 미러링한다면 비공개 레지스트리의 `images.sandboxHostImage`에 있는 참조를 사용하세요.

다음이 필요합니다.

- 배포된 `sandbox-host` 이미지에 대한 접근 권한.
- Linux 시스템의 Docker, `gzip`, GNU `dd`, `e2fsprogs` 패키지의 `debugfs`.
- 희소 파일을 지원하는 로컬 파일 시스템과, 압축된 아티팩트 및 추출된 파일을 위한 충분한 공간. ext4 이미지의 논리적 크기는 16GiB이지만, 희소 압축 해제를 사용하면 0으로 채워진 여유 공간을 할당하지 않습니다.

파일을 임시 디렉터리에 추출하고, 선호하는 파일 시스템 스캐너나 소프트웨어 자재 명세서(SBOM) 스캐너로 결과 디렉터리를 스캔하세요.

배포에서 사용하는 정확한 이미지 참조를 설정하고 임시 작업 디렉터리를 만듭니다.

```bash
export SANDBOX_HOST_IMAGE="<sandbox-host-image-reference>"
export SNAPSHOT_WORKDIR="$(mktemp -d)"

docker pull "$SANDBOX_HOST_IMAGE"
```

`sandbox-host` 프로세스를 시작하지 않고 압축된 ext4 파일을 추출합니다.

```bash
SANDBOX_HOST_CONTAINER="$(docker create "$SANDBOX_HOST_IMAGE")"
docker cp \
  "${SANDBOX_HOST_CONTAINER}:/opt/sandbox-host/bin/builder-base.ext4.gz" \
  "$SNAPSHOT_WORKDIR/"
docker rm "$SANDBOX_HOST_CONTAINER"
```

파일 시스템을 희소 파일로 압축 해제합니다.

```bash
gzip -dc "$SNAPSHOT_WORKDIR/builder-base.ext4.gz" | \
  dd of="$SNAPSHOT_WORKDIR/builder-base.ext4" \
    bs=1M conv=sparse status=progress
```

`debugfs`로 ext4 내용을 추출합니다. `debugfs`는 `-w`를 전달하지 않는 한 파일 시스템을 읽기 전용으로 엽니다.

```bash
mkdir -p "$SNAPSHOT_WORKDIR/rootfs"
debugfs \
  -R "rdump / $SNAPSHOT_WORKDIR/rootfs" \
  "$SNAPSHOT_WORKDIR/builder-base.ext4"
```

파일 시스템 스캐너나 SBOM 스캐너가 `$SNAPSHOT_WORKDIR/rootfs`를 가리키게 하세요. 스캐너는 LangSmith가 기본 스냅샷에 사용하는 것과 같은 루트 파일 시스템에서 패키지 데이터베이스와 파일을 읽습니다.

## 컨테이너 이미지로 스냅샷 빌드하기

임의의 컨테이너 이미지를 가리켜 스냅샷을 빌드합니다. 호출은 스냅샷이 준비될 때까지 블로킹됩니다(기본 타임아웃은 60초이며, 큰 이미지에서는 늘리세요).

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    snapshot = sandboxes.create_snapshot(
        "python",
        docker_image="python:3.12-slim",
        fs_capacity_bytes=1 * 1024**3,  # 1 GiB
    )

    print(snapshot.id)
    ```

### 특정 CPU 아키텍처용으로 빌드하기

각 스냅샷은 하나의 CPU 아키텍처, 즉 `amd64`(x86-64) 또는 `arm64`용으로 빌드되며, 그 스냅샷으로 만든 샌드박스는 해당 아키텍처에서 실행됩니다. `architecture`를 설정해 선택하세요. 생략하면 LangSmith는 배포의 기본 아키텍처용으로 스냅샷을 빌드하며, LangSmith Cloud에서는 `amd64`입니다. LangSmith Cloud에서 `arm64` 스냅샷은 AWS US 리전에서만 빌드할 수 있고(`LANGSMITH_ENDPOINT`를 `https://aws.api.smith.langchain.com`으로 설정), BYOC 데이터 플레인은 `amd64` 스냅샷만 빌드합니다. 셀프 호스팅 배포에서 사용할 수 있는 아키텍처는 운영하는 샌드박스 호스트에 따라 다릅니다.

`python:3.12-slim` 같은 멀티 플랫폼 이미지처럼 컨테이너 이미지에 해당 아키텍처용 빌드가 포함되어 있어야 합니다. LangSmith는 그런 빌드가 없는 이미지를 거부합니다.

=== "Python"

    ```python
    snapshot = sandboxes.create_snapshot(
        "python-arm64",
        docker_image="python:3.12-slim",
        fs_capacity_bytes=1 * 1024**3,  # 1 GiB
        architecture="arm64",
    )
    ```

같은 이미지를 두 아키텍처에서 실행하려면 각각 다른 이름으로 스냅샷을 빌드하세요. [샌드박스에서 캡처](#capture-a-snapshot-from-a-running-sandbox)한 스냅샷은 그 샌드박스의 아키텍처를 유지합니다. 각 아키텍처를 사용할 수 있는 곳과 `architecture`를 지원하는 SDK 버전은 [CPU 아키텍처 선택하기](sandbox-sdk.md#choose-a-cpu-architecture)를 참고하세요.

### 컨테이너 이미지로 빌드한 스냅샷 확인하기

LangSmith는 제공한 컨테이너 이미지의 파일 시스템으로 사용자 지정 스냅샷을 빌드합니다. 그 내용을 독립적으로 확인하려면 다음과 같이 합니다.

1. 원본 컨테이너 이미지를 `registry.example.com/example/image@sha256:<digest>` 같은 변경 불가능한 참조로 확정합니다.
2. 바로 그 이미지를 검사하고 스캔합니다.
3. 스냅샷을 만들 때 다이제스트가 포함된 같은 참조를 `docker_image`로 사용합니다.

LangSmith는 샌드박스가 시작될 때 필요한 런타임 도구를 별도로 제공합니다. 이 도구는 제공한 컨테이너 이미지에 추가되거나 사용자 지정 스냅샷에 포함되지 않습니다.

### 비공개 레지스트리

비공개 레지스트리에서 가져오려면 자격 증명으로 레지스트리를 한 번 만든 다음, 스냅샷을 빌드할 때 ID로 참조하세요. 레지스트리는 유지되므로 여러 스냅샷에서 재사용하세요.

#### 저장소와 태그 찾기

LangSmith UI의 **Container Image URI** 필드는 Docker Hub나 선택한 비공개 레지스트리의 저장소와 태그를 제안합니다. 검색 동작은 레지스트리 제공자와 인증 방법에 따라 다릅니다.

| 소스 | 저장소 검색 | 태그 검색 |
| --- | --- | --- |
| Docker Hub, 저장된 레지스트리 없음 | 단독 이미지 이름의 경우 Docker 공식 이미지를, 또는 지정한 Docker Hub 네임스페이스를 검색 | 저장소를 선택하거나 입력한 뒤 태그 검색 |
| Docker Registry | 레지스트리가 지원하면 레지스트리 카탈로그를 검색 | 저장소를 선택하거나 입력한 뒤 태그 검색 |
| Harbor | 접근할 수 있는 카탈로그를 검색 | 저장소를 선택하거나 입력한 뒤 태그 검색 |
| GitHub Container Registry(GHCR) | 지정한 GitHub 소유자 안에서 검색 | 저장소를 선택하거나 입력한 뒤 태그 검색 |
| Google Artifact Registry(GAR) | 프로젝트와 위치 안의 저장소를 검색한 다음, 선택한 저장소 안의 패키지를 검색 | 이미지 저장소를 선택하거나 입력한 뒤 태그 검색 |
| Amazon Elastic Container Registry(ECR), 사용자 이름과 비밀번호 사용 | 전체 저장소를 직접 입력해야 함 | 저장소를 입력한 뒤 태그 검색 |
| Amazon ECR, AWS IAM 역할 사용 | 구성된 AWS 계정 전체의 저장소를 검색 | 저장소를 선택하거나 입력한 뒤 태그 검색 |

저장소 검색과 태그 검색은 참고용이며 범위가 제한됩니다. 제공자가 검색을 지원하지 않거나 일치하는 결과가 없는 경우를 포함해, 알고 있는 저장소, 태그, 다이제스트를 언제든지 직접 입력할 수 있습니다. 변경 불가능한 스냅샷 원본이 필요하면 다이제스트가 포함된 이미지 URI를 사용하세요.

#### 사용자 이름과 비밀번호로 인증하기

사용자 이름과 비밀번호 인증은 지원되는 모든 비공개 레지스트리 제공자에서 동작합니다. ECR의 경우 비밀번호는 ECR 인증 토큰이며 12시간 후 만료됩니다. 토큰이 만료되면 저장된 레지스트리 자격 증명을 업데이트하세요.

=== "Python"

    ```python
    import os

    registry = sandboxes.registries.create(
        name="internal",
        url="registry.example.com",
        username="me",
        password=os.environ["REGISTRY_PASSWORD"],
    )

    snapshot = sandboxes.create_snapshot(
        "internal-python",
        docker_image="registry.example.com/internal/python:3.12",
        fs_capacity_bytes=2 * 1024**3,
        registry_id=registry.id,
        timeout=600,
    )
    ```

`sandboxes.registries.list()`, `sandboxes.registries.retrieve(name)`, `sandboxes.registries.update(name, ...)`, `sandboxes.registries.delete(name)`으로 레지스트리를 나열하고, 조회하고, 업데이트하고, 삭제합니다.

#### AWS IAM 역할로 ECR에 인증하기

AWS IAM 역할 인증을 사용하면 만료되는 ECR 인증 토큰을 LangSmith에 저장하지 않아도 됩니다. 상용 AWS 파티션의 비공개 ECR 레지스트리를 지원합니다. 공개 ECR, AWS GovCloud, AWS China, 사용자 지정 ECR 호환 도메인은 계속 사용자 이름과 비밀번호 인증을 사용합니다.

!!! note

    **AWS IAM role** 인증 방법은 LangSmith 배포가 지원하는 경우에만 나타납니다. 이 옵션을 사용할 수 없으면 사용자 이름과 비밀번호 인증을 사용하세요.

!!! note

    **BYOC 배포:** AWS IAM 역할 인증은 [BYOC](https://docs.langchain.com/langsmith/byoc) AWS 데이터 플레인에서 추가 설정 없이 동작합니다. 아래 단계를 따르세요. 데이터 플레인이 [자체 IAM 사용](https://docs.langchain.com/langsmith/byoc-byoiam-aws)을 쓴다면 먼저 최신 버전의 [`byoiam` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byoiam)을 적용하세요. 이 모듈은 워크로드 역할에 ECR 역할을 맡을 권한을 부여합니다.

ECR 역할을 등록하려면 다음과 같이 합니다.

1. LangSmith에서 **Sandboxes > Registries**를 열고 **Register Private Registry**를 선택한 다음, 레지스트리 URL을 `<aws-account-id>.dkr.ecr.<aws-region>.amazonaws.com` 형식으로 입력합니다.
2. **Authentication method**에서 **AWS IAM role**을 선택합니다. LangSmith가 표시하는 AWS 주체 ARN과 워크스페이스 ID를 복사합니다. LangSmith는 워크스페이스 ID를 `sts:ExternalId`로 사용합니다.
3. AWS에서 LangSmith에 표시된 정확한 값을 사용하는 신뢰 정책으로 IAM 역할을 만들거나 기존 역할을 업데이트합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "<principal-arn-shown-in-langsmith>"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "<workspace-id-shown-in-langsmith>"
        }
      }
    }
  ]
}
```

!!! note

    **BYOC 배포:** BYOC 데이터 플레인은 역할을 맡을 때 세션 태그를 전달하므로, 신뢰 정책에서 `sts:TagSession`도 허용해야 합니다. `sts:ExternalId` 조건이 없는 별도의 문으로 추가하세요. 그러지 않으면 AWS가 역할 맡기를 거부합니다.

    ```json
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "<principal-arn-shown-in-langsmith>"
      },
      "Action": "sts:TagSession"
    }
    ```

4. 필요한 ECR 이미지를 검색하고 가져올 권한을 역할에 부여합니다. 다음 정책은 하나의 AWS 계정과 리전에 있는 모든 저장소에 대한 접근을 허용합니다. 자리 표시자를 바꾸거나, 저장소 리소스를 LangSmith가 사용할 수 있는 저장소로 좁히세요.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "GetAuthorizationToken",
      "Effect": "Allow",
      "Action": "ecr:GetAuthorizationToken",
      "Resource": "*"
    },
    {
      "Sid": "DiscoverAndPullImages",
      "Effect": "Allow",
      "Action": [
        "ecr:DescribeRepositories",
        "ecr:ListImages",
        "ecr:BatchCheckLayerAvailability",
        "ecr:BatchGetImage",
        "ecr:GetDownloadUrlForLayer"
      ],
      "Resource": "arn:aws:ecr:<aws-region>:<aws-account-id>:repository/*"
    }
  ]
}
```

5. 호스팅 LangSmith와 BYOC에서는 IAM 역할에 `LangSmithSandboxECR=true` 태그를 추가합니다.
6. LangSmith로 돌아가 **AWS role ARN**에 역할 ARN을 입력한 다음 비공개 레지스트리를 등록합니다.

LangSmith는 저장소 검색, 태그 검색, 스냅샷 빌드 시도마다 별도로 역할을 맡습니다. 지연된 작업과 재시도에는 새 ECR 인증 토큰을 얻으며, 임시 AWS 자격 증명이나 생성된 ECR 토큰을 저장하지 않습니다.

셀프 호스팅 배포에서는 관리자가 `SANDBOX_ECR_AWS_ROLE_PRINCIPAL_ARN`을 설정하고, 플랫폼 백엔드와 스냅샷 워커에 호환되는 AWS SDK 자격 증명 소스를 제공해야 합니다. 이 설정을 비워 두면 AWS IAM 역할 인증이 숨겨지고 사용자 이름과 비밀번호 인증은 유지됩니다.

## Dockerfile로 스냅샷 빌드하기

로컬 `Dockerfile`이 있지만 먼저 레지스트리에 이미지를 게시하고 싶지 않다면 `Dockerfile`과 빌드 컨텍스트로 스냅샷을 직접 빌드하세요. LangSmith는 임시 빌더 샌드박스를 띄우고, 컨텍스트를 업로드하고, 그 안에서 [BuildKit](https://docs.docker.com/build/buildkit/)으로 빌드를 실행한 다음, 결과 이미지를 스냅샷으로 캡처합니다. 빌드가 끝나면 빌더 샌드박스는 자동으로 제거됩니다.

호출은 스냅샷이 준비될 때까지 블로킹됩니다(기본 타임아웃은 60초이며, 크거나 느린 빌드에서는 늘리세요). `fs_capacity_bytes`는 빌드 컨텍스트, 중간 레이어, 최종 이미지를 담을 만큼 충분히 커야 합니다.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    snapshot = sandboxes.create_snapshot_from_dockerfile(
        "my-app",
        dockerfile="Dockerfile",
        fs_capacity_bytes=2 * 1024**3,  # 2 GiB
        context=".",  # build context directory (default: current directory)
    )

    print(snapshot.id)
    ```

!!! note

    `dockerfile`은 절대 경로를 전달하지 않는 한 `context`를 기준으로 해석되며, 컨텍스트 디렉터리 안에 있어야 합니다. `.git` 디렉터리는 업로드되는 컨텍스트에서 자동으로 제외됩니다.

특정 [CPU 아키텍처](#build-for-a-cpu-architecture)용으로 빌드하려면 `architecture`를 전달하세요. 빌더 샌드박스는 그 아키텍처에서 실행되며 그 아키텍처용 이미지를 빌드하므로, `Dockerfile`의 모든 기본 이미지에 해당 아키텍처용 빌드가 있어야 합니다.

### 빌드 인수와 대상 스테이지

Docker `ARG` 값을 설정하려면 `build_args` / `buildArgs`를, 멀티 스테이지 빌드의 특정 스테이지에서 멈추려면 `target`을 전달하세요.

=== "Python"

    ```python
    snapshot = sandboxes.create_snapshot_from_dockerfile(
        "my-app",
        dockerfile="Dockerfile",
        fs_capacity_bytes=2 * 1024**3,
        build_args={"PYTHON_VERSION": "3.12", "ENV": "prod"},
        target="runtime",
    )
    ```

### 빌드 로그 스트리밍하기

`on_build_log` / `onBuildLog`에 콜백을 전달하면 빌드가 실행되는 동안 stdout과 stderr를 받습니다. 진행 상황을 표시하거나 실패한 빌드를 디버깅할 때 유용합니다.

=== "Python"

    ```python
    snapshot = sandboxes.create_snapshot_from_dockerfile(
        "my-app",
        dockerfile="Dockerfile",
        fs_capacity_bytes=2 * 1024**3,
        on_build_log=lambda line: print(line, end=""),
    )
    ```

### 콜드 빌드 속도 높이기

`vcpus` / `vCpus`와 `mem_bytes` / `memBytes`는 임시 빌더 샌드박스의 크기를 정합니다. 빌드는 그 안에서 BuildKit과 네이티브 스냅샷터의 레이어 복사를 함께 실행하며, 이들이 빌더의 기본 0.5 vCPU를 두고 경합하므로 빌더에 CPU를 더 할당하면 콜드 빌드의 소요 시간을 크게 줄일 수 있습니다. 메모리는 vCPU당 4GiB로 CPU에 연동되며 그 목표의 50% 이내여야 하므로, 2 vCPU 빌더는 4~12GiB를 받습니다. 메모리를 생략하면 이 비율을 따릅니다.

=== "Python"

    ```python
    snapshot = sandboxes.create_snapshot_from_dockerfile(
        "my-app",
        dockerfile="Dockerfile",
        fs_capacity_bytes=2 * 1024**3,
        vcpus=2,
        mem_bytes=8 * 1024**3,  # 8 GiB
        timeout=600,
    )
    ```

!!! tip

    동기 `Sandboxes`와 비동기 `client.sandboxes` 모두 같은 인수로 이 메서드를 제공합니다. 비동기 인터페이스에서는 `await client.sandboxes.create_snapshot_from_dockerfile(...)`를 사용합니다.

## 실행 중인 샌드박스에서 스냅샷 캡처하기

기존 스냅샷에서 샌드박스를 시작하고, 패키지를 설치하거나 데이터를 준비한 다음, 결과를 새 스냅샷으로 캡처합니다. 반환된 스냅샷의 `source_sandbox_id`는 캡처한 샌드박스로 설정되며, 이후의 모든 `create_sandbox` 호출에서 `snapshot_id`로 사용할 수 있습니다.

=== "Python"

    ```python
    sb = sandboxes.create_sandbox(snapshot_id=base_snapshot_id, name="setup-box")
    sb.run("pip install numpy pandas scikit-learn", timeout=180)
    sb.write("/opt/config.yaml", "model: gpt-5\n")

    # Capture the current filesystem as a new snapshot
    snapshot = sb.capture_snapshot("ml-ready")
    print(snapshot.id, snapshot.source_sandbox_id)

    sb.delete()

    # Boot fresh sandboxes pre-loaded with those dependencies
    with sandboxes.sandbox(snapshot_id=snapshot.id) as sb:
        sb.run("python -c 'import numpy; print(numpy.__version__)'")
        assert sb.read("/opt/config.yaml") == b"model: gpt-5\n"
    ```

!!! note

    기본적으로 캡처는 **파일 시스템만** 보존합니다. 설치된 패키지(`/usr/local`, `/root`, `/opt`, 홈 디렉터리 등)와 그 위치에 쓴 파일은 유지되며 `/tmp`도 마찬가지입니다. `/dev/shm`만 tmpfs이므로 나머지는 모두 샌드박스의 디스크에 있습니다. 실행 중인 프로세스, 열린 소켓, 메모리 상태는 이어지지 **않습니다**. 새 샌드박스를 부팅하고 필요한 프로세스를 다시 시작하거나, [메모리도 캡처](#resume-from-memory)하세요.

!!! tip

    ID 대신 **이름**으로 스냅샷에서 샌드박스를 부팅할 수 있습니다. 캡처할 때 사용한, 사람이 읽을 수 있는 레이블을 알고 있을 때 편리합니다.

    === "Python"

        ```python
        sb = sandboxes.create_sandbox(snapshot_name="ml-ready")
        ```

    `snapshot_id` / `snapshot_name`(TypeScript에서는 `snapshotId` / `snapshotName`) 중 최대 하나만 전달하세요. 둘 다 생략하면 `system/default:latest`를 사용합니다.

### 캡처 시간 조정하기

`capture_snapshot`은 새 스냅샷이 준비될 때까지 블로킹됩니다. 파일 시스템이 크거나 스토리지 백엔드가 느리다면 `timeout` kwarg(기본값 60초)를 늘리세요.

=== "Python"

    ```python
    snapshot = sb.capture_snapshot("ml-ready-v2", timeout=600)
    ```

### 메모리에서 재개하기

스냅샷은 파일 시스템과 함께 샌드박스의 RAM을 담을 수 있습니다. 이런 스냅샷에서 부팅하면 샌드박스는 콜드 부팅하지 않고 프로세스가 계속 실행되는 상태로 중단된 지점부터 재개합니다. 로드된 모델이나 시작된 데이터베이스처럼 준비에 오래 걸리는 환경에 사용하세요.

!!! note

    Python 샌드박스 도우미와 TypeScript 샌드박스 도우미는 메모리를 캡처할 수 없습니다. `include_memory`와 함께 REST API를 사용하거나, `snapshot capture --include-memory`로 [CLI](sandbox-cli.md)를 사용하세요. 도우미는 생성 시 `restore_memory`와 `preserve_memory_on_stop`을 지원합니다(TypeScript에서는 `restoreMemory`와 `preserveMemoryOnStop`).

캡처할 때 `include_memory`를 설정하면 메모리가 캡처됩니다.

```bash
curl -X POST \
  "$LANGSMITH_ENDPOINT/api/v2/sandboxes/boxes/my-vm/snapshot" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "warm-model", "include_memory": true}'
```

메모리가 캡처되면 응답에 `memory_snapshot_size_bytes`가 보고됩니다. `include_memory`에는 실행 중이거나 중지된 샌드박스가 필요하며, `checkpoint`나 `docker_image`와 함께 사용할 수 없습니다.

일부 샌드박스는 메모리 이미지를 담을 수 없는 오버레이 파일 시스템 런타임에서 실행됩니다. 이런 샌드박스를 캡처하면 `include_memory is not supported for overlay-rootfs sandboxes`가 반환됩니다. 이 런타임은 LangSmith가 할당하므로 샌드박스별로 선택할 수 없습니다.

나머지 절반은 생성 시의 두 필드가 제어합니다.

| 필드 | 하는 일 |
|-------|--------------|
| `restore_memory` | 생략하면 스냅샷에 메모리가 있을 때는 메모리에서 재개하고 없을 때는 콜드 부팅합니다. `true`는 메모리를 요구하며 스냅샷에 없으면 요청이 실패합니다. `false`는 항상 콜드 부팅합니다. |
| `preserve_memory_on_stop` | `true`는 자발적 중지(유휴 타임아웃 또는 명시적 중지) 시 RAM을 일시 중단해, 저장된 메모리를 아직 복원할 수 있다면 샌드박스가 다음에 깨어날 때 재개할 수 있게 합니다. 기본값은 파일 시스템만 유지하는 `false`입니다. 인프라 유지 보수로 트리거된 재시작은 어느 쪽이든 메모리를 보존합니다. |

```bash
curl -X POST "$LANGSMITH_ENDPOINT/api/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "warm-vm",
    "snapshot": "warm-model",
    "restore_memory": true,
    "preserve_memory_on_stop": true
  }'
```

**중지된** 샌드박스에서 메모리를 캡처하려면 `preserve_memory_on_stop`으로 샌드박스를 만들고, 저장된 메모리를 아직 복원할 수 있는 동안 캡처하세요.

### 메모리 보존 계획하기

LangSmith Cloud에서 LangSmith는 캡처된 스냅샷 메모리의 경과 시간을 캡처 시점부터, 중지된 샌드박스에 저장된 메모리의 경과 시간을 중지 시점부터 추적합니다. 기본적으로 7일이 지나도 LangSmith가 저장된 메모리를 복원하지 못하게 되지는 않습니다. 지속되어야 하는 상태를 메모리에 의존하지 마세요. 복구해야 하는 데이터는 파일 시스템에 저장하세요.

메모리 만료를 시행하는 워크스페이스에서는 7일이 되면 메모리를 더 이상 복원할 수 없습니다. LangSmith는 파일 시스템을 삭제하지 않고 나중에 만료된 메모리를 정리합니다. 메모리가 만료되었으면 일반적인 시작이나 생성은 콜드 부팅합니다. `restore_memory: true`로 생성할 때 요청한 스냅샷 메모리가 만료되었으면 `400`을 반환합니다. 중지된 샌드박스를 `include_memory: true`로 캡처할 때도 저장된 메모리가 만료되었으면 `400`을 반환합니다. 시스템 스냅샷 메모리는 경과 시간으로 만료되지 않습니다.

## 스냅샷 나열, 조회, 삭제하기

=== "Python"

    ```python
    # List all snapshots in the workspace
    snapshots = sandboxes.list_snapshots()
    for s in snapshots:
        print(s.id, s.name, s.status)

    # Fetch a single snapshot by ID
    snapshot = sandboxes.get_snapshot("550e8400-e29b-41d4-a716-446655440000")

    # Delete a snapshot (fails if any sandbox still references it)
    sandboxes.delete_snapshot(snapshot.id)
    ```

!!! note

    `list_snapshots` / `listSnapshots`는 서버 측에서 페이지네이션하며(기본 페이지 크기 50, 최대 500) 선택적 필터를 받습니다: `name_contains` / `nameContains`(이름에 대한 대소문자 구분 없는 부분 문자열), `limit`(1~500), `offset`(≥ 0). `offset`을 늘려 가며 결과 페이지를 넘기세요.

    === "Python"

        ```python
        page = sandboxes.list_snapshots(name_contains="ml", limit=100)
        ```

## 중지된 샌드박스

중지된 영구 샌드박스는 파일 시스템을 유지합니다. 명령을 보내면 LangSmith가 샌드박스를 깨워 실행합니다. [저장된 사본에 대한 다운로드 링크](sandbox-download-links.md#fetch-a-link)를 가져오는 것은 샌드박스를 깨우지 않습니다.

=== "Python"

    ```python
    sb = sandboxes.create_sandbox(snapshot_id=snapshot.id, name="my-vm")
    sb.run("echo 'hello' > /tmp/state.txt")

    # Stop early to release resources. The idle timeout does this for you.
    sb.stop()

    # No start call: this wakes the sandbox and runs once it is up.
    result = sb.run("cat /tmp/state.txt")
    assert result.stdout.strip() == "hello"
    ```

샌드박스를 깨우는 첫 번째 요청은 샌드박스가 시작되어야 하므로 더 오래 걸립니다. 저장된 메모리를 아직 복원할 수 있을 때 [메모리에서 재개](#resume-from-memory)하려면 `preserve_memory_on_stop`으로 샌드박스를 만드세요.

## 다음 단계

- [SDK로 스냅샷에서 샌드박스 만들기](sandbox-sdk.md)
- [서비스 URL로 HTTP 서비스 노출하기](sandbox-service-urls.md)
- [인증 프록시로 자격 증명 주입하기](sandbox-auth-proxy.md)
