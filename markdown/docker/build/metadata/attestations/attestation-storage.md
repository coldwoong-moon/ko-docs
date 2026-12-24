<!-- 원문: https://docs.docker.com/build/metadata/attestations/attestation-storage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 증명 저장

Buildkit은 증명을 만들어 빌드 아티팩트에 첨부하는 것을 지원합니다. 이런 증명은 [SBOM](https://en.wikipedia.org/wiki/Software_supply_chain), [SLSA 출처 증명](https://slsa.dev/provenance), 빌드 로그 등을 포함하되 이에 국한되지 않는 빌드 과정의 귀중한 정보를 제공할 수 있습니다.

이 문서에서는 증명을 저장하는 데 사용하는 형식을 설명합니다. BuildKit은 OCI 미디어 유형이 활성화되어 있으면 증명을 OCI 아티팩트로 저장합니다. 레거시 증명 이미지 매니페스트 형식을 사용하려면 이미지 익스포터 옵션 `oci-artifact=false`를 설정합니다.

증명은 이미지 인덱스에 매니페스트 객체로 저장됩니다.

## 속성

### 증명 매니페스트

증명 매니페스트는 별도의 [OCI 이미지 매니페스트](https://github.com/opencontainers/image-spec/blob/main/manifest.md) 아래에서 루트 이미지 인덱스 객체에 첨부됩니다. 각 증명 매니페스트에는 여러 [증명 블롭](#attestation-blob)이 들어갈 수 있으며, 한 매니페스트의 모든 증명은 단일 플랫폼 매니페스트에 적용됩니다. 표준 OCI와 Docker 매니페스트의 모든 속성이 계속 적용됩니다.

OCI 아티팩트 저장이 활성화되어 있으면 매니페스트의 `artifactType`은 `application/vnd.docker.attestation.manifest.v1+json`으로 설정되고, `subject` 디스크립터는 대상 이미지 매니페스트를 가리키며, `config` 디스크립터는 OCI 빈 JSON 디스크립터를 사용합니다.

`oci-artifact=false`가 설정되어 있으면 이미지 `config` 디스크립터는 유효한 [이미지 구성](https://github.com/opencontainers/image-spec/blob/main/config.md)을 가리킵니다. 이미지 구성에는 증명 관련 세부 정보가 들어 있지 않으며, 호환성 목적으로만 포함되므로 무시해야 합니다.

`layers`의 각 이미지 레이어에는 단일 [증명 블롭](#attestation-blob)의 디스크립터가 들어 있습니다. 각 레이어의 `mediaType`은 내용에 따라 다음 가운데 하나로 설정됩니다.

- `application/vnd.in-toto+json`(현재 지원되는 유일한 옵션)

    in-toto 증명 블롭을 나타냅니다.

알 수 없는 `mediaType`은 무시해야 합니다.

증명 탐색을 돕기 위해 각 레이어 디스크립터에 다음 애너테이션이 설정될 수 있습니다.

- `in-toto.io/predicate-type`

    이 애너테이션은 포함된 증명이 in-toto 증명(현재 지원되는 유일한 옵션)인 경우 설정됩니다. 애너테이션은 증명 안에 있는 `predicateType` 속성과 같은 값을 갖도록 설정됩니다.

    이 애너테이션이 있으면 찾고 있는 특정 증명을 찾아 다른 증명의 내용을 가져오지 않도록 하는 데 사용할 수 있습니다.

### 증명 블롭

각 레이어의 내용은 `mediaType`에 따라 달라지는 블롭입니다.

- `application/vnd.in-toto+json`

    블롭의 내용에는 전체 [in-toto 증명 문](https://github.com/in-toto/attestation/blob/main/spec/README.md#statement)이 들어 있습니다.

    ```json
    {
      "_type": "https://in-toto.io/Statement/v1",
      "subject": [
        {
          "name": "<NAME>",
          "digest": {"<ALGORITHM>": "<HEX_VALUE>"}
        },
        ...
      ],
      "predicateType": "<URI>",
      "predicate": { ... }
    }
    ```

    증명의 주체(subject)는 [증명 매니페스트 디스크립터](#attestation-manifest-descriptor)에서 설명하는 대상 매니페스트나 그 안의 어떤 객체와 같은 다이제스트로 설정해야 합니다.

BuildKit은 in-toto 문으로 감싸기 전에 빌드 결과에서 읽는 각 증명 파일을 80 MiB로 제한합니다. 이는 프런트엔드가 제공한 증명 파일을 제한 없이 읽는 것으로부터 익스포터를 보호합니다.

### 증명 매니페스트 디스크립터

증명 매니페스트는 루트 [이미지 인덱스](https://github.com/opencontainers/image-spec/blob/main/image-index.md)의 `manifests` 키에서 실행할 수 있는 모든 원본 매니페스트 뒤에 첨부됩니다. 표준 OCI와 Docker 매니페스트 디스크립터의 모든 속성이 계속 적용됩니다.

컨테이너 런타임이 매니페스트에 설명된 이미지를 실수로 가져오거나 실행하지 않도록, 증명 매니페스트의 `platform` 속성은 다음과 같이 `unknown/unknown`으로 설정됩니다.

```json
"platform": {
  "architecture": "unknown",
  "os": "unknown"
}
```

인덱스 탐색을 돕기 위해 매니페스트 디스크립터에 다음 애너테이션이 설정됩니다.

- `vnd.docker.reference.type`

    이 애너테이션은 아티팩트의 유형을 설명하며 `attestation-manifest`로 설정됩니다. 다른 값이 지정되어 있으면 매니페스트 전체를 무시해야 합니다.

- `vnd.docker.reference.digest`

    이 애너테이션에는 증명 매니페스트가 참조하는 이미지 인덱스 안 객체의 다이제스트가 들어 있습니다.

    이 애너테이션이 있으면 선택한 이미지 매니페스트에 일치하는 증명 매니페스트를 찾는 데 사용할 수 있습니다.

## 예제

*`linux/amd64` 이미지에 첨부된 SBOM 증명을 보여 주는 예*

#### 이미지 인덱스(`sha256:94acc2ca70c40f3f6291681f37ce9c767e3d251ce01c7e4e9b98ccf148c26260`):

이 이미지 인덱스는 두 개의 디스크립터, 즉 AMD64 이미지 `sha256:23678f31..`과 그 이미지의 증명 매니페스트 `sha256:02cb9aa7..`을 정의합니다.

```json
{
  "mediaType": "application/vnd.oci.image.index.v1+json",
  "schemaVersion": 2,
  "manifests": [
    {
      "mediaType": "application/vnd.oci.image.manifest.v1+json",
      "digest": "sha256:23678f31b3b3586c4fb318aecfe64a96a1f0916ba8faf9b2be2abee63fa9e827",
      "size": 1234,
      "platform": {
        "architecture": "amd64",
        "os": "linux"
      }
    },
    {
      "mediaType": "application/vnd.oci.image.manifest.v1+json",
      "digest": "sha256:02cb9aa7600e73fcf41ee9f0f19cc03122b2d8be43d41ce4b21335118f5dd943",
      "size": 1234,
      "annotations": {
        "vnd.docker.reference.digest": "sha256:23678f31b3b3586c4fb318aecfe64a96a1f0916ba8faf9b2be2abee63fa9e827",
        "vnd.docker.reference.type": "attestation-manifest"
      },
      "platform": {
         "architecture": "unknown",
         "os": "unknown"
      }
    }
  ]
}
```

#### 증명 매니페스트(`sha256:02cb9aa7600e73fcf41ee9f0f19cc03122b2d8be43d41ce4b21335118f5dd943`):

이 증명 매니페스트에는 "https://spdx.dev/Document" predicate가 들어 있는 in-toto 증명 하나가 포함되어 있으며, 이는 이미지의 SBOM을 정의하고 있음을 나타냅니다.

```json
{
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
  "schemaVersion": 2,
  "artifactType": "application/vnd.docker.attestation.manifest.v1+json",
  "config": {
    "mediaType": "application/vnd.oci.empty.v1+json",
    "digest": "sha256:44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a",
    "size": 2,
    "data": "e30="
  },
  "layers": [
    {
      "mediaType": "application/vnd.in-toto+json",
      "digest": "sha256:133ae3f9bcc385295b66c2d83b28c25a9f294ce20954d5cf922dda860429734a",
      "size": 1234,
      "annotations": {
        "in-toto.io/predicate-type": "https://spdx.dev/Document"
      }
    }
  ],
  "subject": {
    "mediaType": "application/vnd.oci.image.manifest.v1+json",
    "digest": "sha256:23678f31b3b3586c4fb318aecfe64a96a1f0916ba8faf9b2be2abee63fa9e827",
    "size": 1234
  }
}
```

#### 레이어 내용(`sha256:1ea07d5e55eb47ad0e6bbfa2ec180fb580974411e623814e519064c88f022f5c`):

빌드 중에 사용한 패키지를 SPDX 형식으로 나열하는 SBOM 데이터가 들어 있는 증명 본문입니다.

```json
{
  "_type": "https://in-toto.io/Statement/v1",
  "predicateType": "https://spdx.dev/Document",
  "subject": [
    {
      "name": "_",
      "digest": {
        "sha256": "23678f31b3b3586c4fb318aecfe64a96a1f0916ba8faf9b2be2abee63fa9e827"
      }
    }
  ],
  "predicate": {
    "SPDXID": "SPDXRef-DOCUMENT",
    "spdxVersion": "SPDX-2.2",
    ...
```
