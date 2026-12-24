<!-- 원문: https://docs.docker.com/build/cache/backends/registry/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레지스트리 캐시

`registry` 캐시 스토리지는 `inline` 캐시의 확장으로 생각할 수 있습니다. `inline` 캐시와 달리 `registry` 캐시는 이미지와 완전히 분리되어 있어 더 유연하게 사용할 수 있습니다. `registry` 기반 캐시는 인라인 캐시가 할 수 있는 모든 것과 그 이상을 할 수 있습니다.

- 캐시와 결과 이미지 아티팩트를 분리할 수 있으므로 캐시를 포함하지 않고 최종 이미지를 배포할 수 있습니다.
- 최종 단계만이 아니라 `max` 모드에서 다단계 빌드를 효율적으로 캐시할 수 있습니다.
- `image` 익스포터뿐 아니라 다른 익스포터와도 동작하므로 더 유연합니다.

이 캐시 스토리지 백엔드는 [containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)가 활성화된 경우에만 기본 `docker` 드라이버에서 동작합니다. containerd 이미지 저장소가 활성화되어 있지 않으면 다른 드라이버를 사용하세요. 자세한 내용은 [빌드 드라이버](../../builders/drivers/index.md)를 참고하세요.

## 개요

더 단순한 `inline` 캐시와 달리 `registry` 캐시는 여러 구성 매개변수를 지원합니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>[,parameters...] \
  --cache-from type=registry,ref=<registry>/<cache-image> .
```

다음 표는 `--cache-to`와 `--cache-from`에 전달할 수 있는 CSV 매개변수를 설명합니다.

| 이름                | 옵션                    | 유형                    | 기본값  | 설명 |
|---------------------|-------------------------|-------------------------|---------|------|
| `ref`               | `cache-to`,`cache-from` | String                  |         | 가져올 캐시 이미지의 전체 이름입니다. |
| `mode`              | `cache-to`              | `min`,`max`             | `min`   | 내보낼 캐시 레이어입니다. [캐시 모드][1]를 참고하세요. |
| `oci-mediatypes`    | `cache-to`              | `true`,`false`          | `true`  | 내보낸 매니페스트에 OCI 미디어 유형을 사용합니다. [OCI 미디어 유형][2]을 참고하세요. |
| `image-manifest`    | `cache-to`              | `true`,`false`          | `true`  | OCI 미디어 유형을 사용할 때 캐시 이미지의 이미지 인덱스 대신 이미지 매니페스트를 생성합니다. [OCI 미디어 유형][2]을 참고하세요. |
| `compression`       | `cache-to`              | `gzip`,`estargz`,`zstd` | `gzip`  | 압축 유형입니다. [캐시 압축][3]을 참고하세요. |
| `compression-level` | `cache-to`              | `0..22`                 |         | 압축 수준입니다. [캐시 압축][3]을 참고하세요. |
| `force-compression` | `cache-to`              | `true`,`false`          | `false` | 압축을 강제로 적용합니다. [캐시 압축][3]을 참고하세요. |
| `ignore-error`      | `cache-to`              | Boolean                 | `false` | 캐시 내보내기 실패로 인한 오류를 무시합니다. |

[1]: index.md#cache-mode
[2]: index.md#oci-media-types
[3]: index.md#cache-compression

이미지를 푸시하는 대상 위치와 같지만 않으면 `ref`에 유효한 값을 무엇이든 선택할 수 있습니다. 서로 다른 태그(예: `foo/bar:latest`와 `foo/bar:build-cache`), 별도의 이미지 이름(예: `foo/bar`와 `foo/bar-cache`), 심지어 다른 저장소(예: `docker.io/foo/bar`와 `ghcr.io/foo/bar`)를 선택할 수 있습니다. 이미지와 캐시 이미지를 분리하는 전략은 직접 결정하면 됩니다.

`--cache-from` 대상이 없으면 캐시 가져오기 단계는 실패하지만 빌드는 계속됩니다.

## 더 읽을거리

캐싱에 대한 소개는 [Docker 빌드 캐시](../index.md)를 참고하세요.

`registry` 캐시 백엔드에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit#registry-push-image-and-cache-separately)를 참고하세요.
