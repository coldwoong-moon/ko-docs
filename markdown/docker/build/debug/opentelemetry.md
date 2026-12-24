<!-- 원문: https://docs.docker.com/build/debug/opentelemetry/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenTelemetry 지원

Buildx와 BuildKit은 모두 [OpenTelemetry](https://opentelemetry.io/)를 지원합니다.

트레이스를 [Jaeger](https://github.com/jaegertracing/jaeger)로 수집하려면 `driver-opt`를 사용해 `JAEGER_TRACE` 환경 변수를 수집 주소로 설정합니다.

먼저 Jaeger 컨테이너를 만듭니다.

```console
$ docker run -d --name jaeger -p "6831:6831/udp" -p "16686:16686" --restart unless-stopped jaegertracing/all-in-one
```

그런 다음 `JAEGER_TRACE` 환경 변수를 통해 Jaeger 인스턴스를 사용할 [`docker-container` 빌더를 만듭니다](../builders/drivers/docker-container.md).

```console
$ docker buildx create --use \
  --name mybuilder \
  --driver docker-container \
  --driver-opt "network=host" \
  --driver-opt "env.JAEGER_TRACE=localhost:6831"
```

[`mybuilder`](https://docs.docker.com/reference/cli/docker/buildx/inspect/)를 부팅하고 검사합니다.

```console
$ docker buildx inspect --bootstrap
```

Buildx 명령이 `http://127.0.0.1:16686/`에서 추적되어야 합니다.

![OpenTelemetry Buildx Bake](../../../../docker/build/images/opentelemetry.png.webp)
