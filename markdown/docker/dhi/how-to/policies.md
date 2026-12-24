<!-- 원문: https://docs.docker.com/dhi/how-to/policies/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지에 Docker Hardened Image 정책 적용하기

Docker는 Docker Hardened Images(DHI)가 충족하도록 만들어진 보안 및 규정 준수 정책 모음을 공개하므로, 자신의 이미지에도 같은 기준을 적용할 수 있습니다. [`docker scout policy`](../../scout/policy/local.md) 명령으로 이미지를 이러한 정책에 따라 평가합니다.

이 정책에는 루트가 아닌 사용자로 실행할 것, 수정 가능한 심각 및 높음 등급 취약점이 없을 것, 내장된 악성코드나 시크릿이 없을 것, 서명된 공급망 증명을 함께 제공할 것 같은 요구 사항이 담겨 있습니다. 정책은 이미지가 DHI인지 또는 DHI 기본 이미지로 빌드되었는지를 확인하지 않으며, 이미지가 DHI에 적용되는 것과 같은 기준을 충족하는지를 검사합니다.

기본 제공 Docker Scout 정책과 달리 DHI 정책은 CLI에 내장되어 있지 않습니다. [`docker-hardened-images/policies`](https://github.com/docker-hardened-images/policies) 저장소에서 Rego 소스로 관리되며 [`dhi/policies`](https://hub.docker.com/repository/docker/dhi/policies/general)에 OCI 정책 번들로 게시됩니다. 평가할 때 `--policy-bundle` 플래그로 번들을 풀하므로, Docker Scout 서비스에 데이터를 전혀 보내지 않고 로컬이나 CI 또는 양쪽 모두에서 DHI 기준을 적용할 수 있습니다.

## DHI 번들의 정책

`dhi/policies` 번들에는 다음 정책이 포함되어 있습니다.

| 정책 | 정책 이름 | 검사 내용 |
| --- | --- | --- |
| dev가 아닌 이미지의 기본 사용자가 루트가 아님 | `dhi-default-non-root-user` | 이미지가 루트가 아닌 사용자로 실행되도록 구성되어 있습니다. |
| 조치 SLA를 넘긴 수정 가능한 취약점 없음 | `fixable-vulnerabilities` | 조치 SLA(심각 및 높음은 7일, 그 외는 30일)를 넘겨 해결되지 않은 수정 가능한 CVE가 없습니다. |
| 널리 알려진 취약점 없음 | `high-profile-vulnerabilities` | 이미지에 선별된 유명 CVE 목록의 항목이 없습니다. 선택적으로 CISA KEV 카탈로그도 포함합니다. |
| 내장된 악성코드 없음 | `dhi-no-embedded-malware` | 악성코드 스캔 증명이 있고 통과했습니다. |
| 내장된 시크릿 없음 | `dhi-no-embedded-secrets` | 시크릿 스캔 증명이 있고 통과했습니다. |
| 실패한 테스트 없음 | `dhi-no-failing-tests` | 테스트 증명이 있고 통과했습니다. |
| 서명된 공급망 증명 | `dhi-signed-supply-chain-attestations` | SBOM 및 출처 증명이 첨부되고 서명되어 있습니다. |
| 의도하지 않은 셸 또는 패키지 관리자 | `dhi-unintentional-shell-or-package-manager` | 이미지에 선언되지 않은 셸이나 패키지 관리자가 없습니다. |
| STIG 스캔 | `dhi-stig-scan-score` | FIPS 준수 이미지의 경우 STIG 스캔이 필요한 점수를 충족합니다. |

**정책 이름**은 정책을 활성화, 비활성화하거나 조정할 때 `--policy-config` 파일에서 참조하는 고정 ID입니다.

공식 목록과 각 정책의 Rego 소스는 [`docker-hardened-images/policies`](https://github.com/docker-hardened-images/policies) 저장소를 참고하세요.

## 사전 요구 사항

- [Docker Scout CLI 플러그인](../../scout/install.md). Docker Desktop에 포함되어 있습니다.
- Docker Hub에서 `dhi/policies` 번들을 풀할 수 있는 접근 권한. 인증에는 기존 Docker 레지스트리 자격 증명을 사용하므로 먼저 로그인하세요.

    ```console
    $ docker login
    ```

## DHI 정책으로 이미지 평가하기

DHI 정책 번들로 이미지를 평가하려면 `--policy-bundle` 플래그로 번들 참조를 `docker scout policy`에 전달합니다.

```console
$ docker scout policy <image> --policy-bundle dhi/policies:latest
```

CLI는 번들을 풀하고, 이미지를 인덱싱해 SBOM으로 만들고, CVE 및 VEX 데이터로 보강한 다음, 그 데이터를 기준으로 번들의 각 정책을 평가합니다. 번들은 다이제스트별로 캐시되므로 같은 번들로 다시 실행해도 다시 다운로드하지 않습니다.

### 예제: DHI 기반 이미지 빌드 및 평가

다음 예제에서는 DHI 기본 이미지로 이미지를 빌드하고 DHI 정책 번들로 평가합니다.

#### 1단계: Dockerfile에서 DHI 기본 이미지 사용하기

DHI 카탈로그의 Docker Hardened Image를 기본 이미지로 사용하는 Dockerfile을 만듭니다. 예를 들면 다음과 같습니다.

```dockerfile
# Dockerfile
FROM dhi.io/python:3.13

ENTRYPOINT ["python", "-c", "print('Hello from a DHI-based image')"]
```

#### 2단계: 이미지 빌드하기

터미널을 열고 Dockerfile이 있는 디렉터리로 이동합니다. 그런 다음 이미지를 빌드해 로컬 이미지 저장소(image store)에 로드합니다.

```console
$ docker build --load -t my-dhi-app:v1 .
```

#### 3단계: DHI 정책으로 이미지 평가하기

로그인한 다음 DHI 정책 번들로 로컬 이미지를 평가합니다.

```console
$ docker login
$ docker scout policy my-dhi-app:v1 \
  --policy-bundle dhi/policies:latest
```

이 명령은 번들의 각 정책에 대한 준수 결과와 위반 사항의 세부 정보를 출력합니다.

## DHI 정책 사용자 지정하기

`--policy-config` 파일로 실행할 정책과 임곗값을 조정할 수 있습니다. [`docker-hardened-images/policies`](https://github.com/docker-hardened-images/policies) 저장소에는 출발점으로 삼을 수 있는 예제 `config.json`이 있습니다.

```console
$ docker scout policy my-dhi-app:v1 \
  --policy-bundle dhi/policies:latest \
  --policy-config ./config.json
```

구성 파일은 [DHI 번들의 정책](#policies-in-the-dhi-bundle)에 나온 **정책 이름**으로 정책을 찾으며, 개별 정책을 비활성화하거나 설정을 조정할 수 있게 해 줍니다. 예를 들어 다음 구성은 STIG 스캔 정책을 비활성화하고, 널리 알려진 취약점 정책에서 CISA KEV 검사를 제외합니다.

```json
{
  "policies": [
    {
      "name": "dhi-stig-scan-score",
      "enabled": false
    },
    {
      "name": "high-profile-vulnerabilities",
      "config": {
        "include_cisa_kev": false
      }
    }
  ]
}
```

전체 구성 파일 형식은 [기본 제공 정책 구성하기](../../scout/policy/local.md#configure-built-in-policies)를 참고하세요.

DHI 번들을 기본 제공 Docker Scout 정책, 추가 번들, 직접 만든 사용자 지정 Rego 파일과 함께 사용할 수도 있습니다. `--policy-bundle`, `--policy-file`, `--policy-dir`은 모두 반복해서 지정할 수 있습니다.

```console
$ docker scout policy my-dhi-app:v1 \
  --policy-bundle dhi/policies:latest \
  --policy-file ./custom.rego
```

사용자 지정 정책 작성과 정책 소스 결합에 대한 자세한 내용은 [정책 평가하기](../../scout/policy/local.md)를 참고하세요.

## CI에서 정책 준수 강제하기

[Docker Scout GitHub Action](https://github.com/docker/scout-action)을 사용하면 푸시할 때마다 DHI 정책을 평가하고 이미지가 정책을 충족하지 않으면 워크플로를 실패시킬 수 있습니다. 다음 워크플로는 이미지를 빌드한 다음 DHI 정책 번들로 평가합니다.

```yaml
name: DHI policy check

on:
  push:

env:
  IMAGE_NAME: my-dhi-app:${{ github.sha }}

jobs:
  policy:
    runs-on: ubuntu-latest
    steps:
      - name: Check out the repository
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKER_USER }}
          password: ${{ secrets.DOCKER_PAT }}

      - name: Build the image
        uses: docker/build-push-action@v6
        with:
          context: .
          load: true
          tags: ${{ env.IMAGE_NAME }}

      - name: Evaluate DHI policies
        uses: docker/scout-action@v1.23.1
        with:
          command: policy
          image: ${{ env.IMAGE_NAME }}
          policy-bundle: dhi/policies:latest
          exit-code: true
```

`docker/login-action` 단계는 러너가 DHI 기본 이미지와 `dhi/policies` 번들을 풀할 수 있도록 Docker Hub에 인증합니다. Docker Hub 사용자 이름과 [개인 액세스 토큰](../../security/access-tokens/personal-access-tokens.md)을 `DOCKER_USER` 및 `DOCKER_PAT` 저장소 시크릿으로 저장하세요.

정책이 하나라도 충족되지 않을 때 단계를 실패시키려면 `exit-code: true`를 설정합니다. `policy-bundle` 입력에는 쉼표로 구분한 번들 목록을 지정할 수 있으며, CLI 플래그와 마찬가지로 `policy-file`, `policy-dir`, `policy-config` 입력과 함께 사용할 수 있습니다.

CI에서 정책 평가를 실행하는 자세한 방법은 [정책 평가하기](../../scout/policy/local.md#use-in-ci)를 참고하세요.
