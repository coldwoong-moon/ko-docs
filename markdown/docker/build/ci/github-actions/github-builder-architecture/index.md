<!-- 원문: https://docs.docker.com/build/ci/github-actions/github-builder-architecture/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker GitHub Builder 아키텍처

Docker GitHub Builder는 저장소의 오케스트레이션과 빌드 구현을 분리합니다. 사용하는 저장소는 언제 빌드를 실행할지, 어떤 권한과 시크릿을 부여할지, 어떤 입력을 전달할지 결정합니다. [`docker/github-builder` 저장소](https://github.com/docker/github-builder)의 재사용 가능한 워크플로는 빌드 구현 자체를 담당합니다. 이렇게 나누면 저장소의 워크플로를 짧게 유지하면서 BuildKit, 캐싱, 출처 증명, SBOM 생성, 서명, 다중 플랫폼 조립을 Docker가 유지 관리하는 하나의 경로로 모을 수 있습니다.

![호출자의 제어 항목, Builder의 책임, 출력](../../../../../../docker/build/ci/github-actions/github-builder-architecture/images/architecture-overview.png.webp)

## 핵심 아키텍처

호출자 워크플로는 [`build.yml`](../build-workflow.md) 또는 [`bake.yml`](../bake-workflow.md)을 호출합니다. [`build.yml`](../build-workflow.md)은 Dockerfile 중심 빌드의 진입점입니다. [`bake.yml`](../bake-workflow.md)은 Bake 중심 빌드의 진입점이며, 여기서는 Bake 정의가 타깃과 재정의의 단일 기준으로 유지됩니다. 두 경우 모두 트리거, 브랜치 조건, 권한, 시크릿, 타깃 선택, 메타데이터 입력, 이미지 출력과 로컬 출력 사이의 선택을 비롯한 저장소 정책은 여전히 호출자가 담당합니다.

`registry-identities` 입력은 키 없는 레지스트리 인증을 위한 비밀이 아닌 구성을 제공합니다. 별도의 작업이 이 구성을 검증합니다. 레지스트리 접근이 필요한 작업은 구성된 제공자로 인증합니다. 아이덴티티를 `registry-auths` 시크릿으로 전달한 자격 증명과 함께 사용할 수 있습니다. 지원되는 제공자와 구성은 [레지스트리 아이덴티티](https://github.com/docker/github-builder#registry-identities)를 참고하세요.

재사용 가능한 워크플로 안에서 첫 번째 단계는 빌드를 준비합니다. 들어온 입력을 검증하고, 러너 구성을 해석하고, 다중 플랫폼 요청을 플랫폼마다 작업 하나로 확장합니다. 실행 모델은 `linux/amd64`가 `ubuntu-24.04`에서, `linux/arm64`가 `ubuntu-24.04-arm`에서 실행되는 매트릭스로 생각하면 가장 이해하기 쉽습니다. 각 플랫폼 작업은 독립적으로 빌드하고, 그다음 워크플로가 결과를 호출자에게 노출되는 하나의 출력 계약으로 마무리합니다.

```yaml
requested platforms:
  linux/amd64,linux/arm64

conceptual platform jobs:
  linux/amd64 -> ubuntu-24.04
  linux/arm64 -> ubuntu-24.04-arm
```

### 러너 선택

`runner` 입력은 단일 GitHub 호스팅 Linux 러너 레이블이나 줄바꿈으로 구분한 플랫폼 매핑을 받습니다.

기본 매핑은 [러너 매핑](https://github.com/docker/github-builder#runner-mapping)을 참고하세요.

플랫폼 작업에서 러너 레이블은 단일 값으로 해석됩니다.

```yaml
runner: ubuntu-24.04
```

매핑은 `default` 러너를 정의해야 합니다. 다른 키는 플랫폼 접두사이며, 일치하는 접두사 가운데 가장 구체적인 것이 우선합니다. 예를 들어 `linux/arm`은 `linux/arm/v7` 같은 변형과 일치하지만, `linux/arm64`는 별개의 접두사입니다.

다음 예에서 `linux`는 더 긴 접두사와 일치하지 않는 Linux 플랫폼과 일치합니다. `default` 키는 일치하는 플랫폼 접두사가 없을 때의 대체값이므로 여전히 필요합니다.

```yaml
runner: |
  default=ubuntu-24.04
  linux=ubuntu-24.04
  linux/arm=ubuntu-24.04-arm
  linux/arm64=ubuntu-24.04-arm
```

재사용 가능한 워크플로에는 GitHub 호스팅 Linux 러너가 필요합니다. 레거시 값인 `auto`, `amd64`, `arm64`도 호환성을 위해 여전히 허용되지만 지원 중단 경고가 표시됩니다. 대신 명시적인 러너 레이블이나 플랫폼 매핑을 사용하세요.

## 실행 경로

![준비, 병렬 플랫폼 빌드, 마무리](../../../../../../docker/build/ci/github-actions/github-builder-architecture/images/execution-flow.png.webp)

실행 경로는 의도적으로 짧게 유지됩니다. 사용하는 저장소가 재사용 가능한 워크플로를 호출합니다. 재사용 가능한 워크플로는 빌드를 준비하고, 플랫폼별 작업을 실행하고, 결과를 마무리합니다. 이미지 출력의 경우 마무리 단계에서 레지스트리 이미지와 다중 플랫폼 매니페스트를 만듭니다. 로컬 출력의 경우 마무리 단계에서 플랫폼별 파일을 병합하고, 병합된 결과를 GitHub 아티팩트로 업로드할 수 있습니다. 호출자는 Buildx, BuildKit, 캐싱, 매니페스트 조립이 어떻게 연결되어 있는지 재구성할 필요가 없습니다.

## 재사용 가능한 두 가지 진입점

빌드가 이미 Dockerfile 중심 워크플로로 표현되어 있다면 [`build.yml`](../build-workflow.md)이 더 적합합니다. `context`, `file`, `target`, `build-args`, `labels`, `annotations`, `platforms` 같은 개념과 자연스럽게 맞아떨어집니다. 워크플로 구현이 중앙에 모여 있다는 점을 빼면 `docker/build-push-action`과 가장 비슷하게 느껴지는 진입점입니다.

저장소가 이미 Bake를 빌드 정의로 사용한다면 [`bake.yml`](../bake-workflow.md)이 더 적합합니다. 타깃 해석, `files`, `set`, `vars`를 비롯한 Bake 모델을 유지하면서도 Docker가 유지 관리하는 같은 빌드 경로로 실행합니다. 중요한 아키텍처 세부 사항은 Bake 워크플로가 워크플로 호출마다 타깃 하나를 중심으로 동작한다는 점입니다. 덕분에 출처 증명, 다이제스트 처리, 최종 매니페스트 조립의 범위가 한 번에 빌드 단위 하나로 유지됩니다.

## 출력 모델

재사용 가능한 워크플로는 호출자에게 안정적인 출력 집합을 노출하므로, 후속 작업은 내부 작업 그래프를 이해하지 않고도 결과를 사용할 수 있습니다. 실제로 주요 값은 `digest`, `meta-json`, `artifact-name`, `output-type`, `signed`입니다. 이 계약은 승격, 게시, 후속 자동화를 러너 선택과 플랫폼별 조립의 동작 방식에서 분리해 주기 때문에 중요합니다.

## 예제

### Dockerfile 중심 이미지 빌드

다음 예는 [`build.yml`](../build-workflow.md)로 구동하는 다중 플랫폼 이미지 빌드의 형태를 보여 줍니다.

```yaml
name: ci

on:
  push:
    branches:
      - "main"
    tags:
      - "v*"
  pull_request:

permissions:
  contents: read

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: image
      push: ${{ github.event_name != 'pull_request' }}
      platforms: linux/amd64,linux/arm64
      meta-images: name/app
      meta-tags: |
        type=ref,event=branch
        type=ref,event=pr
        type=semver,pattern=문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

재사용 가능한 워크플로가 힘든 일을 떠맡기 때문에 이 호출은 짧습니다. 저장소는 언제 빌드를 실행할지와 어떤 입력을 사용할지 결정하고, 공유 구현은 Buildx 설정, BuildKit 구성, 플랫폼 분산, 메타데이터 생성, 출처 증명, SBOM 생성, 서명, 최종 매니페스트 생성을 처리합니다.

### Bake 중심 로컬 출력

다음 예는 로컬 출력을 내보내고 병합된 아티팩트를 업로드하는 Bake 호출의 형태를 보여 줍니다.

```yaml
name: ci

on:
  pull_request:

permissions:
  contents: read

jobs:
  bake:
    uses: docker/github-builder/.github/workflows/bake.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: local
      target: binaries
      artifact-upload: true
      artifact-name: bake-output
```

이 형태는 저장소가 이미 빌드 정의를 Bake에 두고 있고 그 단일 기준을 유지하고 싶을 때 유용합니다. 워크플로는 로컬 출력 동작을 Bake 실행에 주입하고, 필요하면 플랫폼별로 타깃을 실행하고, 결과를 호출자에게 노출되는 하나의 아티팩트로 병합합니다.

## 이 아키텍처가 효과적인 이유

### 성능

성능상의 이점은 네이티브 플랫폼 분산, 공유 BuildKit 구성, 중앙 집중식 캐시 처리에서 나옵니다. 모든 아키텍처를 빌드 머신 하나에 몰지 않고 다중 플랫폼 작업을 해당하는 GitHub 호스팅 러너에 분산할 수 있습니다. 그러면 에뮬레이션 부담이 줄고, 크로스 플랫폼 빌드의 임계 경로가 짧아지며, 사용하는 모든 저장소가 똑같이 최적화된 빌드 기준을 갖게 됩니다.

### 보안

보안 모델은 빌드 구현을 각 사용 저장소의 임시방편식 작업 단계가 아니라 Docker가 유지 관리하는 재사용 가능한 워크플로에 두는 데서 나옵니다. 권한과 시크릿은 여전히 호출자가 제어하지만, 빌드 로직 자체는 중앙에서 검토되고 버전이 관리됩니다. 이 프로젝트는 출처 증명, SBOM 생성, 서명도 핵심 관심사로 다루므로 저장소 오케스트레이션과 아티팩트 생성 사이의 신뢰 경계가 강화됩니다.

캐싱이 활성화되어 있고 `id-token: write`로 GitHub OIDC를 사용할 수 있으면 BuildKit은 내보낸 캐시 항목에 Cosign으로 서명합니다. 캐시를 가져오기 전에는 예상되는 워크플로 아이덴티티와 소스 저장소 정책에 따라 서명을 확인합니다. 캐시 서명은 출력 서명을 제어하는 `sign` 입력과 별개입니다. [서명된 GitHub Actions 캐시](https://github.com/docker/github-builder#signed-github-actions-cache)를 참고하세요.

선택적 입력인 `buildkit-proxy-network`는 Dockerfile `RUN` 명령어의 네트워크 접근을 BuildKit의 HTTP(S) 프록시로 라우팅합니다. 성공한 GET 응답은 출처 증명의 빌드 자료(material)가 될 수 있습니다. 이 모드는 네트워크 프로토콜을 제한하고 프록시 구성을 바꿉니다. 활성화하기 전에 [BuildKit 프록시 네트워크](https://github.com/docker/github-builder#buildkit-proxy-network)를 참고하세요.

### 격리와 신뢰성

신뢰성은 관심사의 분리에서 나옵니다. 사용하는 저장소는 빌드를 오케스트레이션합니다. 재사용 가능한 워크플로는 빌드를 실행합니다. 그러면 CI 드리프트가 줄고, 저장소에서 반복되는 연결 코드가 없어지며, 호출자에게는 커다란 사용자 지정 작업 정의 대신 안정적인 계약이 보이므로 결과를 이해하기가 더 쉬워집니다.
