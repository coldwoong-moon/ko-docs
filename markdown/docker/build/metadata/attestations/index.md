<!-- 원문: https://docs.docker.com/build/metadata/attestations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 증명

<iframe src="https://www.youtube.com/embed/qOzcycbTs4o"></iframe>

빌드 증명은 이미지가 어떻게 빌드되었고 무엇을 포함하는지 설명합니다. 증명은 빌드 시점에 BuildKit이 만들며 최종 이미지에 메타데이터로 첨부됩니다.

증명의 목적은 이미지를 검사해 어디에서 왔는지, 누가 어떻게 만들었는지, 무엇을 포함하는지 확인할 수 있게 하는 것입니다. 이를 통해 이미지가 애플리케이션의 공급망 보안에 어떤 영향을 주는지에 대해 정보에 근거한 결정을 내릴 수 있습니다. 또한 직접 정의한 정책 규칙에 따라 이미지를 검증하는 정책 엔진을 사용할 수 있습니다.

두 가지 유형의 빌드 증명을 사용할 수 있습니다.

- 소프트웨어 자재 명세서(SBOM): 이미지에 포함되거나 이미지를 빌드하는 데 사용된 소프트웨어 아티팩트 목록입니다.
- 출처 증명(provenance): 이미지가 어떻게 빌드되었는지를 나타냅니다.

## 증명의 목적

오픈 소스와 서드파티 패키지의 사용은 그 어느 때보다 널리 퍼져 있습니다. 개발자는 생산성을 높이고 팀이 더 나은 제품을 더 빠르게 만들 수 있게 해 주기 때문에 코드를 공유하고 재사용합니다.

다른 곳에서 만든 코드를 검증하지 않고 가져와 사용하면 심각한 보안 위험이 생깁니다. 사용하는 소프트웨어를 검토하더라도 새로운 제로데이 취약점이 자주 발견되므로 개발 팀은 이를 해결하기 위한 조치를 취해야 합니다.

빌드 증명을 사용하면 이미지의 내용과 출처를 더 쉽게 확인할 수 있습니다. 증명을 사용해 이미지를 사용할지 분석하고 결정하거나, 이미 사용 중인 이미지가 취약점에 노출되어 있는지 확인하세요.

## 증명 만들기

BuildKit은 이미지를 빌드할 때 증명을 생성합니다. `mode=min` 수준의 출처 증명은 기본적으로 이미지에 추가됩니다. 증명 기록은 in-toto JSON 형식으로 감싸져 최종 이미지의 매니페스트로 이미지 인덱스에 첨부됩니다.

`--provenance`와 `--sbom` 플래그를 사용해 증명 동작을 사용자 지정할 수 있습니다.

```bash
# Opt in to SBOM attestations:
docker buildx build --sbom=true .
# Opt in to max-level provenance attestations:
docker buildx build --provenance=mode=max .
# Opt out of provenance attestations:
docker buildx build --provenance=false .
```

[`BUILDX_NO_DEFAULT_ATTESTATIONS`](../../building/variables.md#buildx_no_default_attestations) 환경 변수를 설정해 기본 출처 증명을 비활성화할 수도 있습니다. 출처 증명 모드와 옵션에 대한 자세한 내용은 [출처 증명](slsa-provenance.md)을 참고하세요.

### 드라이버와 이미지 저장소 지원

증명은 이미지 인덱스에 첨부됩니다. 클래식 이미지 저장소는 이미지 인덱스를 지원하지 않으므로 증명이 있는 이미지를 보관할 수 없습니다.

기본 `docker` 드라이버는 Docker 데몬에 번들된 BuildKit 라이브러리로 빌드하고 결과를 데몬의 이미지 저장소에 씁니다. 데몬이 여전히 클래식 이미지 저장소를 사용한다면 빌드가 실패합니다.

```text
ERROR: failed to build: Attestation is not supported for the docker driver.
Switch to a different driver, or turn on the containerd image store, and try again.
```

`docker` 드라이버로 증명을 빌드하려면 containerd 이미지 저장소를 켭니다. [Docker Desktop의 containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)나 [Docker Engine의 containerd 이미지 저장소](../../../engine/storage/containerd.md)를 참고하세요.

| 드라이버                  | 증명 지원                           |
| :------------------------ | :---------------------------------- |
| `docker`                  | containerd 이미지 저장소 필요       |
| `docker-container`        | 지원                                |
| `kubernetes`와 `remote`   | 지원                                |

`docker-container`, `kubernetes`, `remote` 드라이버는 Docker 데몬 밖에서 BuildKit을 실행하므로 데몬이 어떤 이미지 저장소를 사용하는지와 관계없이 증명을 빌드합니다. `--push`로 결과를 레지스트리에 푸시하면 증명이 유지됩니다. 대신 `--load`로 결과를 데몬에 로드하면 같은 이미지 저장소 요구 사항이 적용됩니다.

이미지 저장소나 드라이버를 전환하고 싶지 않다면 `--provenance=false --sbom=false`로 증명을 사용하지 않도록 하세요.

## 저장

BuildKit은 Linux Foundation이 지원하는 표준인 [in-toto 프레임워크](https://in-toto.io/)에서 정의한 [in-toto 형식](https://github.com/in-toto/attestation)으로 증명을 만듭니다.

증명은 이미지 인덱스의 매니페스트로 이미지에 첨부됩니다. 증명의 데이터 기록은 JSON 블롭으로 저장됩니다.

증명은 매니페스트로 이미지에 첨부되므로, 이미지 전체를 가져오지 않고도 레지스트리에 있는 모든 이미지의 증명을 검사할 수 있습니다.

모든 BuildKit 익스포터는 증명을 지원합니다. `local`과 `tar`는 이미지가 아니라 파일 디렉터리나 타르볼을 출력하므로 증명을 이미지 매니페스트에 저장할 수 없습니다. 대신 이 익스포터들은 증명을 내보내기의 루트 디렉터리에 있는 하나 이상의 JSON 파일에 씁니다.

## 예

다음 예는 SBOM 증명의 in-toto JSON 표현을 일부 생략해 보여 줍니다.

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
      "created": "2022-12-15T11:47:54.546747383Z",
      "creators": ["Organization: Anchore, Inc", "Tool: syft-v0.60.3"],
      "licenseListVersion": "3.18"
    },
    "dataLicense": "CC0-1.0",
    "documentNamespace": "https://anchore.com/syft/dir/run/src/core-da0f600b-7f0a-4de0-8432-f83703e6bc4f",
    "name": "/run/src/core",
    // list of files that the image contains, e.g.:
    "files": [
      {
        "SPDXID": "SPDXRef-1ac501c94e2f9f81",
        "comment": "layerID: sha256:9b18e9b68314027565b90ff6189d65942c0f7986da80df008b8431276885218e",
        "fileName": "/bin/busybox",
        "licenseConcluded": "NOASSERTION"
      }
    ],
    // list of packages that were identified for this image:
    "packages": [
      {
        "name": "busybox",
        "originator": "Person: Sören Tempel <soeren+alpine@soeren-tempel.net>",
        "sourceInfo": "acquired package info from APK DB: lib/apk/db/installed",
        "versionInfo": "1.35.0-r17",
        "SPDXID": "SPDXRef-980737451f148c56",
        "description": "Size optimized toolbox of many common UNIX utilities",
        "downloadLocation": "https://busybox.net/",
        "licenseConcluded": "GPL-2.0-only",
        "licenseDeclared": "GPL-2.0-only"
        // ...
      }
    ],
    // files-packages relationship
    "relationships": [
      {
        "relatedSpdxElement": "SPDXRef-1ac501c94e2f9f81",
        "relationshipType": "CONTAINS",
        "spdxElementId": "SPDXRef-980737451f148c56"
      },
      ...
    ],
    "spdxVersion": "SPDX-2.2"
  }
}
```

증명이 저장되는 방식의 구체적인 내용을 자세히 알아보려면 [이미지 증명 저장(BuildKit)](attestation-storage.md)을 참고하세요.

## 증명 매니페스트 형식

증명은 이미지의 인덱스가 참조하는 매니페스트로 저장됩니다. 각 _증명 매니페스트_는 단일 _이미지 매니페스트_(이미지의 한 플랫폼 변형)를 참조합니다. 증명 매니페스트에는 증명의 "값"인 단일 레이어가 들어 있습니다.

다음 예는 증명 매니페스트의 구조를 보여 줍니다.

```json
{
  "schemaVersion": 2,
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
  "config": {
    "mediaType": "application/vnd.oci.image.config.v1+json",
    "size": 167,
    "digest": "sha256:916d7437a36dd0e258e64d9c5a373ca5c9618eeb1555e79bd82066e593f9afae"
  },
  "layers": [
    {
      "mediaType": "application/vnd.in-toto+json",
      "size": 1833349,
      "digest": "sha256:3138024b98ed5aa8e3008285a458cd25a987202f2500ce1a9d07d8e1420f5491",
      "annotations": {
        "in-toto.io/predicate-type": "https://spdx.dev/Document"
      }
    }
  ]
}
```

### OCI 아티팩트로서의 증명

`image`와 `registry` 익스포터의 [`oci-artifact` 옵션](../../exporters/image-registry.md#synopsis)을 사용해 증명 매니페스트의 형식을 구성할 수 있습니다. `true`로 설정하면 증명 매니페스트의 구조가 다음과 같이 바뀝니다.

- 값이 `application/vnd.docker.attestation.manifest.v1+json`인 `artifactType` 필드가 증명 매니페스트에 추가됩니다.
- `config` 필드는 "더미" 구성 대신 [빈 디스크립터][empty descriptor]입니다.
- 증명이 참조하는 이미지 매니페스트를 가리키는 `subject` 필드도 추가됩니다.

[empty descriptor]: <https://github.com/opencontainers/image-spec/blob/main/manifest.md#guidance-for-an-empty-descriptor>

다음 예는 OCI 아티팩트 형식의 증명을 보여 줍니다.

```json
{
  "schemaVersion": 2,
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
  "artifactType": "application/vnd.docker.attestation.manifest.v1+json",
  "config": {
    "mediaType": "application/vnd.oci.empty.v1+json",
    "size": 2,
    "digest": "sha256:44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a",
    "data": "e30="
  },
  "layers": [
    {
      "mediaType": "application/vnd.in-toto+json",
      "size": 2208,
      "digest": "sha256:6d2f2c714a6bee3cf9e4d3cb9a966b629efea2dd8556ed81f19bd597b3325286",
      "annotations": {
        "in-toto.io/predicate-type": "https://slsa.dev/provenance/v0.2"
      }
    }
  ],
  "subject": {
    "mediaType": "application/vnd.oci.image.manifest.v1+json",
    "size": 1054,
    "digest": "sha256:bc2046336420a2852ecf915786c20f73c4c1b50d7803aae1fd30c971a7d1cead",
    "platform": {
      "architecture": "amd64",
      "os": "linux"
    }
  }
}
```

## 다음 단계

사용할 수 있는 증명 유형과 사용 방법에 대해 자세히 알아보세요.

- [출처 증명](slsa-provenance.md)
- [SBOM](sbom.md)
