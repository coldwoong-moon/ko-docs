<!-- 원문: https://docs.docker.com/build/cache/backends/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 캐시 스토리지 백엔드

빠른 빌드를 위해 BuildKit은 빌드 결과를 자체 내부 캐시에 자동으로 캐시합니다. 또한 BuildKit은 빌드 캐시를 외부 위치로 내보내는 것도 지원하므로 이후 빌드에서 가져올 수 있습니다.

외부 캐시는 CI/CD 빌드 환경에서 거의 필수적입니다. 이런 환경은 일반적으로 실행 간에 영속성이 거의 또는 전혀 없지만, 이미지 빌드의 실행 시간을 가능한 한 짧게 유지하는 것이 여전히 중요합니다.

기본 `docker` 드라이버는 `inline`, `local`, `registry`, `gha` 캐시 백엔드를 지원하지만, [containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)를 활성화한 경우에만 지원합니다. 다른 캐시 백엔드를 사용하려면 다른 [드라이버](../../builders/drivers/index.md)를 선택해야 합니다.

!!! warning "Warning"

    빌드 과정에서 시크릿이나 자격 증명을 사용한다면 전용 [`--secret` 옵션](https://docs.docker.com/reference/cli/docker/buildx/build/#secret)으로 다루도록 하세요. `COPY`나 `ARG`를 사용해 시크릿을 수동으로 관리하면 자격 증명이 유출될 수 있습니다.

## 백엔드

Buildx는 다음 캐시 스토리지 백엔드를 지원합니다.

- `inline`: 빌드 캐시를 이미지에 포함합니다.

    인라인 캐시는 주 출력 결과와 같은 위치로 푸시됩니다. [`image` 익스포터](../../exporters/image-registry.md)에서만 동작합니다.

- `registry`: 빌드 캐시를 별도의 이미지에 포함하고 주 출력과 분리된 전용 위치로 푸시합니다.

- `local`: 빌드 캐시를 파일 시스템의 로컬 디렉터리에 씁니다.

- `gha`: 빌드 캐시를 [GitHub Actions 캐시](https://docs.github.com/en/rest/actions/cache)에 업로드합니다(베타).

- `s3`: 빌드 캐시를 [AWS S3 버킷](https://aws.amazon.com/s3/)에 업로드합니다(실험적).

- `azblob`: 빌드 캐시를 [Azure Blob Storage](https://azure.microsoft.com/en-us/services/storage/blobs/)에 업로드합니다(실험적).

## 명령 문법

캐시 백엔드를 사용하려면 먼저 빌드할 때 [`--cache-to` 옵션](https://docs.docker.com/reference/cli/docker/buildx/build/#cache-to)으로 지정해 원하는 스토리지 백엔드로 캐시를 내보내야 합니다. 그런 다음 [`--cache-from` 옵션](https://docs.docker.com/reference/cli/docker/buildx/build/#cache-from)을 사용해 스토리지 백엔드에서 현재 빌드로 캐시를 가져옵니다. (항상 활성화되어 있는) 로컬 BuildKit 캐시와 달리 모든 캐시 스토리지 백엔드는 명시적으로 내보내고 명시적으로 가져와야 합니다.

다음은 `registry` 백엔드로 캐시를 가져오고 내보내는 `buildx` 명령의 예입니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>[,parameters...] \
  --cache-from type=registry,ref=<registry>/<cache-image>[,parameters...] .
```

!!! warning "Warning"

    일반적으로 각 캐시는 어떤 위치에 씁니다. 이전에 캐시된 데이터를 덮어쓰지 않고 같은 위치에 두 번 쓸 수는 없습니다. 범위가 지정된 여러 캐시(예: Git 브랜치별 캐시)를 유지하려면 내보내는 캐시에 서로 다른 위치를 사용하세요.

## 여러 캐시

BuildKit은 여러 캐시 익스포터를 지원하므로 둘 이상의 대상으로 캐시를 푸시할 수 있습니다. 원하는 만큼 많은 원격 캐시에서 가져올 수도 있습니다. 예를 들어 현재 브랜치와 main 브랜치의 캐시를 모두 사용하는 것이 일반적인 패턴입니다. 다음 예는 레지스트리 캐시 백엔드를 사용해 여러 위치에서 캐시를 가져오는 방법을 보여 줍니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>:<branch> \
  --cache-from type=registry,ref=<registry>/<cache-image>:<branch> \
  --cache-from type=registry,ref=<registry>/<cache-image>:main .
```

## 구성 옵션

이 절에서는 캐시 내보내기를 생성할 때 사용할 수 있는 몇 가지 구성 옵션을 설명합니다. 여기서 설명하는 옵션은 둘 이상의 백엔드 유형에 공통됩니다. 이 외에도 백엔드 유형마다 특정 매개변수를 지원합니다. 어떤 구성 매개변수가 적용되는지에 대한 자세한 내용은 각 백엔드 유형의 상세 페이지를 참고하세요.

여기서 설명하는 공통 매개변수는 다음과 같습니다.

- [캐시 모드](#cache-mode)
- [캐시 압축](#cache-compression)
- [OCI 미디어 유형](#oci-media-types)

### 캐시 모드

캐시 출력을 생성할 때 `--cache-to` 인수는 내보내는 캐시에 어떤 레이어를 포함할지 정의하는 `mode` 옵션을 받습니다. `inline` 캐시를 제외한 모든 캐시 백엔드가 이를 지원합니다.

모드는 `mode=min`이나 `mode=max` 두 옵션 가운데 하나로 설정할 수 있습니다. 예를 들어 레지스트리 백엔드에서 `mode=max`로 캐시를 빌드하려면 다음과 같이 합니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>,mode=max \
  --cache-from type=registry,ref=<registry>/<cache-image> .
```

이 옵션은 `--cache-to`를 사용해 캐시를 내보낼 때만 설정합니다. 캐시를 가져올 때(`--cache-from`)는 관련 매개변수가 자동으로 감지됩니다.

`min` 캐시 모드(기본값)에서는 결과 이미지로 내보내는 레이어만 캐시되고, `max` 캐시 모드에서는 중간 단계의 레이어까지 모든 레이어가 캐시됩니다.

`min` 캐시는 일반적으로 더 작지만(가져오기/내보내기 시간이 빨라지고 스토리지 비용이 줄어듭니다), `max` 캐시는 캐시 적중이 더 많을 가능성이 높습니다. 빌드의 복잡도와 위치에 따라 두 매개변수를 모두 시험해 가장 좋은 결과를 찾아야 합니다.

### 캐시 압축

캐시 압축 옵션은 [익스포터 압축 옵션](../../exporters/index.md#compression)과 같습니다. `local`, `registry`, `s3` 캐시 백엔드가 이를 지원합니다. 이 옵션은 `--cache-to`에 설정하며 `--cache-from`에는 적용되지 않습니다. `inline` 캐시는 이미지 익스포터의 압축 설정을 사용합니다.

예를 들어 `registry` 캐시를 `zstd` 압축으로 압축하려면 다음과 같이 합니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>,compression=zstd \
  --cache-from type=registry,ref=<registry>/<cache-image> .
```

### OCI 미디어 유형

캐시 OCI 옵션은 [익스포터 OCI 옵션](../../exporters/index.md#oci-media-types)과 같습니다. `local`과 `registry` 캐시 백엔드가 이를 지원합니다.

예를 들어 OCI 미디어 유형 캐시를 내보내려면 `oci-mediatypes` 속성을 사용합니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>,oci-mediatypes=true \
  --cache-from type=registry,ref=<registry>/<cache-image> .
```

이 속성은 `--cache-to` 플래그에서만 의미가 있습니다. 캐시를 가져올 때 BuildKit은 사용할 올바른 미디어 유형을 자동으로 감지합니다.

기본적으로 OCI 미디어 유형은 캐시 이미지의 이미지 인덱스를 생성합니다. Amazon ECR 같은 일부 OCI 레지스트리는 이미지 인덱스 미디어 유형 `application/vnd.oci.image.index.v1+json`을 지원하지 않습니다. ECR이나 이미지 인덱스를 지원하지 않는 다른 레지스트리로 캐시 이미지를 내보낸다면, `image-manifest` 매개변수를 `true`로 설정해 캐시 이미지의 이미지 인덱스 대신 단일 이미지 매니페스트를 생성하세요.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=registry,ref=<registry>/<cache-image>,oci-mediatypes=true,image-manifest=true \
  --cache-from type=registry,ref=<registry>/<cache-image> .
```

!!! note "Note"

    BuildKit v0.21부터 `image-manifest`는 기본적으로 활성화되어 있습니다.
