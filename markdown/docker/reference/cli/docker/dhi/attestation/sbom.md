<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/attestation/sbom/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi attestation sbom

| 설명 | Docker Hardened Image의 SPDX SBOM 표시 |
| - | - |
| **사용법** | `docker dhi attestation sbom <image>` |

## 설명

Docker Hardened Image에 첨부된 SPDX SBOM 증명을 사람이 읽기 쉬운 형식으로 표시합니다.

이 명령은 OCI Referrers API에서 SPDX SBOM 증명을 가져와 SPDX 문서를 추출하고, 패키지 표가 포함된 요약을 표시합니다.

이미지는 다음과 같이 지정할 수 있습니다.

- name:tag(예: nginx:1.27)
- namespace/name:tag(예: dhi/nginx:1.27)
- name@sha256:digest(예: nginx@sha256:abc123...)

예는 다음과 같습니다.

# 이미지의 SBOM 표시하기

docker dhi attestation sbom dhi/nginx:1.27

# 특정 플랫폼의 SBOM 표시하기

docker dhi attestation sbom dhi/nginx:1.27 --platform linux/amd64

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--platform` |  | 필터링할 플랫폼(예: linux/amd64). 기본값은 Docker 데몬 플랫폼 |
