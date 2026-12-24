<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/attestation/add/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout attestation add

| 설명 | 이미지에 증명 추가 |
| - | - |
| **사용법** | `docker scout attestation add OPTIONS IMAGE [IMAGE...]` |
| **별칭** | `docker scout attest add` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

docker scout attestation add 명령은 이미지에 증명(attestation)을 추가합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--file` |  | 첨부할 증명의 파일 위치 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `--predicate-type` |  | 증명의 predicate-type |
| `--referrer` |  | OCI referrer API를 사용해 증명 푸시 |
| `--referrer-repository` | `registry.scout.docker.com` | referrer를 푸시할 저장소 |
