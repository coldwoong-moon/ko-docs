<!-- 원문: https://docs.docker.com/dhi/how-to/verify/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image 또는 차트 검증하기

Docker Hardened Images(DHI)와 차트에는 빌드 과정, 내용, 보안 태세를 검증하는 서명된 증명이 포함되어 있습니다.

DHI 이미지와 차트용 Docker 공개 키는 다음 위치에 게시되어 있습니다.

- <https://registry.scout.docker.com/keyring/dhi/latest.pub>
- <https://github.com/docker-hardened-images/keyring>

Docker는 [Docker Scout](../../scout/index.md) 사용을 권장하지만, [`regctl`](https://github.com/regclient/regclient)과 [`cosign`](https://docs.sigstore.dev/)을 사용하여 증명을 가져오고 검증할 수도 있습니다. Docker Scout에는 몇 가지 주요 장점이 있습니다. DHI 증명 구조를 이해하고, 플랫폼을 자동으로 확인하고, 사람이 읽을 수 있는 요약을 제공하고, `--verify`로 한 번에 유효성을 검사하며, Docker의 증명 인프라와 긴밀하게 통합됩니다.

!!! important "Important"

    이미지를 풀하려면 Docker Hardened Images 레지스트리(`dhi.io`)에 인증해야 합니다. Docker ID 자격 증명, 개인용 액세스 토큰, 조직 액세스 토큰 또는 Docker가 발급한 OIDC 액세스 토큰을 사용하세요. [DHI 인증 옵션](use.md)을 참고하세요.

    `docker login dhi.io`를 실행하여 인증합니다.

## 이미지 증명 검증하기

!!! note "Note"

    `docker scout attest` 명령을 실행하기 전에 로컬로 풀한 이미지가 원격 이미지와 비교하여 최신 상태인지 확인하세요. `docker pull`을 실행하면 됩니다. 그렇게 하지 않으면 `No attestation found`가 표시될 수 있습니다.

### 사용 가능한 증명 나열하기

미러링된 DHI 이미지의 증명을 나열하려면 다음을 실행합니다.

=== "Docker Scout"

    !!! note "Note"

        이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python:3.13` 대신 `registry://dhi.io/python:3.13`을 사용합니다.

    ```console
    $ docker scout attest list dhi.io/<image>:<tag>
    ```

    이 명령은 SBOM, 출처 증명, 취약점 보고서 등을 포함하여 사용 가능한 모든 증명을 표시합니다.

=== "regctl"

    먼저 두 레지스트리 모두에 인증합니다. 이 예시에서는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 Docker 조직으로 인증합니다. OAT에는 검증하려는 DHI 저장소에 대해 최소한 풀 권한이 있어야 합니다. 토큰의 범위에 포함된 저장소에만 접근할 수 있습니다. 또는 `read only` 권한이 있는 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md)을 사용하여 Docker Hub 사용자로 인증할 수도 있습니다. GitHub Actions에서 조직이 소유한 워크플로의 경우, OAT를 저장하는 대신 [OIDC 워크플로](use.md#authenticate-with-oidc-in-github-actions)를 사용하여 수명이 짧은 Docker 액세스 토큰으로 인증하세요.

    !!! warning "Warning"

        다음 예시는 시연을 위해 명령줄에서 자격 증명을 직접 내보냅니다. 이렇게 하면 민감한 토큰이 셸 기록과 프로세스 목록에 노출됩니다. 프로덕션 환경에서는 권한이 제한된 파일에서 읽기, 런타임에 불러오는 환경 파일, 시크릿 관리 도구 같은 안전한 방법을 사용하세요.

    ```console
    $ export DOCKER_ORG="YOUR_DOCKER_ORG"
    $ export DOCKER_OAT="YOUR_DOCKER_OAT"
    $ echo $DOCKER_OAT | regctl registry login -u "$DOCKER_ORG" --pass-stdin docker.io
    $ echo $DOCKER_OAT | regctl registry login -u "$DOCKER_ORG" --pass-stdin registry.scout.docker.com
    ```

    그런 다음 `--external` 플래그를 사용하여 증명을 나열합니다. DHI 저장소는 이미지 레이어를 `dhi.io`(미러링된 이미지의 경우 `docker.io`)에, 서명된 증명을 `registry.scout.docker.com`에 저장합니다.

    ```console
    $ regctl artifact list docker.io/${DOCKER_ORG}/<image>:<tag> \
      --external registry.scout.docker.com/${DOCKER_ORG}/<image> \
      --platform linux/amd64
    ```

    예를 들면 다음과 같습니다.

    ```console
    $ regctl artifact list docker.io/${DOCKER_ORG}/dhi-node:22 \
      --external registry.scout.docker.com/${DOCKER_ORG}/dhi-node \
      --platform linux/amd64
    ```

### 특정 증명 가져오기

=== "Docker Scout"

    특정 증명을 가져오려면 전체 predicate 유형 URI와 함께 `--predicate-type` 플래그를 사용합니다.

    ```console
    $ docker scout attest get \
      --predicate-type https://cyclonedx.org/bom/v1.6 \
      dhi.io/<image>:<tag>
    ```

    !!! note "Note"

        이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python:3.13` 대신 `registry://dhi.io/python:3.13`을 사용합니다.

    예를 들면 다음과 같습니다.

    ```console
    $ docker scout attest get \
      --predicate-type https://cyclonedx.org/bom/v1.6 \
      dhi.io/python:3.13
    ```

    predicate 본문만 가져오려면 다음을 실행합니다.

    ```console
    $ docker scout attest get \
      --predicate-type https://cyclonedx.org/bom/v1.6 \
      --predicate \
      dhi.io/<image>:<tag>
    ```

=== "regctl"

    증명을 나열한 후에는 `Name` 필드의 다이제스트를 사용하여 전체 증명 아티팩트를 다운로드합니다.

    ```console
    $ regctl artifact get <attestation-digest> > attestation.json
    ```

    예를 들어 SLSA 출처 증명을 저장하려면 다음을 실행합니다.

    ```console
    $ regctl artifact get registry.scout.docker.com/${DOCKER_ORG}/dhi-node@sha256:6cbf803796e281e535f2681de7cd33a1012202610322a50ee745d1bb02ac3c18 > slsa_provenance.json
    ```

### 증명 유효성 검사하기

=== "Docker Scout"

    Docker Scout를 사용하여 증명의 유효성을 검사하려면 `--verify` 플래그를 사용할 수 있습니다.

    ```console
    $ docker scout attest get dhi.io/<image>:<tag> \
       --predicate-type https://scout.docker.com/sbom/v0.1 --verify
    ```

    !!! note "Note"

        이미지가 기기에 로컬로 존재하면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/node:20.19-debian12` 대신 `registry://dhi.io/node:20.19-debian12`를 사용하세요.

    예를 들어 `dhi.io/node:20.19-debian12` 이미지의 SBOM 증명을 검증하려면 다음을 실행합니다.

    ```console
    $ docker scout attest get dhi.io/node:20.19-debian12 \
       --predicate-type https://scout.docker.com/sbom/v0.1 --verify
    ```

=== "cosign"

    증명을 나열하고 `Name` 필드에서 다이제스트를 얻은 후에는 cosign을 사용하여 증명을 검증합니다.

    ```console
    $ cosign verify \
      <attestation-digest-from-name-field> \
      --key https://registry.scout.docker.com/keyring/dhi/latest.pub \
      --insecure-ignore-tlog=true
    ```

    예를 들면 다음과 같습니다.

    ```console
    $ cosign verify \
      registry.scout.docker.com/${DOCKER_ORG}/dhi-node@sha256:6cbf803796e281e535f2681de7cd33a1012202610322a50ee745d1bb02ac3c18 \
      --key https://registry.scout.docker.com/keyring/dhi/latest.pub \
      --insecure-ignore-tlog=true
    ```

    !!! note "Note"

        비공개 고객 정보를 보호하기 위해 DHI 증명이 공개 Rekor 투명성 로그에 기록되지 않을 수 있으므로 `--insecure-ignore-tlog=true` 플래그가 필요합니다. 증명 서명은 여전히 Docker의 공개 키로 검증됩니다.

#### 누락된 투명성 로그 항목 처리하기

Docker Scout에서 `--verify`를 사용하거나 `cosign verify`를 사용할 때 다음과 같은 오류가 표시될 수 있습니다.

```text
ERROR no matching signatures: signature not found in transparency log
```

이는 Docker Hardened Images가 증명을 공개 [Rekor](https://docs.sigstore.dev/logging/overview/) 투명성 로그에 항상 기록하지는 않기 때문에 발생합니다. 증명에 비공개 사용자 정보(예: 이미지 참조에 있는 조직의 네임스페이스)가 포함되는 경우, 이를 Rekor에 기록하면 해당 정보가 공개적으로 노출됩니다.

Rekor 항목이 누락되어 있더라도 증명은 여전히 Docker의 공개 키로 서명되어 있으며, Rekor 투명성 로그 확인을 건너뛰어 오프라인으로 검증할 수 있습니다.

투명성 로그 확인을 건너뛰고 Docker의 키로 유효성을 검사하려면 `--skip-tlog` 플래그를 사용합니다.

```console
$ docker scout attest get \
  --predicate-type https://cyclonedx.org/bom/v1.6 \
  dhi.io/<image>:<tag> \
  --verify --skip-tlog
```

!!! note "Note"

    `--skip-tlog` 플래그는 Docker Scout CLI 버전 1.18.2 이상에서만 사용할 수 있습니다.

    이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python:3.13` 대신 `registry://dhi.io/python:3.13`을 사용합니다.

이는 `--insecure-ignore-tlog=true` 플래그와 함께 `cosign`을 사용하는 것과 같습니다. 이 플래그는 Docker의 게시된 공개 키로 서명의 유효성을 검사하지만 투명성 로그 확인은 무시합니다.

### 동등한 cosign 명령 표시하기

`--verify` 플래그를 사용하면 이미지 서명을 검증하는 데 해당하는 [cosign](https://docs.sigstore.dev/) 명령도 출력됩니다.

```console
$ docker scout attest get \
  --predicate-type https://cyclonedx.org/bom/v1.6 \
  --verify \
  dhi.io/<image>:<tag>
```

!!! note "Note"

    이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python:3.13` 대신 `registry://dhi.io/python:3.13`을 사용합니다.

예를 들면 다음과 같습니다.

```console
$ docker scout attest get \
  --predicate-type https://cyclonedx.org/bom/v1.6 \
  --verify \
  dhi.io/python:3.13
```

검증에 성공하면 Docker Scout가 전체 `cosign verify` 명령을 출력합니다.

출력 예는 다음과 같습니다.

```console
    v SBOM obtained from attestation, 101 packages found
    v Provenance obtained from attestation
    v cosign verify ...
```

!!! important "Important"

    cosign을 사용할 때는 먼저 DHI 레지스트리와 Docker Scout 레지스트리 모두에 인증해야 합니다.

    예를 들면 다음과 같습니다.

    ```console
    $ docker login dhi.io
    $ docker login registry.scout.docker.com
    $ cosign verify ...
    ```

## 패키지 증명 검증하기

이미지 증명 외에도 개별 강화된 패키지에는 자체 증명이 있습니다. 이러한 패키지 수준 증명을 통해 이미지 안에 있는 특정 패키지의 출처와 빌드 정보를 검증할 수 있습니다.

이미지 증명에서 패키지 정보를 추출하고 패키지 수준 증명을 가져오는 방법은 [패키지 증명](hardened-packages.md#package-attestations)을 참고하세요.

## Docker Scout로 Helm 차트 증명 검증하기

Docker Hardened Image Helm 차트에는 컨테이너 이미지와 동일한 포괄적인 증명이 포함되어 있습니다. 차트의 검증 과정은 이미지의 검증 과정과 동일하며 같은 Docker Scout CLI 명령을 사용합니다.

### 사용 가능한 차트 증명 나열하기

DHI Helm 차트의 증명을 나열하려면 다음을 실행합니다.

```console
$ docker scout attest list dhi.io/<chart>:<version>
```

예를 들어 external-dns 차트의 증명을 나열하려면 다음을 실행합니다.

```console
$ docker scout attest list dhi.io/external-dns-chart:1.20.0
```

이 명령은 SBOM, 출처 증명, 취약점 보고서 등을 포함하여 사용 가능한 모든 차트 증명을 표시합니다.

### 특정 차트 증명 가져오기

Helm 차트에서 특정 증명을 가져오려면 전체 predicate 유형 URI와 함께 `--predicate-type` 플래그를 사용합니다.

```console
$ docker scout attest get \
  --predicate-type https://cyclonedx.org/bom/v1.6 \
  dhi.io/<chart>:<version>
```

예를 들면 다음과 같습니다.

```console
$ docker scout attest get \
  --predicate-type https://cyclonedx.org/bom/v1.6 \
  dhi.io/external-dns-chart:1.20.0
```

predicate 본문만 가져오려면 다음을 실행합니다.

```console
$ docker scout attest get \
  --predicate-type https://cyclonedx.org/bom/v1.6 \
  --predicate \
  dhi.io/<chart>:<version>
```

### Docker Scout로 차트 증명 유효성 검사하기

Docker Scout를 사용하여 차트 증명의 유효성을 검사하려면 `--verify` 플래그를 사용합니다.

```console
$ docker scout attest get dhi.io/<chart>:<version> \
   --predicate-type https://scout.docker.com/sbom/v0.1 --verify
```

예를 들어 external-dns 차트의 SBOM 증명을 검증하려면 다음을 실행합니다.

```console
$ docker scout attest get dhi.io/external-dns-chart:1.20.0 \
   --predicate-type https://scout.docker.com/sbom/v0.1 --verify
```

필요한 경우 [누락된 투명성 로그 항목 처리하기](#handle-missing-transparency-log-entries)에서 설명한 것과 같은 `--skip-tlog` 플래그를 차트 증명에도 사용할 수 있습니다.

## 사용 가능한 DHI 증명

각 DHI 이미지에 사용할 수 있는 증명 목록은 [사용 가능한 증명](../explore/security-concepts/attestations.md#image-attestations)을, 각 DHI 차트에 사용할 수 있는 증명 목록은 [Helm 차트 증명](../explore/security-concepts/attestations.md#helm-chart-attestations)을 참고하세요.

## Docker Hub에서 증명 살펴보기

[이미지 변형을 살펴볼](search-evaluate.md#image-variant-details) 때 증명을 시각적으로 둘러볼 수도 있습니다. **Attestations** 섹션에는 사용 가능한 각 증명이 다음 정보와 함께 나열됩니다.

- 유형(예: SBOM, VEX)
- predicate 유형 URI
- `cosign`에서 사용할 다이제스트 참조

이러한 증명은 Docker Hardened Image 또는 차트 빌드 과정의 일부로 자동으로 생성되고 서명됩니다.
