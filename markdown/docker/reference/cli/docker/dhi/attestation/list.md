<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/attestation/list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi attestation list

| 설명 | Docker Hardened Image의 증명 목록 표시 |
| - | - |
| **사용법** | `docker dhi attestation list <image>` |

## 설명

Docker Hardened Image에 첨부된 모든 증명을 나열합니다.

이미지는 다음과 같이 지정할 수 있습니다.

- name:tag(예: nginx:1.27)
- namespace/name:tag(예: dhi/nginx:1.27)
- name@sha256:digest(예: nginx@sha256:abc123...)

태그를 제공하면 컨테이너 레지스트리에서 다이제스트를 확인합니다. 이미지가 멀티 플랫폼 인덱스인 경우 특정 플랫폼 매니페스트를 선택하려면 --platform을 사용합니다.

증명은 OCI Referrers API를 통해 Docker Scout 리퍼러 레지스트리에서 가져옵니다.

예는 다음과 같습니다.

# 태그로 이미지의 증명 나열하기

docker dhi attestation list dhi/nginx:1.27

# 특정 플랫폼의 증명 나열하기

docker dhi attestation list dhi/nginx:1.27 --platform linux/amd64

# 다이제스트로 이미지의 증명 나열하기

docker dhi attestation list dhi/nginx@sha256:abc123...

# predicate 타입으로 필터링하기

docker dhi attestation list dhi/nginx:1.27 --predicate-type <https://spdx.dev/Document>

# 여러 predicate 타입으로 필터링하기

docker dhi attestation list dhi/nginx:1.27 --predicate-type <https://spdx.dev/Document> --predicate-type <https://slsa.dev/provenance/v1>

# JSON 형식으로 출력하기

docker dhi attestation list dhi/nginx:1.27 --json

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--json` |  | JSON 형식으로 출력 |
| `--platform` |  | 필터링할 플랫폼(예: linux/amd64). 기본값은 Docker 데몬 플랫폼 |
| `--predicate-type` |  | predicate 타입으로 필터링(여러 번 지정 가능) |
