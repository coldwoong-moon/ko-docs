<!-- 원문: https://docs.docker.com/build/ci/github-actions/attestations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 SBOM과 출처 증명 추가하기

소프트웨어 자재 명세서(SBOM)와 출처 [증명](../../metadata/attestations/index.md)은 이미지의 내용과 이미지가 어떻게 빌드되었는지에 대한 메타데이터를 추가합니다.

## GitHub Builder로 증명 추가하기 {#add-attestations-with-builder}

[Docker GitHub Builder](build-workflow.md)는 재사용 가능한 워크플로 안에서 출처 증명과 서명을 관리합니다. 공개 저장소에는 max 수준의 출처 증명을, 비공개 저장소에는 min 수준의 출처 증명을 사용합니다. 이 수준은 호출자가 지정하는 입력이 아닙니다. 비공개 저장소의 출처 증명 수준을 재정의해야 한다면 아래의 개별 액션을 사용하세요.

SBOM을 추가하려면 `sbom: true`를 설정합니다. 기본값인 `sign: auto`에서는 GitHub Builder가 이미지를 푸시할 때 작업의 `id-token: write` 권한을 사용해 증명 매니페스트에 서명합니다.

```yaml
name: ci

on:
  push:

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: image
      push: true
      sbom: true
      meta-images: user/app
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

자격 증명에는 [빌드 시크릿](secrets.md)을 사용하세요. 빌드 인수 값은 출처 증명에 나타날 수 있으므로 시크릿을 빌드 인수로 전달하지 마세요.

## 개별 액션 사용하기

증명은 `docker/build-push-action` 버전 4 이상에서 지원됩니다.

## 기본 출처 증명

`docker/build-push-action` GitHub Action은 다음 조건에 따라 이미지에 출처 증명을 자동으로 추가합니다.

- GitHub 저장소가 공개이면 `mode=max`인 출처 증명이 이미지에 자동으로 추가됩니다.
- GitHub 저장소가 비공개이면 `mode=min`인 출처 증명이 이미지에 자동으로 추가됩니다.
- [`docker` 익스포터](../../exporters/oci-docker.md)를 사용하거나 `load: true`로 빌드 결과를 러너에 로드하면 이미지에 증명이 추가되지 않습니다. 이 출력 형식은 증명을 지원하지 않습니다.

!!! warning "Warning"

    `docker/build-push-action`을 사용해 공개 GitHub 저장소에 있는 코드의 이미지를 빌드한다면, 기본적으로 이미지에 첨부되는 출처 증명에 빌드 인수 값이 들어 있습니다. 빌드 인수를 잘못 사용해 사용자 자격 증명이나 인증 토큰 같은 시크릿을 빌드에 전달하면 그 시크릿이 출처 증명에 노출됩니다. 대신 [시크릿 마운트](https://docs.docker.com/reference/cli/docker/buildx/build/#secret)로 시크릿을 전달하도록 빌드를 리팩터링하세요. 노출되었을 수 있는 시크릿은 모두 교체하는 것도 잊지 마세요.

## max 수준의 출처 증명

max 수준의 출처 증명으로 이미지를 빌드하는 것이 좋습니다. 비공개 저장소는 기본적으로 min 수준의 출처 증명만 추가하지만, `docker/build-push-action` GitHub Action의 `provenance` 입력을 `mode=max`로 설정해 출처 증명 수준을 수동으로 재정의할 수 있습니다.

이미지에 증명을 추가하면 이미지를 러너의 로컬 이미지 저장소에 로드하는 것이 아니라 레지스트리로 직접 푸시해야 한다는 점에 유의하세요. 로컬 이미지 저장소는 증명이 있는 이미지를 로드하는 것을 지원하지 않기 때문입니다.

```yaml
name: ci

on:
  push:

env:
  IMAGE_NAME: user/app

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: ${{ env.IMAGE_NAME }}

      - name: Build and push image
        uses: docker/build-push-action@v7
        with:
          push: true
          provenance: mode=max
          tags: ${{ steps.meta.outputs.tags }}
```

## SBOM

SBOM 증명은 이미지에 자동으로 추가되지 않습니다. SBOM 증명을 추가하려면 `docker/build-push-action`의 `sbom` 입력을 true로 설정합니다.

이미지에 증명을 추가하면 이미지를 러너의 로컬 이미지 저장소에 로드하는 것이 아니라 레지스트리로 직접 푸시해야 한다는 점에 유의하세요. 로컬 이미지 저장소는 증명이 있는 이미지를 로드하는 것을 지원하지 않기 때문입니다.

```yaml
name: ci

on:
  push:

env:
  IMAGE_NAME: user/app

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: ${{ env.IMAGE_NAME }}

      - name: Build and push image
        uses: docker/build-push-action@v7
        with:
          sbom: true
          push: true
          tags: ${{ steps.meta.outputs.tags }}
```
