<!-- 원문: https://docs.docker.com/build/builders/drivers/docker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 드라이버

Buildx Docker 드라이버는 기본 드라이버입니다. Docker Engine에 직접 내장된 BuildKit 서버 구성 요소를 사용합니다. Docker 드라이버에는 구성이 필요하지 않습니다.

다른 드라이버와 달리 Docker 드라이버를 사용하는 빌더는 수동으로 만들 수 없습니다. Docker 컨텍스트에서 자동으로만 만들어집니다.

Docker 드라이버로 빌드한 이미지는 로컬 이미지 저장소에 자동으로 로드됩니다.

## 개요

```console
# The Docker driver is used by buildx by default
docker buildx build .
```

Docker 드라이버를 사용하는 빌더에서는 사용할 BuildKit 버전을 구성하거나 추가 BuildKit 매개변수를 전달할 수 없습니다. BuildKit 버전과 매개변수는 Docker Engine이 내부적으로 미리 설정합니다.

추가 구성과 유연성이 필요하다면 [Docker container 드라이버](docker-container.md)를 사용하는 것을 고려하세요.

## 더 읽을거리

Docker 드라이버에 대한 자세한 내용은 [buildx 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/create/#driver)를 참고하세요.
