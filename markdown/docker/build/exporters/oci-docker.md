<!-- 원문: https://docs.docker.com/build/exporters/oci-docker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OCI와 Docker 익스포터

`oci` 익스포터는 빌드 결과를 [OCI 이미지 레이아웃](https://github.com/opencontainers/image-spec/blob/main/image-layout.md) 타르볼로 출력합니다. `docker` 익스포터도 같은 방식으로 동작하지만, 대신 Docker 이미지 레이아웃을 내보냅니다.

[`docker` 드라이버](../builders/drivers/docker.md)는 이 익스포터를 지원하지 않습니다. 이런 출력을 생성하려면 `docker-container`나 다른 드라이버를 사용해야 합니다.

## 개요

`oci`와 `docker` 익스포터를 사용해 컨테이너 이미지를 빌드합니다.

```console
$ docker buildx build --output type=oci[,parameters] .
```

```console
$ docker buildx build --output type=docker[,parameters] .
```

다음 표는 사용할 수 있는 매개변수를 설명합니다.

| 매개변수            | 유형                                   | 기본값  | 설명 |
| ------------------- | -------------------------------------- | ------- | ---- |
| `name`              | String                                 |         | 이미지 이름을 지정합니다. |
| `dest`              | String                                 |         | 경로입니다. |
| `tar`               | `true`,`false`                         | `true`  | 출력을 타르볼 레이아웃으로 묶습니다. |
| `compression`       | `uncompressed`,`gzip`,`estargz`,`zstd` | `gzip`  | 압축 유형입니다. [압축][1]을 참고하세요. |
| `compression-level` | `0..22`                                |         | 압축 수준입니다. [압축][1]을 참고하세요. |
| `force-compression` | `true`,`false`                         | `false` | 압축을 강제로 적용합니다. [압축][1]을 참고하세요. |
| `oci-mediatypes`    | `true`,`false`                         |         | 익스포터 매니페스트에 OCI 미디어 유형을 사용합니다. 기본값은 `type=oci`에서 `true`, `type=docker`에서 `false`입니다. [OCI 미디어 유형][2]을 참고하세요. |
| `annotation.<key>`  | String                                 |         | 해당 `key`와 `value`를 가진 애너테이션을 빌드한 이미지에 첨부합니다. [애너테이션][3]을 참고하세요. |
| `rewrite-timestamp` | `true`,`false`                         | `false` | 파일 타임스탬프를 `SOURCE_DATE_EPOCH` 값으로 다시 씁니다. `SOURCE_DATE_EPOCH` 값을 지정하는 방법은 [빌드 재현성][4]을 참고하세요. |

[1]: index.md#compression
[2]: index.md#oci-media-types
[3]: #annotations
[4]: <https://github.com/moby/buildkit/blob/master/docs/build-repro.md>

## 애너테이션

이 익스포터들은 `annotation` 매개변수 뒤에 점 표기법으로 애너테이션 이름을 붙여 OCI 애너테이션을 추가하는 것을 지원합니다. 다음 예는 `org.opencontainers.image.title` 애너테이션을 설정합니다.

```console
$ docker buildx build \
    --output "type=<type>,name=<registry>/<image>,annotation.org.opencontainers.image.title=<title>" .
```

애너테이션에 대한 자세한 내용은 [BuildKit 문서](https://github.com/moby/buildkit/blob/master/docs/annotations.md)를 참고하세요.

## 더 읽을거리

`oci`나 `docker` 익스포터에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit/blob/master/README.md#docker-tarball)를 참고하세요.
