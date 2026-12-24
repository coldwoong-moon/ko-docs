<!-- 원문: https://docs.docker.com/build/ci/github-actions/export-docker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 Docker에 내보내기

빌드 결과를 워크플로의 다른 단계에서 사용할 수 있도록 Docker 클라이언트의 `docker images`에서 볼 수 있게 하고 싶을 수 있습니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
      
      - name: Build
        uses: docker/build-push-action@v7
        with:
          load: true
          tags: myimage:latest
      
      - name: Inspect
        run: |
          docker image inspect myimage:latest
```
