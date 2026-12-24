<!-- 원문: https://docs.docker.com/build/metadata/annotations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 애너테이션

애너테이션은 이미지를 설명하는 메타데이터를 제공합니다. 애너테이션을 사용해 임의의 정보를 기록하고 이미지에 첨부하면, 사용자와 도구가 이미지의 출처, 내용, 사용 방법을 이해하는 데 도움이 됩니다.

애너테이션은 [레이블][labels]과 비슷하며 어떤 면에서는 겹칩니다. 둘 다 자원에 메타데이터를 첨부한다는 같은 목적을 가집니다. 일반적인 원칙으로 애너테이션과 레이블의 차이를 다음과 같이 생각할 수 있습니다.

- 애너테이션은 [매니페스트][manifests], [인덱스][indexes], [디스크립터][ref-descriptors] 같은 OCI 이미지 구성 요소를 설명합니다.
- 레이블은 이미지, 컨테이너, 네트워크, 볼륨 같은 Docker 자원을 설명합니다.

OCI 이미지 [명세][specification]는 애너테이션의 형식과 미리 정의된 애너테이션 키 집합을 정의합니다. 지정된 표준을 준수하면 Docker Scout 같은 도구가 이미지에 대한 메타데이터를 자동으로 일관되게 표시할 수 있습니다.

애너테이션을 [증명][attestations]과 혼동해서는 안 됩니다.

- 증명에는 이미지가 어떻게 빌드되었고 무엇을 포함하는지에 대한 정보가 들어 있습니다. 증명은 이미지 인덱스에 별도의 매니페스트로 첨부됩니다. 증명은 Open Container Initiative에서 표준화하지 않았습니다.
- 애너테이션에는 이미지에 대한 임의의 메타데이터가 들어 있습니다. 애너테이션은 이미지 [구성][config]에 레이블로, 또는 이미지 인덱스나 매니페스트에 속성으로 첨부됩니다.

## 애너테이션 추가하기

빌드 시점에, 또는 이미지 매니페스트나 인덱스를 만들 때 이미지에 애너테이션을 추가할 수 있습니다.

!!! note "Note"

    Docker Engine 이미지 저장소는 애너테이션이 있는 이미지를 로드하는 것을 지원하지 않습니다. 애너테이션을 포함해 빌드하려면 `--push` CLI 플래그나 [registry 익스포터](../exporters/image-registry.md)를 사용해 이미지를 레지스트리로 직접 푸시하세요.

명령줄에서 애너테이션을 지정하려면 `docker build` 명령에 `--annotation` 플래그를 사용합니다.

```console
$ docker build --push --annotation "foo=bar" .
```

[Bake](../bake/index.md)를 사용한다면 `annotations` 속성을 사용해 해당 타깃의 애너테이션을 지정할 수 있습니다.

```hcl
target "default" {
  output = ["type=registry"]
  annotations = ["foo=bar"]
}
```

GitHub Actions로 빌드한 이미지에 애너테이션을 추가하는 예는 [GitHub Actions로 이미지 애너테이션 추가하기](../ci/github-actions/annotations.md)를 참고하세요.

`docker buildx imagetools create`를 사용해 만든 이미지에 애너테이션을 추가할 수도 있습니다. 이 명령은 인덱스나 매니페스트 디스크립터에 애너테이션을 추가하는 것만 지원합니다. [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/imagetools/create/#annotation)를 참고하세요.

## 애너테이션 검사하기

**이미지 인덱스**의 애너테이션을 보려면 `docker buildx imagetools inspect` 명령을 사용합니다. 인덱스와 인덱스에 들어 있는 디스크립터(매니페스트에 대한 참조)의 모든 애너테이션이 표시됩니다. 다음 예는 디스크립터의 `org.opencontainers.image.documentation` 애너테이션과 인덱스의 `org.opencontainers.image.authors` 애너테이션을 보여 줍니다.

```console hl_lines="10-12 19-21"
$ docker buildx imagetools inspect <IMAGE> --raw
{
  "schemaVersion": 2,
  "mediaType": "application/vnd.oci.image.index.v1+json",
  "manifests": [
    {
      "mediaType": "application/vnd.oci.image.manifest.v1+json",
      "digest": "sha256:d20246ef744b1d05a1dd69d0b3fa907db007c07f79fe3e68c17223439be9fefb",
      "size": 911,
      "annotations": {
        "org.opencontainers.image.documentation": "https://foo.example/docs",
      },
      "platform": {
        "architecture": "amd64",
        "os": "linux"
      }
    },
  ],
  "annotations": {
    "org.opencontainers.image.authors": "dvdksn"
  }
}
```

매니페스트의 애너테이션을 검사하려면 `docker buildx imagetools inspect` 명령을 사용하고 `<IMAGE>@<DIGEST>`를 지정합니다. 여기서 `<DIGEST>`는 매니페스트의 다이제스트입니다.

```console hl_lines="22-25"
$ docker buildx imagetools inspect <IMAGE>@sha256:d20246ef744b1d05a1dd69d0b3fa907db007c07f79fe3e68c17223439be9fefb --raw
{
  "schemaVersion": 2,
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
  "config": {
    "mediaType": "application/vnd.oci.image.config.v1+json",
    "digest": "sha256:4368b6959a78b412efa083c5506c4887e251f1484ccc9f0af5c406d8f76ece1d",
    "size": 850
  },
  "layers": [
    {
      "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
      "digest": "sha256:2c03dbb20264f09924f9eab176da44e5421e74a78b09531d3c63448a7baa7c59",
      "size": 3333033
    },
    {
      "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
      "digest": "sha256:4923ad480d60a548e9b334ca492fa547a3ce8879676685b6718b085de5aaf142",
      "size": 61887305
    }
  ],
  "annotations": {
    "index,manifest:org.opencontainers.image.vendor": "foocorp",
    "org.opencontainers.image.source": "https://git.example/foo.git",
  }
}
```

## 애너테이션 수준 지정하기

기본적으로 애너테이션은 이미지 매니페스트에 추가됩니다. 애너테이션 문자열 앞에 특별한 유형 선언을 붙여 애너테이션을 첨부할 수준(OCI 이미지 구성 요소)을 지정할 수 있습니다.

```console
$ docker build --annotation "<TYPE>:<KEY>=<VALUE>" .
```

지원하는 유형은 다음과 같습니다.

- `manifest`: 매니페스트에 애너테이션을 답니다.
- `index`: 루트 인덱스에 애너테이션을 답니다.
- `manifest-descriptor`: 인덱스의 매니페스트 디스크립터에 애너테이션을 답니다.
- `index-descriptor`: 이미지 레이아웃의 인덱스 디스크립터에 애너테이션을 답니다.

예를 들어 이미지 인덱스에 `foo=bar` 애너테이션을 첨부한 이미지를 빌드하려면 다음과 같이 합니다.

```console
$ docker build --tag <IMAGE> --push --annotation "index:foo=bar" .
```

빌드는 지정한 구성 요소를 만들어야 하며, 그렇지 않으면 빌드가 실패한다는 점에 유의하세요. 예를 들어 다음은 `docker` 익스포터가 인덱스를 만들지 않으므로 동작하지 않습니다.

```console
$ docker build --output type=docker --annotation "index:foo=bar" .
```

마찬가지로 다음 예도 동작하지 않습니다. 출처 증명을 명시적으로 비활성화한 경우 등 일부 상황에서 Buildx가 기본적으로 `docker` 출력을 만들기 때문입니다.

```console
$ docker build --provenance=false --annotation "index:foo=bar" .
```

쉼표로 구분해 유형을 지정하면 둘 이상의 수준에 애너테이션을 추가할 수 있습니다. 다음 예는 이미지 인덱스와 이미지 매니페스트 모두에 `foo=bar` 애너테이션이 있는 이미지를 만듭니다.

```console
$ docker build --tag <IMAGE> --push --annotation "index,manifest:foo=bar" .
```

특정 OS와 아키텍처에 일치하는 구성 요소에만 애너테이션을 달려면 유형 접두사의 대괄호 안에 플랫폼 한정자를 지정할 수도 있습니다. 다음 예는 `linux/amd64` 매니페스트에만 `foo=bar` 애너테이션을 추가합니다.

```console
$ docker build --tag <IMAGE> --push --annotation "manifest[linux/amd64]:foo=bar" .
```

## 관련 정보

관련 문서는 다음과 같습니다.

- [GitHub Actions로 이미지 애너테이션 추가하기](../ci/github-actions/annotations.md)
- [애너테이션 OCI 명세][specification]

참고 정보는 다음과 같습니다.

- [`docker buildx build --annotation`](https://docs.docker.com/reference/cli/docker/buildx/build/#annotation)
- [Bake 파일 레퍼런스: `annotations`](../bake/reference.md#targetannotations)
- [`docker buildx imagetools create --annotation`](https://docs.docker.com/reference/cli/docker/buildx/imagetools/create/#annotation)

[specification]: <https://github.com/opencontainers/image-spec/blob/main/annotations.md>
[attestations]: attestations/index.md
[config]: <https://github.com/opencontainers/image-spec/blob/main/config.md>
[ref-descriptors]: <https://github.com/opencontainers/image-spec/blob/main/descriptor.md>
[indexes]: <https://github.com/opencontainers/image-spec/blob/main/image-index.md>
[labels]: ../../engine/manage-resources/labels.md
[manifests]: <https://github.com/opencontainers/image-spec/blob/main/manifest.md>
