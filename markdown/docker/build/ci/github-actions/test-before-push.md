<!-- 원문: https://docs.docker.com/build/ci/github-actions/test-before-push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 푸시 전에 테스트하기

경우에 따라 이미지를 푸시하기 전에 예상대로 동작하는지 검증하고 싶을 수 있습니다. 다음 워크플로는 이를 위한 여러 단계를 구현합니다.

1. 이미지를 빌드하고 Docker로 내보내기
2. 이미지 테스트하기
3. 다중 플랫폼으로 이미지를 빌드하고 푸시하기

```yaml
name: ci

on:
  push:

env:
  TEST_TAG: user/app:test
  LATEST_TAG: user/app:latest

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up QEMU
        uses: docker/setup-qemu-action@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and export to Docker
        uses: docker/build-push-action@v7
        with:
          load: true
          tags: ${{ env.TEST_TAG }}

      - name: Test
        run: |
          docker run --rm ${{ env.TEST_TAG }}

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          platforms: linux/amd64,linux/arm64
          push: true
          tags: ${{ env.LATEST_TAG }}
```

!!! note "Note"

    이 워크플로에서 `linux/amd64` 이미지는 한 번만 빌드됩니다. 이미지를 한 번 빌드하고, 이후 단계는 첫 번째 `Build and push` 단계의 내부 캐시를 사용합니다. 두 번째 `Build and push` 단계는 `linux/arm64`만 빌드합니다.
