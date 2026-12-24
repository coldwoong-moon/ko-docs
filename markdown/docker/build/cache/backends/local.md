<!-- 원문: https://docs.docker.com/build/cache/backends/local/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 캐시

`local` 캐시 저장소는 기본 디렉터리 구조로 [OCI 이미지 레이아웃](https://github.com/opencontainers/image-spec/blob/main/image-layout.md)을 사용해 파일 시스템의 디렉터리에 캐시를 파일로 저장하는 간단한 캐시 옵션입니다. 단순히 테스트하거나 공유 스토리지 솔루션을 직접 관리하는 유연성을 원한다면 로컬 캐시가 좋은 선택입니다.

이 캐시 스토리지 백엔드는 [containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)가 활성화된 경우에만 기본 `docker` 드라이버에서 동작합니다. containerd 이미지 저장소가 활성화되어 있지 않으면 다른 드라이버를 사용하세요. 자세한 내용은 [빌드 드라이버](../../builders/drivers/index.md)를 참고하세요.

## 개요

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=local,dest=path/to/local/dir[,parameters...] \
  --cache-from type=local,src=path/to/local/dir .
```

다음 표는 `--cache-to`와 `--cache-from`에 전달할 수 있는 CSV 매개변수를 설명합니다.

| 이름                | 옵션         | 유형                    | 기본값  | 설명 |
|---------------------|--------------|-------------------------|---------|------|
| `src`               | `cache-from` | String                  |         | 캐시를 가져올 로컬 디렉터리의 경로입니다. |
| `digest`            | `cache-from` | String                  |         | 가져올 매니페스트의 다이제스트입니다. [캐시 버전 관리][4]를 참고하세요. |
| `tag`               | `cache-to`,`cache-from` | String                  | `latest` | 캐시 매니페스트의 태그입니다. [캐시 버전 관리][4]를 참고하세요. |
| `dest`              | `cache-to`   | String                  |         | 캐시를 내보낼 로컬 디렉터리의 경로입니다. |
| `mode`              | `cache-to`   | `min`,`max`             | `min`   | 내보낼 캐시 레이어입니다. [캐시 모드][1]를 참고하세요. |
| `oci-mediatypes`    | `cache-to`   | `true`,`false`          | `true`  | 내보낸 매니페스트에 OCI 미디어 유형을 사용합니다. [OCI 미디어 유형][2]을 참고하세요. |
| `image-manifest`    | `cache-to`   | `true`,`false`          | `true`  | OCI 미디어 유형을 사용할 때 캐시 이미지의 이미지 인덱스 대신 이미지 매니페스트를 생성합니다. [OCI 미디어 유형][2]을 참고하세요. |
| `compression`       | `cache-to`   | `gzip`,`estargz`,`zstd` | `gzip`  | 압축 유형입니다. [캐시 압축][3]을 참고하세요. |
| `compression-level` | `cache-to`   | `0..22`                 |         | 압축 수준입니다. [캐시 압축][3]을 참고하세요. |
| `force-compression` | `cache-to`   | `true`,`false`          | `false` | 압축을 강제로 적용합니다. [캐시 압축][3]을 참고하세요. |
| `ignore-error`      | `cache-to`   | Boolean                 | `false` | 캐시 내보내기 실패로 인한 오류를 무시합니다. |
| `reset`             | `cache-to`   | `true`,`false`          | `false` | 어떤 태그도 참조하지 않는 블롭을 삭제합니다. [캐시 버전 관리][4]를 참고하세요. |

[1]: index.md#cache-mode
[2]: index.md#oci-media-types
[3]: index.md#cache-compression
[4]: #cache-versioning

`src` 캐시가 없으면 캐시 가져오기 단계는 실패하지만 빌드는 계속됩니다.

## 캐시 버전 관리

로컬 캐시 디렉터리는 OCI 이미지 레이아웃을 사용합니다. `index.json` 파일은 태그를 캐시 매니페스트와 연결하고, `blobs` 디렉터리는 매니페스트와 캐시 데이터를 저장합니다.

기본적으로 BuildKit은 `latest` 태그가 지정된 캐시를 내보내고 가져옵니다. 같은 디렉터리에 여러 캐시를 유지하려면 서로 다른 태그를 사용합니다.

```console
$ docker buildx build --cache-to type=local,dest=path/to/local/dir,tag=v1 .
$ docker buildx build --cache-to type=local,dest=path/to/local/dir,tag=v2 .
```

같은 태그로 다른 캐시를 내보내면 태그가 새 매니페스트를 참조하도록 업데이트됩니다. 다른 태그가 참조하는 매니페스트는 바뀌지 않습니다.

태그를 지정해 캐시를 가져옵니다.

```console
$ docker buildx build --cache-from type=local,src=path/to/local/dir,tag=v1 .
```

다이제스트는 정확한 캐시 매니페스트를 식별합니다. BuildKit은 빌드 출력에 내보낸 각 매니페스트의 다이제스트를 표시합니다. 특정 매니페스트가 필요하면 `tag` 대신 `digest`를 사용합니다.

```console
$ docker buildx build \
  --cache-from type=local,src=path/to/local/dir,digest=sha256:<DIGEST> .
```

`digest`와 `tag`를 모두 지정하면 BuildKit은 `digest`를 사용합니다.

기본적으로 태그를 업데이트해도 이전 매니페스트가 사용한 블롭은 삭제되지 않습니다. 이전 매니페스트는 다이제스트로 계속 사용할 수 있으므로 로컬 캐시 디렉터리는 시간이 지나면서 커집니다.

Buildx 버전 0.35.0 이상은 내보낼 때 `reset=true`를 지원하며, 이는 어떤 태그도 참조하지 않는 블롭을 삭제합니다.

```console
$ docker buildx build --cache-to type=local,dest=path/to/local/dir,reset=true .
```

다른 태그가 참조하는 블롭은 유지됩니다. 어떤 태그도 참조하지 않는 매니페스트는 삭제되므로 더 이상 다이제스트로 가져올 수 없습니다.

## 더 읽을거리

캐싱에 대한 소개는 [Docker 빌드 캐시](../index.md)를 참고하세요.

`local` 캐시 백엔드에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit#local-directory-1)를 참고하세요.
