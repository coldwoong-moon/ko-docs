<!-- 원문: https://docs.docker.com/build/ci/github-actions/share-image-jobs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions에서 작업 간에 빌드한 이미지 공유하기

각 작업은 자체 러너에 격리되어 있으므로, [자체 호스팅 러너](https://docs.github.com/en/actions/hosting-your-own-runners/about-self-hosted-runners)나 [Docker Build Cloud](https://docs.docker.com/build-cloud/)를 사용하는 경우가 아니면 빌드한 이미지를 작업 간에 사용할 수 없습니다. 하지만 [actions/upload-artifact](https://github.com/actions/upload-artifact)와 [actions/download-artifact](https://github.com/actions/download-artifact) 액션을 사용해 워크플로에서 [작업 간에 데이터를 전달](https://docs.github.com/en/actions/using-workflows/storing-workflow-data-as-artifacts#passing-data-between-jobs-in-a-workflow)할 수 있습니다.

!!! note "Note"

    Docker 익스포터가 매니페스트 목록을 지원하지 않으므로 이 워크플로는 단일 플랫폼 이미지만 지원합니다. 다중 플랫폼 이미지는 레지스트리로 푸시하세요. 이후 작업이 푸시하기 전에 이미지를 다시 빌드한다면 앞선 빌드 결과를 재사용하도록 [공유 캐시 백엔드](cache.md)를 구성하세요. [GitHub Actions로 다중 플랫폼 이미지 빌드하기](multi-platform.md)도 참고하세요.

```yaml
name: ci

on:
  push:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and export
        uses: docker/build-push-action@v7
        with:
          tags: myimage:latest
          outputs: type=docker,dest=${{ runner.temp }}/myimage.tar

      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: myimage
          path: ${{ runner.temp }}/myimage.tar

  use:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Download artifact
        uses: actions/download-artifact@v4
        with:
          name: myimage
          path: ${{ runner.temp }}

      - name: Load image
        run: |
          docker load --input ${{ runner.temp }}/myimage.tar
          docker image ls -a
```
