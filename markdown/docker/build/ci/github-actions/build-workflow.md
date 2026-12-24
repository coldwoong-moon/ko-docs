<!-- 원문: https://docs.docker.com/build/ci/github-actions/build-workflow/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker GitHub Builder로 빌드하기

[`build.yml` 재사용 가능한 워크플로](https://github.com/docker/github-builder?tab=readme-ov-file#build-reusable-workflow)는 Dockerfile로 빌드하며, 많은 저장소가 직접 연결해 구성하는 핵심 작업을 하나로 묶습니다. 이 페이지에서는 저장소마다 작업 구조를 다시 만들지 않고 워크플로를 호출하고, [다중 플랫폼 이미지](../../building/multi-platform.md)를 게시하고, 로컬 빌드 아티팩트를 내보내는 방법을 보여 줍니다.

## 이미지 빌드하고 푸시하기

다음 워크플로는 저장소의 Dockerfile로 빌드하고, 브랜치와 태그 이벤트에서 푸시하며, 메타데이터 입력을 사용해 태그를 생성합니다.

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
      contents: read # to fetch the repository content
      id-token: write # for signing attestation(s) with GitHub OIDC Token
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

`output: image`를 설정하면 `meta-images`가 필수입니다. 워크플로가 이 입력으로 이미지 이름과 [매니페스트 태그](manage-tags-labels.md)를 만들기 때문입니다. `distribute: true`가 기본값이므로 다중 플랫폼 빌드는 전체 빌드를 머신 하나에 몰지 않고 네이티브 GitHub 호스팅 러너로 분산될 수 있습니다. 기본 `runner` 매핑은 [러너 매핑](https://github.com/docker/github-builder#runner-mapping)을 참고하세요. 이 매핑을 바꾸려면 [러너 선택](github-builder-architecture/index.md#runner-selection)을 참고하세요. `sign: auto`도 기본값이며, 이미지를 푸시할 때 워크플로가 [증명 매니페스트](attestations.md)에 서명한다는 뜻입니다.

## 로컬 출력을 아티팩트로 내보내기

같은 워크플로로 이미지를 게시하는 대신 파일을 내보낼 수 있습니다. 컴파일된 애셋, 압축을 푼 루트 파일 시스템 또는 그 밖의 local 익스포터 결과가 CI의 일부로 필요할 때 유용합니다.

```yaml
name: ci

on:
  pull_request:

permissions:
  contents: read

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read # to fetch the repository content
      id-token: write # for signing attestation(s) with GitHub OIDC Token
    with:
      output: local
      artifact-upload: true
      artifact-name: build-output
      platforms: linux/amd64,linux/arm64
```

`output: local`을 사용하면 워크플로가 파일을 러너 파일 시스템으로 내보내고 마무리 단계에서 플랫폼별 아티팩트를 병합합니다. `artifact-upload: true`를 설정하면 병합된 결과가 GitHub 아티팩트로 업로드되고, `sign: auto`가 업로드된 아티팩트에 서명합니다. 로컬 출력에서는 `push`가 무시되므로 이 형태에는 레지스트리가 필요하지 않습니다.

## 캐시, Dockerfile 입력, 메타데이터 레이블 추가하기

같은 작업 호출에서 Dockerfile 빌드를 조정할 수 있습니다. 다음 예는 사용자 지정 Dockerfile 경로, 타깃 스테이지, GitHub Actions 캐시, 메타데이터 레이블을 설정합니다.

```yaml
name: ci

on:
  push:
    branches:
      - "main"

permissions:
  contents: read

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read # to fetch the repository content
      id-token: write # for signing attestation(s) with GitHub OIDC Token
    with:
      output: image
      push: true
      context: .
      file: ./docker/Dockerfile
      target: runtime
      build-args: |
        NODE_ENV=production
        VERSION=${{ github.sha }}
      cache: true
      cache-scope: myapp
      meta-images: name/app
      meta-tags: |
        type=sha
      set-meta-labels: true
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

이것은 Dockerfile 빌드이므로 입력이 `docker/build-push-action`과 거의 그대로 대응합니다. 차이점은 재사용 가능한 워크플로가 Buildx 설정, [BuildKit](../../buildkit/index.md) 구성, [SLSA 출처 증명](../../metadata/attestations/slsa-provenance.md) 모드, [GitHub Actions 캐시 백엔드](../../cache/backends/gha.md) 연결, 서명, 매니페스트 생성을 담당한다는 것입니다. 메타데이터나 플랫폼 분산에 대한 배경 지식이 더 필요하면 [태그와 레이블 관리](manage-tags-labels.md)와 [다중 플랫폼 이미지](multi-platform.md)를 참고하세요.
