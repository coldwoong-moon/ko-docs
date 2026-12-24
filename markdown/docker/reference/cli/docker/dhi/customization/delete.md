<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/customization/delete/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi customization delete

| 설명 | 하나 이상의 사용자 지정 삭제 |
| - | - |
| **사용법** | `docker dhi customization delete <id> [id...]` |

## 설명

ID로 지정한 하나 이상의 Docker Hardened Images 사용자 지정을 삭제합니다.

여러 ID를 위치 인수로 지정할 수 있습니다.

예는 다음과 같습니다.

# 단일 사용자 지정 삭제하기

docker dhi customization delete abc123

# 여러 사용자 지정 삭제하기

docker dhi customization delete abc123 def456 ghi789

# 확인 프롬프트 없이 삭제하기

docker dhi customization delete abc123 def456 --force

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 확인 프롬프트를 건너뜁니다. 존재하지 않는 ID가 있으면 중단합니다. |
