<!-- 원문: https://docs.docker.com/dhi/how-to/scan/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images 스캔하기

Docker Hardened Images(DHI)는 기본적으로 안전하도록 설계되었지만, 다른 컨테이너 이미지와 마찬가지로 취약점 관리 프로세스의 일부로 정기적으로 스캔하는 것이 중요합니다.

## 스캐너 선택하기

정확한 취약점 평가를 받으려면 Docker Hardened Images를 지원하는 스캐너를 사용하세요. 이 페이지에서는 [Docker Scout](#docker-scout), [Grype](#grype), [Trivy](#trivy)로 스캔하는 방법을 보여 줍니다. Docker Scout와 Grype는 모든 Docker Hardened Images에서 작동합니다. Trivy는 [DHI 권고 피드](../explore/scanner-integrations.md#dhi-advisory-feed)를 사용하지 않는 이미지에서만 작동합니다. 지원되는 다른 스캐너는 [스캐너 통합](../explore/scanner-integrations.md)을 참고하세요.

## Docker Scout

Docker Scout는 Docker Desktop과 Docker CLI에 통합되어 있습니다. 취약점 인사이트, CVE 요약, 조치 지침으로 바로 연결되는 링크를 제공합니다.

### Docker Scout로 DHI 스캔하기

Docker Scout를 사용하여 Docker Hardened Image를 스캔하려면 다음 명령을 실행합니다.

```console
$ docker login dhi.io
$ docker scout cves dhi.io/<image>:<tag> --platform <platform>
```

출력 예는 다음과 같습니다.

```plaintext
    v SBOM obtained from attestation, 101 packages found
    v Provenance obtained from attestation
    v VEX statements obtained from attestation
    v No vulnerable package detected
    ...
```

더 자세한 필터링과 JSON 출력은 [Docker Scout CLI 레퍼런스](../../reference/cli/docker/scout/index.md)를 참고하세요.

### 출처 증명과 함께 자식 이미지 빌드하기

Docker Hardened Image를 기본 이미지로 사용하는 사용자 지정 이미지를 빌드할 때는, Docker Scout가 기본 이미지 계보를 추적하고 VEX 문을 올바르게 적용할 수 있도록 `--provenance=mode=max`와 `--sbom=true`를 사용하여 빌드해야 합니다.

이 플래그가 없으면 Docker Scout는 출처 증명 체인에서 DHI 기본 이미지를 식별할 수 없습니다. 그 결과 기본 이미지의 VEX 문으로 이미 억제된 CVE를 보고하여 스캔 결과에 CVE 거짓 양성이 발생합니다.

!!! note "Note"

    **출처 증명이 필요한 이유**

    Docker Scout는 max 모드 출처 증명을 사용하여 DHI 기본 이미지를 식별하고 그 계보를 추적합니다. 암호화 방식으로 서명된 출처 증명은 기본 이미지 계보가 검증되고 변조에 강하도록 보장하며, Docker Scout가 기본 이미지의 VEX 문을 올바르게 적용하는 데 필요한 신뢰 앵커를 제공합니다.

최대 수준의 출처 증명과 SBOM 증명을 포함하여 빌드하려면 다음을 실행합니다.

```console
$ docker build \
    --provenance=mode=max \
    --sbom=true \
    --push \
    -t docker.io/<namespace>/<image>:<tag> .
```

이 플래그로 빌드하고 나면 Docker Scout가 전체 출처 증명 체인을 읽고, DHI 기본 이미지를 찾아내고, 해당 VEX 문을 적용합니다. 그러면 자식 이미지의 스캔에 억제된 CVE가 올바르게 반영되어 정확한 취약점 평가를 얻을 수 있습니다.

### 자식 이미지의 VEX 증명

자식 이미지에 새 레이어를 추가하고 해당 레이어의 CVE를 억제하려면 자식 이미지에 자체 VEX 증명을 독립적으로 첨부할 수 있습니다. DHI 기본 이미지의 VEX 문을 복제하거나 집계할 필요는 없습니다.

자식 이미지에 대해 `docker scout cves`를 실행하면 Scout는 전체 출처 증명 체인에서 VEX 증명을 읽어 누적하여 적용합니다.

- **기본 이미지 VEX** - DHI에 첨부되며 기본 이미지 레이어의 CVE에 적용됩니다
- **자식 이미지 VEX** - 자체 이미지에 첨부되며 직접 추가한 레이어의 CVE에 적용됩니다

예를 들어 DHI Python 기본 이미지에 `requests` 레이어를 추가하고 `CVE-2024-47081`을 억제하는 VEX 문을 첨부하면, Scout는 두 VEX 증명을 독립적으로 적용하고 각각을 해당 작성자의 것으로 표시합니다.

```text
✓ VEX statements obtained from attestation
CVE-2024-47081  VEX: not affected [vulnerable code not present] : <your-namespace>
```

Scout는 같은 스캔에서 DHI 기본 VEX의 CVE와 자식 VEX의 CVE를 모두 억제하므로 집계된 VEX 문서가 필요하지 않습니다.

VEX 증명을 만들어 자식 이미지에 첨부하려면 다음을 실행합니다.

```bash
cat > child-vex.json << 'EOF'
{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://<your-namespace>/vex/<image-name>/1",
  "author": "<your-namespace>",
  "timestamp": "<timestamp>",
  "version": 1,
  "statements": [
    {
      "vulnerability": {
        "name": "<CVE-ID>"
      },
      "products": [
        {
          "@id": "pkg:pypi/<package>@<version>"
        }
      ],
      "status": "not_affected",
      "justification": "vulnerable_code_not_present"
    }
  ]
}
EOF

docker scout attestation add \
  --file child-vex.json \
  --predicate-type https://openvex.dev/ns/v0.2.0 \
  docker.io/<your-namespace>/<image>:<tag>
```

!!! note "Note"

    이는 `--provenance=mode=max`로 빌드했기 때문에 가능합니다. 전체 출처 증명 체인이 없으면 Scout는 기본 이미지까지 거슬러 올라가 VEX 증명을 가져올 수 없습니다.

### Docker Scout로 CI/CD에서 DHI 스캔 자동화하기

Docker Scout를 CI/CD 파이프라인에 통합하면 Docker Hardened Images에서 빌드한 이미지에 알려진 취약점이 없는지 빌드 과정에서 자동으로 확인할 수 있습니다. 이러한 선제적 접근 방식은 개발 수명 주기 전반에 걸쳐 이미지의 지속적인 보안 무결성을 보장합니다.

#### GitHub Actions 워크플로 예시

다음은 이미지를 빌드하고 스캔한 다음 스캔을 통과한 경우에만 레지스트리에 푸시하는 샘플 GitHub Actions 워크플로입니다.

```yaml
name: DHI Vulnerability Scan

on:
  push:
    branches:
      - main
  pull_request:

env:
  REGISTRY: docker.io
  IMAGE_NAME: ${{ github.repository }}
  SHA: ${{ github.event.pull_request.head.sha || github.event.after }}

jobs:
  scan:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      pull-requests: write
    steps:
      - name: Checkout repository
        uses: actions/checkout@v6

      - name: Set up Docker with containerd image store
        uses: docker/setup-docker-action@v5
        with:
          daemon-config: |
            {
              "features": {
                 "containerd-snapshotter": true
              }
            }

      - name: Log in to Docker Hub
        uses: docker/login-action@v4
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}

      - name: Build
        uses: docker/build-push-action@v7
        with:
          context: .
          sbom: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ env.SHA }}
      
      - name: Run Docker Scout CVE scan
        uses: docker/scout-action@v1
        with:
          command: cves
          image: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ env.SHA }}
          only-severities: critical,high
          exit-code: true

      - name: Push image
        if: success()
        run: |
          docker push ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ env.SHA }}
```

`exit-code: true` 매개변수는 심각도가 critical 또는 high인 취약점이 감지되면 워크플로가 실패하도록 하여 안전하지 않은 이미지의 배포를 방지합니다.

!!! note "Note"

    Docker Scout가 DHI 기본 이미지 계보를 추적하고 해당 VEX 문을 올바르게 적용하려면 `--provenance=mode=max`와 `--sbom=true` 플래그가 필요합니다. `docker/setup-docker-action`을 통해 containerd 이미지 저장소를 활성화하면 BuildKit이 먼저 레지스트리에 푸시하지 않고도 증명을 로컬에 저장할 수 있습니다. containerd 이미지 저장소가 없으면 Docker Engine은 다음 메시지와 함께 빌드를 거부합니다. `Attestation is not supported for the docker driver.
    Switch to a different driver, or turn on the containerd image store, and try again.`
    `Push image` 단계는 `if: success()`를 사용하여 스캔을 통과한 경우에만 실행되므로, 심각도가 critical 또는 high인 취약점이 없는 이미지만 레지스트리에 푸시됩니다.

CI에서 Docker Scout를 사용하는 방법에 대한 자세한 내용은 [Docker Scout를 다른 시스템과 통합하기](../../scout/integrations/index.md)를 참고하세요.

## Grype

[Grype](https://github.com/anchore/grype)는 NVD와 배포판 권고 같은 취약점 데이터베이스와 대조하여 컨테이너 이미지를 검사하는 오픈 소스 스캐너입니다.

### Grype로 DHI 스캔하기

`ID=dhi`를 보고하는 이미지의 경우 Grype는 [DHI 권고 피드](../explore/scanner-integrations.md#dhi-advisory-feed)를 읽습니다. 이미지를 직접 스캔합니다.

```console
$ docker login dhi.io
$ docker pull dhi.io/<image>:<tag>
$ grype dhi.io/<image>:<tag>
```

!!! note "Note"

    최신 취약점 데이터베이스와 함께 Grype 0.122.0 이상을 사용하세요. 이전 버전은 `ID=dhi`를 보고하는 이미지를 오류 없이 스캔하지만 OS 패키지에 대해 부정확한 결과를 반환할 수 있습니다.

다른 이미지의 경우 먼저 VEX 증명을 내보낸 다음 `--vex` 플래그를 사용하여 스캔합니다.

```console
$ docker login dhi.io
$ docker pull dhi.io/<image>:<tag>
$ docker scout vex get dhi.io/<image>:<tag> --output vex.json
$ grype dhi.io/<image>:<tag> --vex vex.json
```

`--vex` 플래그는 스캔 중에 VEX 문을 적용하여, 악용할 수 없는 것으로 알려진 CVE를 걸러 내고 정확한 결과를 제공합니다.

VEX 증명을 내보내는 방법에 대한 자세한 내용은 [VEX 증명 내보내기](#export-vex-attestations)를 참고하세요.

## Trivy

[Trivy](https://github.com/aquasecurity/trivy)는 컨테이너와 기타 아티팩트를 위한 오픈 소스 취약점 스캐너입니다. OS 패키지와 애플리케이션 의존성의 취약점을 감지합니다.

Trivy는 [DHI 권고 피드](../explore/scanner-integrations.md#dhi-advisory-feed)를 읽지 않습니다. 이 피드를 사용하는 이미지에는 [Docker Scout](#docker-scout)나 [Grype](#grype)를 권장합니다.

### Trivy로 DHI 스캔하기

Trivy를 설치한 후 이미지를 풀하고 스캔 명령을 실행하여 Docker Hardened Image를 스캔할 수 있습니다.

```console
$ docker login dhi.io
$ docker pull dhi.io/<image>:<tag>
$ trivy image --scanners vuln dhi.io/<image>:<tag>
```

VEX 문을 사용하여 취약점을 필터링하기 위해 Trivy는 여러 방법을 지원합니다. Docker는 구성된 저장소에서 VEX 문을 자동으로 다운로드하고 적용하는 매끄러운 워크플로를 제공하는 VEX Hub를 사용할 것을 권장합니다.

#### VEX Hub 사용하기(권장)

VEX Hub에서 Docker Hardened Images 권고 저장소를 다운로드하도록 Trivy를 구성합니다. 다음 명령을 실행하여 VEX 저장소를 설정하세요.

```console
$ trivy vex repo init
$ cat << REPO > ~/.trivy/vex/repository.yaml
repositories:
  - name: default
    url: https://github.com/aquasecurity/vexhub
    enabled: true
    username: ""
    password: ""
    token: ""
  - name: dhi-vex
    url: https://github.com/docker-hardened-images/advisories
    enabled: true
REPO
$ trivy vex repo list
$ trivy vex repo download
```

VEX Hub를 설정한 후 VEX 필터링을 적용하여 Docker Hardened Image를 스캔할 수 있습니다.

```console
$ docker login dhi.io
$ docker pull dhi.io/<image>:<tag>
$ trivy image --scanners vuln --vex repo dhi.io/<image>:<tag>
```

`--vex repo` 플래그는 스캔 중에 구성된 저장소의 VEX 문을 적용하여, 악용할 수 없는 것으로 알려진 CVE를 걸러 냅니다.

#### 로컬 VEX 파일 사용하기

VEX Hub 외에도 Trivy는 취약점 필터링에 로컬 VEX 파일을 사용하는 것도 지원합니다. Docker Hardened Images가 제공하는 VEX 증명을 다운로드하여 Trivy에서 직접 사용할 수 있습니다.

먼저 이미지의 VEX 증명을 다운로드합니다.

```console
$ docker scout vex get dhi.io/<image>:<tag> --output vex.json
```

그런 다음 로컬 VEX 파일을 사용하여 이미지를 스캔합니다.

```console
$ trivy image --scanners vuln --vex vex.json dhi.io/<image>:<tag>
```

## VEX 증명 내보내기

로컬 VEX 파일이 필요한 스캐너(Grype나 로컬 파일을 사용하는 Trivy 등)를 위해 Docker Hardened Images에서 VEX 증명을 내보낼 수 있습니다.

!!! note "Note"

    기본적으로 VEX 증명은 `registry.scout.docker.com`에서 가져옵니다. 네트워크에 아웃바운드 제한이 있으면 이 레지스트리에 접근할 수 있는지 확인하세요. 증명을 다른 레지스트리로 미러링할 수도 있습니다. 자세한 내용은 [서드파티 레지스트리로 미러링하기](mirror.md#mirror-to-a-third-party-registry)를 참고하세요.

VEX 증명을 JSON 파일로 내보냅니다.

```console
$ docker scout vex get dhi.io/<image>:<tag> --output vex.json
```

!!! note "Note"

    `docker scout vex get` 명령에는 [Docker Scout CLI](https://github.com/docker/scout-cli/) 버전 1.18.3 이상이 필요합니다.

    이미지가 기기에 로컬로 존재하면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `docs/dhi-python:3.13` 대신 `registry://docs/dhi-python:3.13`을 사용하세요.

## VEX 파일 살펴보기

VEX 증명을 내보낸 후에는 내용을 살펴보고 각 문의 의미를 이해하고 상태별로 필터링할 수 있습니다.
