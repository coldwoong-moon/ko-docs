<!-- 원문: https://docs.docker.com/build-cloud/release-notes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build Cloud 릴리스 노트

이 페이지에는 Docker Build Cloud 릴리스의 새 기능, 개선 사항, 알려진 문제, 버그 수정에 관한 정보가 있습니다.

## 2026-09-14

### 개선

- 클라우드 빌더가 이제 v0.32.2에서 업그레이드된 BuildKit v0.33.0을 실행합니다. 주요 변경 사항은 다음과 같습니다.

    - SBOM과 같이 내보내는 증명의 최대 크기가 40 MiB에서 80 MiB로 늘어났습니다. 이전에는 SBOM이 한도를 넘는 빌드가 `sbom.spdx.json exceeds 41943040 bytes`로 끝나는 오류와 함께 실패했습니다.
    - 내장 Dockerfile 프런트엔드를 [v1.27.0](https://github.com/moby/buildkit/releases/tag/dockerfile%2F1.27.0)으로 업데이트했습니다. 이 변경은 `# syntax=` 지시문으로 프런트엔드를 고정하지 않은 빌드에만 영향을 줍니다.
    - HTTP 소스 URL과 Git 번들 체크아웃에 포함된 자격 증명을 이제 빌드 진행 출력과 오류 메시지의 더 많은 위치에서 가립니다. [빌드 시크릿](../build/building/secrets.md)으로 자격 증명을 전달하는 빌드는 영향을 받지 않았습니다.
    - 분리된 `HEAD` 안내와 같은 Git 조언 메시지가 Git 컨텍스트와 `ADD` Git 소스의 빌드 출력에 더 이상 표시되지 않습니다. 다시 표시하려면 빌드 인수 `BUILDKIT_GIT_ADVICE=1`을 설정하세요.

    전체 변경 사항 목록은 [BuildKit 릴리스 노트](https://github.com/moby/buildkit/releases/tag/v0.33.0)를 참고하세요.

- Docker Build Cloud를 검증한 Buildx 버전이 v0.36.1에서 v0.37.0으로 올라갔습니다. Buildx는 Docker Build Cloud가 아니라 Docker Desktop 및 Docker Engine과 함께 배포되므로, 클라이언트 버전은 Docker를 설치한 방법에 따라 다릅니다. 클라이언트 측 변경 사항은 [Buildx 릴리스 노트](https://github.com/docker/buildx/releases)를 참고하세요.

### 버그 수정

- 원격 캐시를 사용하는 빌드를 동시에 실행할 때 `no active session for`가 포함된 오류가 발생할 수 있던 문제를 수정했습니다.
- `failed to apply diffs: snapshot does not exist` 오류가 발생할 수 있던 문제를 수정했습니다.
- 원격 캐시 익스포터가 캐시 링크를 아무 알림 없이 누락할 수 있던 문제를 수정했습니다.

## 2026-08-18

### 개선

- 클라우드 빌더가 이제 v0.32.1에서 업그레이드된 BuildKit v0.32.2를 실행합니다. 이 릴리스는 각 증명 매니페스트를 그것이 참조하는 이미지 매니페스트 다음에만 푸시하던 v0.32.1의 임시 해결책을 되돌립니다. BuildKit은 다시 OCI 배포 사양을 따르며, 이 사양에서는 참조하는 쪽(referrer)을 그 대상(subject)보다 먼저 푸시할 수 있습니다. 대상이 아직 없는 매니페스트를 레지스트리가 거부한다면 `--output type=image,oci-artifact=false`로 빌드하세요. 자세한 내용은 [BuildKit 릴리스 노트](https://github.com/moby/buildkit/releases/tag/v0.32.2)를 참고하세요.

- Docker Build Cloud를 검증한 Buildx 버전이 v0.36.0에서 v0.36.1로 올라갔습니다. 클라이언트 측 변경 사항은 [Buildx 릴리스 노트](https://github.com/docker/buildx/releases)를 참고하세요.

## 2026-08-03

### 개선

- 클라우드 빌더가 이제 v0.20.0에서 업그레이드된 BuildKit v0.32.1을 실행합니다. 새로운 빌드 기능, 성능 개선, 버그 수정이 담긴 BuildKit 마이너 릴리스 12개에 걸친 업그레이드입니다. 전체 변경 사항 목록은 [BuildKit 릴리스 노트](https://github.com/moby/buildkit/releases)를 참고하세요.

    이 범위에는 다음과 같은 기본 동작 변경이 포함됩니다. 각각은 `--output`으로 전달하는 [익스포터 어트리뷰트](../build/exporters/image-registry.md)이거나 `--attest`로 전달하는 [증명 어트리뷰트](../build/metadata/attestations/index.md)입니다.

    - 이미지 결과물이 이제 기본으로 OCI 미디어 타입을 사용합니다. 레지스트리가 OCI 미디어 타입을 지원하지 않으면 `--output type=image,oci-mediatypes=false`로 빌드하세요. 이 방법은 레지스트리가 OCI 미디어 타입을 지원할 때까지의 임시 조치로만 사용하세요.
    - 증명이 이제 기본으로 OCI 아티팩트 디스크립터를 사용합니다. 레지스트리가 OCI 아티팩트를 지원하지 않으면 `--output type=image,oci-artifact=false`로 빌드하세요. 이 어트리뷰트는 단수형이라는 점에 유의하세요.
    - [출처 증명](../build/metadata/attestations/slsa-provenance.md)의 기본값이 이제 SLSA v0.2가 아니라 v1이며, 이에 따라 프레디케이트 타입과 스키마가 모두 바뀝니다. CI 파이프라인에서 출처 증명을 검증한다면 다음 빌드 전에 검증 도구가 SLSA v1 프레디케이트를 지원하는지 확인하세요. 새 프레디케이트 타입을 인식하지 못하는 검증 도구는 명확하게 실패하는 대신 증명을 찾지 못했다고 보고할 수 있으며, 이는 공급망 검사를 눈에 띄지 않게 약화할 수 있습니다. 도구를 업데이트하는 동안 이전 형식을 유지하려면 `--attest type=provenance,version=v0.2`로 빌드하세요.

- Docker Build Cloud를 검증한 Buildx 버전이 v0.21.0에서 v0.36.0으로 올라갔습니다. Buildx는 빌드에 사용하는 클라이언트이며 Docker Build Cloud가 아니라 Docker Desktop 및 Docker Engine과 함께 배포되므로, 클라이언트 버전은 Docker를 설치한 방법에 따라 다릅니다. 클라우드 빌더로 빌드할 때 사용할 수 있는 클라이언트 측 기능은 [Buildx 릴리스 노트](https://github.com/docker/buildx/releases)를 참고하세요.

## 2025-12-19

### 버그 수정

- 클라우드 빌더로 [Docker Hardened Images](../dhi/index.md)를 빌드할 때 발생하던 오류를 수정했습니다.
- 많은 양의 데이터를 전송할 때 빌드가 gRPC 메시지 크기 오류로 실패하던 문제를 수정했습니다.
- 증명이나 서명이 OCI referrers 폴백을 통해 확인되는 이미지를 풀할 때 발생하던 500 오류를 수정했습니다. 이 폴백은 레지스트리가 referrers API를 직접 구현하지 않을 때 사용합니다.

## 2025-06-04

### 개선

- 빌드 타임아웃이 이제 모든 빌드에 적용되는 하나의 고정 한도가 아니라 구독 요금제에 따라 결정됩니다.

## 2025-04-29

### 개선

- 빌드 오류 메시지를 개선했습니다. Dockerfile이나 빌드 컨텍스트 때문에 발생한 실패를 이제 내부 오류가 아닌 빌드 오류로 보고합니다. 여기에는 거부된 기본 이미지 풀, 잘못된 스테이지 이름, 잘못된 `chmod` 및 `mkdir` 대상이 포함됩니다.

## 2025-04-09

### 개선

- 조직의 모든 빌드를 다루는 통합 클라우드 사용량 보고서를 추가했습니다.

## 2025-03-05

### 개선

- 빌드 사용량 보고서가 이제 사용자 지정 날짜 범위를 지원합니다.

## 2025-02-24

### 새 기능

조직의 클라우드 빌더에 대한 디스크 할당, 비공개 리소스 접근, 방화벽 설정을 구성할 수 있는 새로운 **Build settings** 페이지를 추가했습니다. 이러한 구성은 스토리지를 최적화하고, 비공개 레지스트리에 접근할 수 있게 하며, 외부로 나가는 네트워크 트래픽을 보호하는 데 도움이 됩니다.
