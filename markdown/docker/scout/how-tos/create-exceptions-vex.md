<!-- 원문: https://docs.docker.com/scout/how-tos/create-exceptions-vex/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# VEX를 사용하여 예외 생성하기

VEX(Vulnerability Exploitability eXchange)는 소프트웨어 패키지나 제품의 맥락에서 취약점을 문서화하기 위한 표준 형식입니다. Docker Scout는 이미지의 취약점에 대한 [예외](../explore/exceptions.md)를 생성하는 데 VEX 문서를 지원합니다.

!!! note "Note"

    Docker Scout Dashboard나 Docker Desktop을 사용하여 예외를 생성할 수도 있습니다. GUI는 예외를 생성하기 위한 사용하기 쉬운 인터페이스를 제공하며, 여러 이미지의 예외를 쉽게 관리할 수 있습니다. 또한 여러 이미지 또는 조직 전체에 대한 예외를 한 번에 생성할 수도 있습니다. 자세한 내용은 [GUI를 사용하여 예외 생성하기](create-exceptions-gui.md)를 참고하세요.

## 사전 요구 사항

OpenVEX 문서를 사용하여 예외를 생성하려면 다음이 필요합니다.

- Docker Desktop 또는 Docker Scout CLI 플러그인의 최신 버전
- [`vexctl`](https://github.com/openvex/vexctl) 명령줄 도구

추가 요구 사항은 VEX 문서를 첨부하는 방식에 따라 다릅니다.

- 문서를 증명으로 첨부하려면 [containerd 이미지 저장소](../../desktop/features/containerd.md)를 활성화해야 합니다.
- 문서를 증명으로 첨부하려면 이미지가 저장된 레지스트리 저장소에 대한 쓰기 권한이 필요합니다.

## VEX 소개

VEX 표준은 미국 사이버보안 및 인프라 보안국(CISA)의 작업 그룹이 정의합니다. VEX의 핵심은 악용 가능성 평가입니다. 이 평가는 제품에 대한 특정 CVE의 상태를 설명합니다. VEX에서 가능한 취약점 상태는 다음과 같습니다.

- Not affected: 이 취약점과 관련하여 조치가 필요하지 않습니다.
- Affected: 이 취약점을 조치하거나 해결하기 위한 행동이 권장됩니다.
- Fixed: 이 제품 버전에는 취약점에 대한 수정 사항이 포함되어 있습니다.
- Under investigation: 이 제품 버전이 취약점의 영향을 받는지 아직 알려지지 않았습니다. 이후 릴리스에서 업데이트가 제공됩니다.

VEX에는 여러 구현과 형식이 있습니다. Docker Scout는 [OpenVex](https://github.com/openvex/spec) 구현을 지원합니다. 특정 구현과 관계없이 핵심 개념은 같습니다. 즉, 취약점의 영향을 설명하기 위한 프레임워크를 제공하는 것입니다. 구현과 관계없이 VEX의 주요 구성 요소는 다음과 같습니다.

VEX 문서
: VEX 구문을 저장하기 위한 보안 권고의 한 유형입니다. 문서의 형식은 특정 구현에 따라 다릅니다.

VEX 구문
: 제품에 있는 취약점의 상태, 악용 가능한지 여부, 문제를 조치할 방법이 있는지 여부를 설명합니다.

근거와 영향
: 취약점 상태에 따라, 구문에는 제품이 영향을 받거나 받지 않는 이유를 설명하는 근거 또는 영향 설명이 포함됩니다.

조치 구문
: 취약점을 조치하거나 완화하는 방법을 설명합니다.

## `vexctl` 예제

다음 예제 명령은 아래 내용을 명시하는 VEX 문서를 생성합니다.

- 이 VEX 문서가 설명하는 소프트웨어 제품은 Docker 이미지 `example/app:v1`입니다.
- 이미지에는 npm 패키지 `express@4.17.1`이 포함되어 있습니다.
- 이 npm 패키지는 알려진 취약점 `CVE-2022-24999`의 영향을 받습니다.
- 이 이미지를 실행하는 컨테이너에서는 취약한 코드가 전혀 실행되지 않으므로 이미지는 이 CVE의 영향을 받지 않습니다.

```console
$ vexctl create \
  --author="author@example.com" \
  --product="pkg:docker/example/app@v1" \
  --subcomponents="pkg:npm/express@4.17.1" \
  --vuln="CVE-2022-24999" \
  --status="not_affected" \
  --justification="vulnerable_code_not_in_execute_path" \
  --file="CVE-2022-24999.vex.json"
```

이 예제의 옵션에 대한 설명은 다음과 같습니다.

`--author`
: VEX 문서 작성자의 이메일입니다.

`--product`
: Docker 이미지의 패키지 URL(PURL)입니다. PURL은 PURL [명세](https://github.com/package-url/purl-spec/blob/master/PURL-TYPES.rst#docker)에 정의된 표준화된 형식의 이미지 식별자입니다.

Docker 이미지 PURL 문자열은 `pkg:docker` 유형 접두사로 시작하고, 그 뒤에 이미지 저장소와 버전(이미지 태그 또는 SHA256 다이제스트)이 옵니다. `example/app:v1`처럼 버전을 지정하는 이미지 태그와 달리, PURL에서는 이미지 저장소와 버전을 `@`로 구분합니다.

`--subcomponents`
: 이미지에 있는 취약한 패키지의 PURL입니다. 이 예제에서는 취약점이 npm 패키지에 있으므로, `--subcomponents` PURL은 npm 패키지 이름과 버전의 식별자(`pkg:npm/express@4.17.1`)입니다.

같은 취약점이 여러 패키지에 있는 경우, `vexctl`에서는 하나의 `create` 명령에 `--subcomponents` 플래그를 여러 번 지정할 수 있습니다.

`--subcomponents`를 생략할 수도 있으며, 이 경우 VEX 구문은 이미지 전체에 적용됩니다.

`--vuln`
: VEX 구문이 다루는 CVE의 ID입니다.

`--status`
: 취약점의 상태 레이블입니다. 소프트웨어(`--product`)와 CVE(`--vuln`)의 관계를 설명합니다. OpenVEX에서 상태 레이블에 사용할 수 있는 값은 다음과 같습니다.

- `not_affected`
- `affected`
- `fixed`
- `under_investigation`

이 예제에서 VEX 구문은 Docker 이미지가 취약점에 대해 `not_affected`라고 단언합니다. `not_affected` 상태는 CVE 억제로 이어지는 유일한 상태이며, 이 경우 CVE가 분석 결과에서 필터링됩니다. 다른 상태는 문서화 목적으로는 유용하지만 예외를 생성하는 데는 작동하지 않습니다. 가능한 모든 상태 레이블에 대한 자세한 내용은 OpenVEX 명세의 [상태 레이블](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#status-labels)을 참고하세요.

`--justification`
: `not_affected` 상태 레이블의 근거를 제시하여 제품이 취약점의 영향을 받지 않는 이유를 알립니다. 이 경우 제시된 근거는 `vulnerable_code_not_in_execute_path`이며, 제품에서 사용하는 방식으로는 취약점이 실행될 수 없음을 나타냅니다.

OpenVEX에서 상태 근거는 다음 다섯 가지 값 중 하나일 수 있습니다.

- `component_not_present`
- `vulnerable_code_not_present`
- `vulnerable_code_not_in_execute_path`
- `vulnerable_code_cannot_be_controlled_by_adversary`
- `inline_mitigations_already_exist`

이러한 값과 그 정의에 대한 자세한 내용은 OpenVEX 명세의 [상태 근거](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#status-justifications)를 참고하세요.

`--file`
: 출력할 VEX 문서의 파일 이름입니다.

## JSON 문서 예제

이 명령으로 생성된 OpenVEX JSON은 다음과 같습니다.

```json
{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://openvex.dev/docs/public/vex-749f79b50f5f2f0f07747c2de9f1239b37c2bda663579f87a35e5f0fdfc13de5",
  "author": "author@example.com",
  "timestamp": "2024-05-27T13:20:22.395824+02:00",
  "version": 1,
  "statements": [
    {
      "vulnerability": {
        "name": "CVE-2022-24999"
      },
      "timestamp": "2024-05-27T13:20:22.395829+02:00",
      "products": [
        {
          "@id": "pkg:docker/example/app@v1",
          "subcomponents": [
            {
              "@id": "pkg:npm/express@4.17.1"
            }
          ]
        }
      ],
      "status": "not_affected",
      "justification": "vulnerable_code_not_in_execute_path"
    }
  ]
}
```

VEX 문서를 어떤 구조로 작성해야 하는지 이해하기는 다소 까다로울 수 있습니다. [OpenVEX 명세](https://github.com/openvex/spec)는 형식과 문서 및 구문의 가능한 모든 속성을 설명합니다. 사용 가능한 필드와 올바른 형식의 OpenVEX 문서를 만드는 방법에 대한 전체 내용은 명세를 참고하세요.

`vexctl` CLI 도구의 사용 가능한 플래그와 구문, 설치 방법에 대해 자세히 알아보려면 [`vexctl` GitHub 저장소](https://github.com/openvex/vexctl)를 참고하세요.

## VEX 문서 검증하기

생성한 VEX 문서의 형식이 올바르고 예상한 결과를 내는지 테스트하려면, `docker scout cves` 명령에 `--vex-location` 플래그를 사용하여 CLI를 통한 로컬 이미지 분석에 VEX 문서를 적용하세요.

다음 명령은 `--vex-location` 플래그를 사용하여 지정한 위치의 모든 VEX 문서를 반영하는 로컬 이미지 분석을 호출합니다. 이 예제에서는 CLI가 현재 작업 디렉터리에서 VEX 문서를 찾도록 지시합니다.

```console
$ docker scout cves <IMAGE> --vex-location .
```

`docker scout cves` 명령의 출력에는 `--vex-location` 위치에서 찾은 모든 VEX 구문이 반영된 결과가 표시됩니다. 예를 들어 `not_affected` 상태가 지정된 CVE는 결과에서 필터링됩니다. 출력에 VEX 구문이 반영되지 않은 것 같다면 VEX 문서가 어떤 식으로든 유효하지 않을 수 있다는 표시입니다.

주의할 사항은 다음과 같습니다.

- Docker 이미지의 PURL은 `pkg:docker/`로 시작하고 그 뒤에 이미지 이름이 와야 합니다.
- Docker 이미지 PURL에서 이미지 이름과 버전은 `@`로 구분합니다. `example/myapp:1.0`이라는 이미지의 PURL은 `pkg:docker/example/myapp@1.0`입니다.
- `author`를 지정하는 것을 잊지 마세요(OpenVEX의 필수 필드입니다).
- [OpenVEX 명세](https://github.com/openvex/spec)는 VEX 문서에서 `justification`, `impact_statement` 및 기타 필드를 언제 어떻게 사용하는지 설명합니다. 이를 잘못 지정하면 유효하지 않은 문서가 됩니다. VEX 문서가 OpenVEX 명세를 준수하는지 확인하세요.

## 이미지에 VEX 문서 첨부하기

VEX 문서를 생성했으면 다음 방법으로 이미지에 첨부할 수 있습니다.

- 문서를 [증명](#attestation)으로 첨부합니다.
- 문서를 [이미지 파일 시스템](#image-filesystem)에 포함합니다.

이미지에 추가한 VEX 문서는 제거할 수 없습니다. 증명으로 첨부한 문서의 경우 새 VEX 문서를 생성하여 이미지에 다시 첨부할 수 있습니다. 이렇게 하면 이전 VEX 문서를 덮어씁니다(단, 증명이 제거되지는 않습니다). VEX 문서가 이미지의 파일 시스템에 포함된 이미지의 경우, VEX 문서를 변경하려면 이미지를 다시 빌드해야 합니다.

### 증명

VEX 문서를 증명으로 첨부하려면 `docker scout
attestation add` CLI 명령을 사용할 수 있습니다. VEX를 사용할 때 이미지에 예외를 첨부하는 방법으로는 증명이 권장됩니다. 이 방법에는 [containerd 이미지 저장소](../../desktop/features/containerd.md)와 이미지가 저장된 레지스트리 저장소에 대한 쓰기 권한이 필요합니다.

레지스트리에 이미 푸시된 이미지에도 증명을 첨부할 수 있습니다. 이미지를 다시 빌드하거나 푸시할 필요가 없습니다. 또한 예외가 이미지에 증명으로 첨부되어 있으면 사용자가 레지스트리에서 직접 이미지의 예외를 살펴볼 수 있습니다.

이미지에 증명을 첨부하려면 다음과 같이 합니다.

1. 이미지를 빌드하고 레지스트리에 푸시합니다.

    ```console
    $ docker build --provenance=true --sbom=true --tag <IMAGE> --push .
    ```

2. 예외를 이미지에 증명으로 첨부합니다.

    ```console
    $ docker scout attestation add \
      --file <cve-id>.vex.json \
      --predicate-type https://openvex.dev/ns/v0.2.0 \
      <IMAGE>
    ```

    이 명령의 옵션은 다음과 같습니다.

    - `--file`: VEX 문서의 위치와 파일 이름
    - `--predicate-type`: OpenVEX용 in-toto `predicateType`

### 이미지 파일 시스템

이미지를 빌드하기 전에 예외를 미리 알고 있다면 VEX 문서를 이미지 파일 시스템에 직접 포함하는 것이 좋은 방법입니다. 방법도 비교적 쉽습니다. Dockerfile에서 VEX 문서를 이미지로 `COPY`하기만 하면 됩니다. 증명과 달리 이 방법에는 containerd 이미지 저장소나 이미지 푸시 전 레지스트리에 대한 쓰기 권한이 필요하지 않습니다.

이 방식의 단점은 나중에 예외를 변경하거나 업데이트할 수 없다는 것입니다. 이미지 레이어는 변경할 수 없으므로 이미지의 파일 시스템에 넣은 것은 영원히 남습니다. 문서를 [증명](#attestation)으로 첨부하면 더 유연하게 관리할 수 있습니다.

!!! note "Note"

    증명이 있는 이미지의 경우 이미지 파일 시스템에 포함된 VEX 문서는 고려되지 않습니다. 이미지에 증명이 **하나라도** 있으면 Docker Scout는 이미지 파일 시스템이 아니라 증명에서만 예외를 찾습니다.

    이미지 파일 시스템에 포함된 VEX 문서를 사용하려면 이미지에서 증명을 제거해야 합니다. 이미지에 출처 증명이 자동으로 추가될 수 있다는 점에 유의하세요. 이미지에 증명이 추가되지 않도록 하려면, 이미지를 빌드할 때 `--provenance=false`와 `--sbom=false` 플래그를 사용하여 SBOM 증명과 출처 증명을 모두 명시적으로 비활성화할 수 있습니다.

이미지 파일 시스템에 VEX 문서를 포함하려면 이미지 빌드 과정에서 파일을 이미지로 `COPY`하세요. 다음 예제는 빌드 컨텍스트의 `.vex/` 아래에 있는 모든 VEX 문서를 이미지의 `/var/lib/db`로 복사하는 방법을 보여 줍니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM alpine
COPY .vex/* /var/lib/db/
```

VEX 문서의 파일 이름은 `*.vex.json` glob 패턴과 일치해야 합니다. 이미지 파일 시스템의 어디에 파일을 저장하는지는 중요하지 않습니다.

복사된 파일은 최종 이미지 파일 시스템의 일부여야 합니다. 다단계 빌드의 경우 문서가 최종 스테이지에 남아 있어야 합니다.
