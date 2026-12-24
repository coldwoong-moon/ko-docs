<!-- 원문: https://docs.docker.com/build/cache/backends/inline/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인라인 캐시

`inline` 캐시 스토리지 백엔드는 외부 캐시를 얻는 가장 간단한 방법이며, 이미 이미지를 빌드하고 푸시하고 있다면 쉽게 시작할 수 있습니다.

인라인 캐시의 단점은 다른 드라이버만큼 다단계 빌드에서 잘 확장되지 않는다는 것입니다. 또한 출력 아티팩트와 캐시 출력을 분리하지 않습니다. 즉 특히 복잡한 빌드 흐름을 사용하거나 이미지를 레지스트리로 직접 내보내지 않는다면 [registry](registry.md) 캐시를 고려하는 것이 좋을 수 있습니다.

## 개요

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=inline \
  --cache-from type=registry,ref=<registry>/<image> .
```

`inline` 캐시에는 추가로 지원되는 매개변수가 없습니다.

`inline` 스토리지를 사용해 캐시를 내보내려면 `--cache-to` 옵션에 `type=inline`을 전달합니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=inline .
```

또는 `--cache-to` 플래그 대신 빌드 인수 `BUILDKIT_INLINE_CACHE=1`을 설정해 인라인 캐시를 내보낼 수도 있습니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --build-arg BUILDKIT_INLINE_CACHE=1 .
```

이후 빌드에서 결과 캐시를 가져오려면 `--cache-from`에 `type=registry`를 전달합니다. 그러면 지정한 레지스트리의 Docker 이미지 안에서 캐시를 추출할 수 있습니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-from type=registry,ref=<registry>/<image> .
```

## 더 읽을거리

캐싱에 대한 소개는 [Docker 빌드 캐시](../index.md)를 참고하세요.

`inline` 캐시 백엔드에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit#inline-push-image-and-cache-together)를 참고하세요.
