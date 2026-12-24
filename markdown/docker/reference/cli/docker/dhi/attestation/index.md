<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/attestation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi attestation

| 설명 | Docker Hardened Images의 증명 보기 |
| - | - |
| **별칭** | `docker dhi attest` `docker dhi a` |

## 설명

Docker Hardened Images에 첨부된 증명을 나열하고 검사하는 명령입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--org` |  | Docker Hub 조직(구성을 재정의) |

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker dhi attestation get`](get.md) | Docker Hardened Image의 증명 가져오기 |
| [`docker dhi attestation list`](list.md) | Docker Hardened Image의 증명 목록 표시 |
| [`docker dhi attestation sbom`](sbom.md) | Docker Hardened Image의 SPDX SBOM 표시 |
