<!-- 원문: https://docs.docker.com/build/ci/github-actions/bake-workflow/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker GitHub Builder로 Bake 사용하기

[`bake.yml` 재사용 가능한 워크플로](https://github.com/docker/github-builder?tab=readme-ov-file#bake-reusable-workflow)는 Dockerfile 입력 집합 대신 [Bake 정의](../../bake/index.md)로 빌드합니다. 이 페이지에서는 타깃에 대해 워크플로를 호출하는 방법, Bake 재정의와 변수를 전달하는 방법, Bake 파일이 이미 빌드의 단일 기준일 때 로컬 출력을 내보내는 방법을 보여 줍니다.

## Bake 타깃 빌드하고 푸시하기

다음 워크플로는 `docker-bake.hcl`의 `image` 타깃을 빌드하고 [메타데이터 입력](manage-tags-labels.md)으로 생성한 태그를 붙여 결과를 게시합니다.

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
  bake:
    uses: docker/github-builder/.github/workflows/bake.yml@v1
    permissions:
      contents: read # to fetch the repository content
      id-token: write # for signing attestation(s) with GitHub OIDC Token
    with:
      output: image
      push: ${{ github.event_name != 'pull_request' }}
      target: image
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

Bake 워크플로는 워크플로 호출마다 타깃 하나를 빌드합니다. [SLSA 출처 증명](attestations.md), 다이제스트 처리, 매니페스트 생성의 범위가 단일 타깃이므로 그룹과 여러 타깃 빌드는 지원되지 않습니다.

워크플로는 빌드를 시작하기 전에 정의를 검증하고, `files`에 전달한 파일에서 타깃을 해석합니다. 러너 선택에는 Build 워크플로와 같은 `runner` 입력을 사용합니다. 기본 매핑으로 충분하지 않다면 단일 GitHub 호스팅 Linux 러너 레이블이나 플랫폼 매핑을 설정하세요. 자세한 내용은 [러너 선택](github-builder-architecture/index.md#runner-selection)을 참고하세요.

## 타깃 값과 변수 재정의하기

워크플로는 빌드를 Bake에 위임하므로 타깃별 재정의에 `set`과 `vars`를 계속 사용할 수 있습니다.

```yaml
name: ci

on:
  push:
    branches:
      - "main"

permissions:
  contents: read

jobs:
  bake:
    uses: docker/github-builder/.github/workflows/bake.yml@v1
    permissions:
      contents: read # to fetch the repository content
      id-token: write # for signing attestation(s) with GitHub OIDC Token
    with:
      output: image
      push: true
      target: image
      vars: |
        IMAGE_TAG=${{ github.sha }}
      set: |
        *.args.BUILD_RUN_ID=${{ github.run_id }}
        *.platform=linux/amd64,linux/arm64
      cache: true
      cache-scope: image
      meta-images: name/app
      meta-tags: |
        type=sha
      set-meta-annotations: true
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

이 형태는 Bake 그룹, 타깃 상속, 변수 확장을 이미 사용하는 저장소에 적합합니다. 재사용 가능한 워크플로가 Buildx 설정, [GitHub Actions 캐시 내보내기](../../cache/backends/gha.md), [출처 증명 기본값](../../metadata/attestations/slsa-provenance.md), 서명 동작, 최종 다중 플랫폼 매니페스트를 처리합니다. 워크플로에 별도의 메타데이터 단계를 추가하지 않고도 메타데이터 레이블과 애너테이션을 Bake 정의에 병합할 수 있습니다.

## Bake에서 로컬 출력 내보내기

타깃이 이미지를 게시하는 대신 파일을 내보내야 한다면 워크플로 출력을 `local`로 바꾸고 아티팩트를 업로드합니다.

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
      contents: read # to fetch the repository content
      id-token: write # for signing attestation(s) with GitHub OIDC Token
    with:
      output: local
      target: binaries
      artifact-upload: true
      artifact-name: bake-output
```

`output: local`을 사용하면 워크플로가 해당하는 로컬 출력 재정의를 Bake 실행에 주입하고, 플랫폼별 빌드가 끝난 뒤 업로드된 아티팩트를 병합합니다. 일반 작업 안에서 Bake를 사용하는 패턴은 [개별 액션으로 애너테이션 추가하기](annotations.md#add-annotations-with-individual-actions)를 참고하세요. 빌드에 Bake 정의가 필요하지 않다면 대신 [build.yml](build-workflow.md)을 사용하세요.
