<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/repo/list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout repo list

| 설명 | Docker Scout 저장소 목록 표시 |
| - | - |
| **사용법** | `docker scout repo list` |

## 설명

docker scout repo list 명령은 조직의 모든 저장소를 표시합니다.

ORG를 제공하지 않으면 기본으로 구성된 조직이 사용됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--filter` |  | 이름으로 저장소를 필터링할 정규 표현식 |
| `--only-disabled` |  | 비활성화된 저장소만 필터링 |
| `--only-enabled` |  | 활성화된 저장소만 필터링 |
| `--only-registry` |  | 특정 레지스트리만 필터링:<br>- hub.docker.com<br>- ecr (AWS ECR) |
| `--org` |  | Docker 조직의 네임스페이스 |
