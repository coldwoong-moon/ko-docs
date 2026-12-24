<!-- 원문: https://docs.docker.com/build/metadata/attestations/sbom/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SBOM 증명

SBOM 증명은 이미지에 포함된 소프트웨어 아티팩트와 이미지를 만드는 데 사용된 아티팩트를 검증해 [소프트웨어 공급망의 투명성](index.md)을 보장하는 데 도움이 됩니다. 소프트웨어 아티팩트를 설명하기 위해 [SBOM](https://docs.docker.com/scout/how-tos/view-create-sboms/)에 포함되는 메타데이터에는 다음이 있을 수 있습니다.

- 아티팩트 이름
- 버전
- 라이선스 유형
- 작성자
- 고유한 패키지 식별자

빌드 중에 이미지의 내용을 색인하면 최종 이미지를 스캔하는 것보다 이점이 있습니다. 스캔이 빌드의 일부로 이루어지면 최종 이미지에는 나타나지 않을 수 있는, 이미지를 빌드하는 데 사용한 소프트웨어를 감지할 수 있습니다.

Docker는 BuildKit과 증명을 사용하는 SLSA 준수 빌드 프로세스를 통해 SBOM 생성과 증명을 지원합니다. [BuildKit](../../buildkit/index.md)이 생성한 SBOM은 SPDX 표준을 따르며, [in-toto SPDX predicate](https://github.com/in-toto/attestation/blob/main/spec/predicates/spdx.md)가 정의한 형식을 사용해 JSON으로 인코딩된 SPDX 문서로 최종 이미지에 첨부됩니다. 이 페이지에서는 Docker 도구를 사용해 SBOM 증명을 만들고 관리하고 검증하는 방법을 알아봅니다.

## SBOM 증명 만들기

SBOM 증명을 만들려면 `docker buildx build` 명령에 `--attest type=sbom` 옵션을 전달합니다.

```console
$ docker buildx build --tag <namespace>/<image>:<version> \
    --attest type=sbom --push .
```

또는 `--attest type=sbom` 대신 단축 `--sbom=true` 옵션을 사용할 수 있습니다.

GitHub Actions로 SBOM 증명을 추가하는 예는 [GitHub Actions로 증명 추가하기](../../ci/github-actions/attestations.md)를 참고하세요.

## SBOM 증명 검증하기

이미지를 레지스트리로 푸시하기 전에 항상 이미지에 대해 생성된 SBOM을 검증하세요.

검증하려면 `local` 익스포터를 사용해 이미지를 빌드할 수 있습니다. `local` 익스포터로 빌드하면 이미지를 만드는 대신 빌드 결과를 로컬 파일 시스템에 저장합니다. 증명은 내보내기의 루트 디렉터리에 있는 JSON 파일에 기록됩니다.

```console
$ docker buildx build \
  --sbom=true \
  --output type=local,dest=out .
```

SBOM 파일은 출력의 루트 디렉터리에 `sbom.spdx.json`이라는 이름으로 나타납니다.

```console
$ ls -1 ./out | grep sbom
sbom.spdx.json
```

## 인수

기본적으로 BuildKit은 이미지의 최종 단계만 스캔합니다. 결과 SBOM에는 이전 단계에서 설치되었거나 빌드 컨텍스트에 있는 빌드 시점 의존성이 포함되지 않습니다. 그래서 이런 의존성의 취약점을 간과할 수 있으며, 이는 최종 빌드 아티팩트의 보안에 영향을 줄 수 있습니다.

예를 들어 더 작은 이미지 크기를 얻기 위해 최종 단계에 `FROM scratch` 구문을 사용하는 [다단계 빌드](../../building/multi-stage.md)를 사용할 수 있습니다.

```dockerfile
FROM alpine AS build
# build the software ...

FROM scratch
COPY --from=build /path/to/bin /bin
ENTRYPOINT [ "/bin" ]
```

이 Dockerfile 예로 빌드한 결과 이미지를 스캔해도 `build` 단계에서 사용한 빌드 시점 의존성은 드러나지 않습니다.

Dockerfile의 빌드 시점 의존성을 포함하려면 빌드 인수 `BUILDKIT_SBOM_SCAN_CONTEXT`와 `BUILDKIT_SBOM_SCAN_STAGE`를 설정할 수 있습니다. 그러면 스캔 범위가 빌드 컨텍스트와 추가 단계를 포함하도록 확장됩니다.

인수를 전역 인수로(Dockerfile 문법 지시자를 선언한 뒤, 첫 번째 `FROM` 명령 앞에) 설정하거나 각 단계에서 개별적으로 설정할 수 있습니다. 전역으로 설정하면 값이 Dockerfile의 각 단계로 전파됩니다.

`BUILDKIT_SBOM_SCAN_CONTEXT`와 `BUILDKIT_SBOM_SCAN_STAGE` 빌드 인수는 특수한 값입니다. 이 인수로는 변수 치환을 수행할 수 없으며, Dockerfile 안에서 환경 변수를 사용해 설정할 수도 없습니다. 이 값을 설정하는 유일한 방법은 Dockerfile에서 명시적인 `ARG` 명령을 사용하는 것입니다.

### 빌드 컨텍스트 스캔하기

빌드 컨텍스트를 스캔하려면 `BUILDKIT_SBOM_SCAN_CONTEXT`를 `true`로 설정합니다.

```dockerfile
# syntax=docker/dockerfile:1
ARG BUILDKIT_SBOM_SCAN_CONTEXT=true
FROM alpine AS build
# ...
```

`--build-arg` CLI 옵션을 사용해 Dockerfile에 지정한 값을 재정의할 수 있습니다.

```console
$ docker buildx build --tag <image>:<version> \
    --attest type=sbom \
    --build-arg BUILDKIT_SBOM_SCAN_CONTEXT=false .
```

Dockerfile에서 `ARG`로 선언하지 않고 CLI 인수로만 옵션을 전달하면 효과가 없다는 점에 유의하세요. Dockerfile에 `ARG`를 지정해야 하며, 그러면 `--build-arg`를 사용해 컨텍스트 스캔 동작을 재정의할 수 있습니다.

### 단계 스캔하기

최종 단계 외에도 스캔하려면 `BUILDKIT_SBOM_SCAN_STAGE` 인수를 전역으로 또는 스캔하려는 특정 단계에서 true로 설정합니다. 다음 표는 이 인수에 가능한 여러 설정을 보여 줍니다.

| 값                                  | 설명                                                   |
| ----------------------------------- | ------------------------------------------------------ |
| `BUILDKIT_SBOM_SCAN_STAGE=true`     | 현재 단계의 스캔을 활성화합니다.                       |
| `BUILDKIT_SBOM_SCAN_STAGE=false`    | 현재 단계의 스캔을 비활성화합니다.                     |
| `BUILDKIT_SBOM_SCAN_STAGE=base,bin` | `base`와 `bin`이라는 단계의 스캔을 활성화합니다.       |

빌드되는 단계만 스캔됩니다. 대상 단계의 의존성이 아닌 단계는 빌드되거나 스캔되지 않습니다.

다음 Dockerfile 예는 다단계 빌드를 사용해 [Hugo](https://gohugo.io/)로 정적 웹사이트를 빌드합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine as hugo
ARG BUILDKIT_SBOM_SCAN_STAGE=true
WORKDIR /src
COPY <<config.yml ./
title: My Hugo website
config.yml
RUN apk add --upgrade hugo && hugo

FROM scratch
COPY --from=hugo /src/public /
```

`hugo` 단계에서 `ARG BUILDKIT_SBOM_SCAN_STAGE=true`를 설정하면 웹사이트를 만드는 데 Alpine Linux와 Hugo가 사용되었다는 정보가 최종 SBOM에 포함됩니다.

`local` 익스포터로 이 이미지를 빌드하면 두 개의 JSON 파일이 만들어집니다.

```console
$ docker buildx build \
  --sbom=true \
  --output type=local,dest=out .
$ ls -1 out | grep sbom
sbom-hugo.spdx.json
sbom.spdx.json
```

## SBOM 검사하기

`image` 익스포터를 통해 내보낸 SBOM을 살펴보려면 [`imagetools inspect`](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/)를 사용할 수 있습니다.

`--format` 옵션을 사용해 출력의 템플릿을 지정할 수 있습니다. 모든 SBOM 관련 데이터는 `.SBOM` 속성 아래에 있습니다. 예를 들어 SBOM의 원시 내용을 SPDX 형식으로 가져오려면 다음과 같이 합니다.

```console
$ docker buildx imagetools inspect <namespace>/<image>:<version> \
    --format "{{ json .SBOM.SPDX }}"
{
  "SPDXID": "SPDXRef-DOCUMENT",
  ...
}
```

!!! tip "Tip"

    이미지가 다중 플랫폼이면 `--format '{{ json (index .SBOM "linux/amd64").SPDX }}'`를 사용해 플랫폼별 인덱스의 SBOM을 확인할 수 있습니다.

Go 템플릿의 전체 기능을 사용해 더 복잡한 표현식을 구성할 수도 있습니다. 예를 들어 설치된 모든 패키지와 버전 식별자를 나열할 수 있습니다.

```console
$ docker buildx imagetools inspect <namespace>/<image>:<version> \
    --format "{{ range .SBOM.SPDX.packages }}{{ .name }}@{{ .versionInfo }}{{ println }}{{ end }}"
adduser@3.118ubuntu2
apt@2.0.9
base-files@11ubuntu5.6
base-passwd@3.5.47
...
```

## SBOM 생성기

BuildKit은 스캐너 플러그인을 사용해 SBOM을 생성합니다. 기본적으로 [BuildKit Syft 스캐너](https://github.com/docker/buildkit-syft-scanner) 플러그인을 사용합니다. 이 플러그인은 SBOM을 생성하는 오픈 소스 도구인 [Anchore의 Syft](https://github.com/anchore/syft)를 기반으로 만들어졌습니다.

`generator` 옵션을 사용해 [BuildKit SBOM 스캐너 프로토콜](https://github.com/moby/buildkit/blob/master/docs/attestations/sbom-protocol.md)을 구현하는 이미지를 지정하면 다른 플러그인을 선택할 수 있습니다.

```console
$ docker buildx build --attest type=sbom,generator=<image> .
```

!!! tip "Tip"

    Docker Scout SBOM 생성기를 사용할 수 있습니다. [Docker Scout SBOM](https://docs.docker.com/scout/how-tos/view-create-sboms/)을 참고하세요.

## SBOM 증명 예

다음 JSON 예는 SBOM 증명이 어떤 모습인지 보여 줍니다.

```json
{
  "_type": "https://in-toto.io/Statement/v0.1",
  "predicateType": "https://spdx.dev/Document",
  "subject": [
    {
      "name": "pkg:docker/<registry>/<image>@<tag/digest>?platform=<platform>",
      "digest": {
        "sha256": "e8275b2b76280af67e26f068e5d585eb905f8dfd2f1918b3229db98133cb4862"
      }
    }
  ],
  "predicate": {
    "SPDXID": "SPDXRef-DOCUMENT",
    "creationInfo": {
      "created": "2022-12-16T15:27:25.517047753Z",
      "creators": ["Organization: Anchore, Inc", "Tool: syft-v0.60.3"],
      "licenseListVersion": "3.18"
    },
    "dataLicense": "CC0-1.0",
    "documentNamespace": "https://anchore.com/syft/dir/run/src/core/sbom-cba61a72-fa95-4b60-b63f-03169eac25ca",
    "name": "/run/src/core/sbom",
    "packages": [
      {
        "SPDXID": "SPDXRef-b074348b8f56ea64",
        "downloadLocation": "NOASSERTION",
        "externalRefs": [
          {
            "referenceCategory": "SECURITY",
            "referenceLocator": "cpe:2.3:a:org:repo:\\(devel\\):*:*:*:*:*:*:*",
            "referenceType": "cpe23Type"
          },
          {
            "referenceCategory": "PACKAGE_MANAGER",
            "referenceLocator": "pkg:golang/github.com/org/repo@(devel)",
            "referenceType": "purl"
          }
        ],
        "filesAnalyzed": false,
        "licenseConcluded": "NONE",
        "licenseDeclared": "NONE",
        "name": "github.com/org/repo",
        "sourceInfo": "acquired package info from go module information: bin/server",
        "versionInfo": "(devel)"
      },
      {
        "SPDXID": "SPDXRef-1b96f57f8fed62d8",
        "checksums": [
          {
            "algorithm": "SHA256",
            "checksumValue": "0c13f1f3c1636491f716c2027c301f21f9dbed7c4a2185461ba94e3e58443408"
          }
        ],
        "downloadLocation": "NOASSERTION",
        "externalRefs": [
          {
            "referenceCategory": "SECURITY",
            "referenceLocator": "cpe:2.3:a:go-chi:chi\\/v5:v5.0.0:*:*:*:*:*:*:*",
            "referenceType": "cpe23Type"
          },
          {
            "referenceCategory": "SECURITY",
            "referenceLocator": "cpe:2.3:a:go_chi:chi\\/v5:v5.0.0:*:*:*:*:*:*:*",
            "referenceType": "cpe23Type"
          },
          {
            "referenceCategory": "SECURITY",
            "referenceLocator": "cpe:2.3:a:go:chi\\/v5:v5.0.0:*:*:*:*:*:*:*",
            "referenceType": "cpe23Type"
          },
          {
            "referenceCategory": "PACKAGE_MANAGER",
            "referenceLocator": "pkg:golang/github.com/go-chi/chi/v5@v5.0.0",
            "referenceType": "purl"
          }
        ],
        "filesAnalyzed": false,
        "licenseConcluded": "NONE",
        "licenseDeclared": "NONE",
        "name": "github.com/go-chi/chi/v5",
        "sourceInfo": "acquired package info from go module information: bin/server",
        "versionInfo": "v5.0.0"
      }
    ],
    "relationships": [
      {
        "relatedSpdxElement": "SPDXRef-1b96f57f8fed62d8",
        "relationshipType": "CONTAINS",
        "spdxElementId": "SPDXRef-043f7360d3c66bc31ba45388f16423aa58693289126421b71d884145f8837fe1"
      },
      {
        "relatedSpdxElement": "SPDXRef-b074348b8f56ea64",
        "relationshipType": "CONTAINS",
        "spdxElementId": "SPDXRef-043f7360d3c66bc31ba45388f16423aa58693289126421b71d884145f8837fe1"
      }
    ],
    "spdxVersion": "SPDX-2.2"
  }
}
```
