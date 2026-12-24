<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/imagetools/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx imagetools create

| 설명 | 소스 이미지를 기반으로 새 이미지 생성 |
| - | - |
| **사용법** | `docker buildx imagetools create [OPTIONS] [SOURCE...]` |

## 설명

소스 매니페스트를 기반으로 새 매니페스트 목록을 생성합니다. 소스 매니페스트는 매니페스트 목록이거나 단일 플랫폼 배포 매니페스트일 수 있으며, 새 매니페스트가 생성되는 레지스트리에 이미 존재해야 합니다.

소스를 하나만 지정하고 그 소스가 매니페스트 목록이나 이미지 인덱스이면 create는 그대로 복사합니다. 소스를 하나 지정했는데 그 소스가 목록이나 인덱스가 *아니면* 출력은 매니페스트 목록이 됩니다. 다만 `--prefer-index=false`로 이 동작을 비활성화할 수 있으며, 이 경우 출력에서 소스 매니페스트 형식을 유지하려고 시도합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--annotation`](#annotation) |  | 이미지에 어노테이션 추가 |
| [`--append`](#append) |  | 기존 매니페스트에 추가 |
| [`--dry-run`](#dry-run) |  | 푸시하는 대신 최종 이미지 표시 |
| [`-f, --file`](#file) |  | 파일에서 소스 디스크립터 읽기 |
| [`--metadata-file`](#metadata-file) |  | 생성 결과 메타데이터를 파일에 쓰기 |
| `-p, --platform` |  | 대상 이미지의 지정한 플랫폼 필터링 |
| `--prefer-index` | `true` | 소스를 하나만 지정한 경우, 그대로 복사하는 대신 이미지 인덱스나 매니페스트 목록 출력을 우선 |
| `--progress` | `auto` | 진행 상황 출력 유형 설정(`auto`, `none`, `plain`, `rawjson`, `tty`). 컨테이너 출력을 표시하려면 plain 사용 |
| [`-t, --tag`](#tag) |  | 새 이미지의 참조 설정 |

## 예제

### 이미지에 어노테이션 추가(--annotation) {#annotation}

`--annotation` 플래그를 사용하면 새 이미지를 만들 때 이미지 인덱스와 매니페스트 디스크립터에 어노테이션을 추가할 수 있습니다. 유형 접두사가 없는 어노테이션은 이미지 인덱스에 추가됩니다.

다음 명령은 이미지 인덱스에 `org.opencontainers.image.authors` 어노테이션이 있는 `foo/bar:latest` 이미지를 만듭니다.

```console
$ docker buildx imagetools create \
  --annotation "index:org.opencontainers.image.authors=dvdksn" \
  --tag foo/bar:latest \
  foo/bar:alpha foo/bar:beta foo/bar:gamma
```

!!! note "Note"

    `imagetools create` 명령은 다음 유형 접두사를 사용하여 이미지 인덱스와 디스크립터에 어노테이션을 추가하는 것을 지원합니다.

    - `index:`
    - `manifest-descriptor:`

    매니페스트나 OCI 레이아웃에 어노테이션을 추가하는 것은 지원하지 않습니다. 또한 어노테이션을 사용하려면 출력이 OCI 이미지 인덱스 미디어 유형을 사용해야 하며, 소스가 Docker 매니페스트 목록을 생성하는 경우에는 지원되지 않습니다. BuildKit v0.31 이상은 기본적으로 OCI 미디어 유형을 사용합니다. 이전 버전은 증명을 내보낼 때는 OCI 미디어 유형을, 그 외에는 Docker 미디어 유형을 사용합니다. OCI 미디어 유형을 명시적으로 생성하려면 `oci-mediatypes=true` 출력 옵션을 사용합니다.

어노테이션에 대한 자세한 내용은 [어노테이션](../../../../../build/metadata/annotations.md)을 참고하세요.

### 기존 매니페스트 목록에 새 소스 추가(--append) {#append}

대상의 기존 매니페스트 목록에 새 소스를 추가하려면 `--append` 플래그를 사용합니다.

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](../index.md#builder)와 같습니다.

### 푸시하는 대신 최종 이미지 표시(--dry-run) {#dry-run}

이미지를 푸시하지 않고 표시만 하려면 `--dry-run` 플래그를 사용합니다.

### 파일에서 소스 디스크립터 읽기(-f, --file) {#file}

```text
-f FILE or --file FILE
```

파일에서 소스를 읽습니다. 소스는 매니페스트 다이제스트, 매니페스트 참조 또는 OCI 디스크립터 객체의 JSON일 수 있습니다.

어노테이션이나 `os.version`, `os.features` 같은 추가 플랫폼 속성을 정의하려면 JSON으로 인코딩된 OCI 디스크립터 객체에 추가해야 합니다.

```console
$ docker buildx imagetools inspect --raw alpine | jq '.manifests[0] | .platform."os.version"="10.1"' > descr.json
$ docker buildx imagetools create -f descr.json myuser/image
```

레지스트리에 기존 디스크립터가 있으면 파일의 디스크립터가 이와 병합됩니다.

디스크립터에서 지원되는 필드는 [OCI 사양](https://github.com/opencontainers/image-spec/blob/master/descriptor.md#properties)에 정의되어 있습니다.

### 생성 결과 메타데이터를 파일에 쓰기(--metadata-file) {#metadata-file}

이미지 다이제스트와 같은 메타데이터를 출력하려면 `--metadata-file` 플래그를 전달합니다. 메타데이터는 지정한 파일에 JSON 객체로 기록됩니다. 지정한 파일의 디렉터리는 이미 존재하고 쓰기 가능해야 합니다.

```console
$ docker buildx imagetools create -t user/app:latest -f image1 -f image2 --metadata-file metadata.json
$ cat metadata.json
```

```json
{
  "containerimage.descriptor": {
    "mediaType": "application/vnd.oci.image.index.v1+json",
    "digest": "sha256:19ffeab6f8bc9293ac2c3fdf94ebe28396254c993aea0b5a542cfb02e0883fa3",
    "size": 4654
  },
  "image.name": "docker.io/user/app"
}
```

### 새 이미지의 참조 설정(-t, --tag) {#tag}

```text
-t IMAGE or --tag IMAGE
```

생성할 이미지의 이름을 설정하려면 `-t` 또는 `--tag` 플래그를 사용합니다.

```console
$ docker buildx imagetools create --dry-run alpine@sha256:5c40b3c27b9f13c873fefb2139765c56ce97fd50230f1f2d5c91e55dec171907 sha256:c4ba6347b0e4258ce6a6de2401619316f982b7bcc529f73d2a410d0097730204
$ docker buildx imagetools create -t tonistiigi/myapp -f image1 -f image2
```
