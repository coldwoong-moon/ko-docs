<!-- 원문: https://docs.docker.com/build/cache/backends/azblob/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Azure Blob Storage 캐시

**제공 상태:** 실험적

`azblob` 캐시 저장소는 결과 빌드 캐시를 [Azure의 블롭 스토리지 서비스](https://azure.microsoft.com/en-us/services/storage/blobs/)에 업로드합니다.

이 캐시 스토리지 백엔드는 기본 `docker` 드라이버에서 지원되지 않습니다. 이 기능을 사용하려면 다른 드라이버를 사용해 새 빌더를 만드세요. 자세한 내용은 [빌드 드라이버](../../builders/drivers/index.md)를 참고하세요.

## 개요

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=azblob,name=<cache-image>[,parameters...] \
  --cache-from type=azblob,name=<cache-image>[,parameters...] .
```

다음 표는 `--cache-to`와 `--cache-from`에 전달할 수 있는 CSV 매개변수를 설명합니다.

| 이름                | 옵션                    | 유형        | 기본값  | 설명 |
| ------------------- | ----------------------- | ----------- | ------- | ---- |
| `name`              | `cache-to`,`cache-from` | String      |         | 필수입니다. 캐시 이미지의 이름입니다. |
| `account_url`       | `cache-to`,`cache-from` | String      |         | 스토리지 계정의 기본 URL입니다. |
| `secret_access_key` | `cache-to`,`cache-from` | String      |         | Blob 스토리지 계정 키입니다. [인증][1]을 참고하세요. |
| `mode`              | `cache-to`              | `min`,`max` | `min`   | 내보낼 캐시 레이어입니다. [캐시 모드][2]를 참고하세요. |
| `ignore-error`      | `cache-to`              | Boolean     | `false` | 캐시 내보내기 실패로 인한 오류를 무시합니다. |

[1]: #authentication
[2]: index.md#cache-mode

## 인증

`secret_access_key`를 지정하지 않으면 [Azure Go SDK](https://docs.microsoft.com/en-us/azure/developer/go/azure-sdk-authentication)의 방식에 따라 BuildKit 서버의 환경 변수에서 읽습니다. 환경 변수는 Buildx 클라이언트가 아니라 서버에서 읽습니다.

## 더 읽을거리

캐싱에 대한 소개는 [Docker 빌드 캐시](../index.md)를 참고하세요.

`azblob` 캐시 백엔드에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit#azure-blob-storage-cache-experimental)를 참고하세요.
