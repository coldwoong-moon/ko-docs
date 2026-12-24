<!-- 원문: https://docs.docker.com/build/exporters/image-registry/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# image와 registry 익스포터

`image` 익스포터는 빌드 결과를 컨테이너 이미지 형식으로 출력합니다. `registry` 익스포터는 동일하지만 `push=true`를 설정해 결과를 자동으로 푸시합니다.

## 개요

`image`와 `registry` 익스포터를 사용해 컨테이너 이미지를 빌드합니다.

```console
$ docker buildx build --output type=image[,parameters] .
$ docker buildx build --output type=registry[,parameters] .
```

다음 표는 `type=image`에서 `--output`에 전달할 수 있는 매개변수를 설명합니다.

| 매개변수               | 유형                                   | 기본값  | 설명 |
| ---------------------- | -------------------------------------- | ------- | ---- |
| `name`                 | String                                 |         | 이미지 이름입니다. 여러 이름을 지정하려면 쉼표로 구분된 목록을 사용합니다. |
| `push`                 | `true`,`false`                         | `false` | 이미지를 만든 뒤 푸시합니다. |
| `push-by-digest`       | `true`,`false`                         | `false` | 이름 없이 이미지를 푸시합니다. |
| `registry.insecure`    | `true`,`false`                         | `false` | 안전하지 않은 레지스트리로 푸시하는 것을 허용합니다. |
| `dangling-name-prefix` | `<value>`                              |         | 이미지 이름을 `prefix@<digest>`로 지정하며, 익명 이미지에 사용합니다. |
| `name-canonical`       | `true`,`false`                         |         | 추가 정식 이름 `name@<digest>`를 추가합니다. |
| `compression`          | `uncompressed`,`gzip`,`estargz`,`zstd` | `gzip`  | 압축 유형입니다. [압축][1]을 참고하세요. |
| `compression-level`    | `0..22`                                |         | 압축 수준입니다. [압축][1]을 참고하세요. |
| `force-compression`    | `true`,`false`                         | `false` | 압축을 강제로 적용합니다. [압축][1]을 참고하세요. |
| `rewrite-timestamp`    | `true`,`false`                         | `false` | 파일 타임스탬프를 `SOURCE_DATE_EPOCH` 값으로 다시 씁니다. `SOURCE_DATE_EPOCH` 값을 지정하는 방법은 [빌드 재현성][4]을 참고하세요. |
| `oci-mediatypes`       | `true`,`false`                         | `true`  | 익스포터 매니페스트에 OCI 미디어 유형을 사용합니다. [OCI 미디어 유형][2]을 참고하세요. |
| `oci-artifact`         | `true`,`false`                         | `false` | 증명을 OCI 아티팩트 형식으로 만듭니다. [OCI 미디어 유형][2]을 참고하세요. |
| `unpack`               | `true`,`false`                         | `false` | 만든 뒤 이미지의 압축을 풉니다(containerd와 함께 사용). |
| `store`                | `true`,`false`                         | `true`  | 결과 이미지를 워커(예: containerd)의 이미지 저장소에 저장하고, 이미지의 모든 블롭이 콘텐츠 저장소에 있도록 합니다. 워커에 이미지 저장소가 없으면(예: OCI 워커를 사용할 때) 무시됩니다. |
| `annotation.<key>`     | String                                 |         | 해당 `key`와 `value`를 가진 애너테이션을 빌드한 이미지에 첨부합니다. [애너테이션][3]을 참고하세요. |

[1]: index.md#compression
[2]: index.md#oci-media-types
[3]: #annotations
[4]: <https://github.com/moby/buildkit/blob/master/docs/build-repro.md>
[5]: ../metadata/attestations/index.md#attestations-as-oci-artifacts

`name` 매개변수는 `--output` 값 안의 CSV 값입니다. 여러 이미지 이름을 지정하려면 `name` 필드 전체를 따옴표로 묶습니다.

```console
$ docker buildx build \
    --output 'type=image,"name=registry.example.com/myapp:1.0,registry.example.com/myapp:latest",push=true' .
```

대신 CLI 플래그로 여러 이름을 할당하려면 [`--tag` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#tag)를 반복합니다.

## 애너테이션

이 익스포터들은 `annotation` 매개변수 뒤에 점 표기법으로 애너테이션 이름을 붙여 OCI 애너테이션을 추가하는 것을 지원합니다. 다음 예는 `org.opencontainers.image.title` 애너테이션을 설정합니다.

```console
$ docker buildx build \
    --output "type=<type>,name=<registry>/<image>,annotation.org.opencontainers.image.title=<title>" .
```

애너테이션에 대한 자세한 내용은 [BuildKit 문서](https://github.com/moby/buildkit/blob/master/docs/annotations.md)를 참고하세요.

## 더 읽을거리

`image`나 `registry` 익스포터에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit/blob/master/README.md#imageregistry)를 참고하세요.
