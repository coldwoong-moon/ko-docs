<!-- 원문: https://docs.docker.com/build/builders/drivers/cloud/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cloud 드라이버

Buildx cloud 드라이버는 Docker Build Cloud의 관리형 BuildKit 인스턴스에 연결합니다. Docker가 빌더 인프라, 공유 빌드 캐시, 네이티브 `linux/amd64`와 `linux/arm64` 노드를 프로비저닝하고 유지 관리합니다.

cloud 드라이버를 사용하려면 Buildx 버전 0.37.0 이상과 Docker Build Cloud에 대한 접근 권한이 필요합니다.

## 개요

Buildx를 연결하기 전에 [Docker Build Cloud Dashboard](https://app.docker.com/build/)에서 클라우드 빌더를 만듭니다. 그런 다음 로그인하고 빌더에 연결합니다.

```console
$ docker login
$ docker buildx create --driver cloud <ORG>/<BUILDER_NAME>
```

이 명령은 클라우드 빌더를 로컬 Buildx 구성에 추가합니다. Docker Build Cloud에 빌더를 만들지는 않습니다.

서비스 전제 조건과 인증은 [Docker Build Cloud 설정](https://docs.docker.com/build-cloud/setup/)을 참고하세요. 빌드 예는 [Docker Build Cloud로 빌드하기](https://docs.docker.com/build-cloud/usage/)를 참고하세요.
