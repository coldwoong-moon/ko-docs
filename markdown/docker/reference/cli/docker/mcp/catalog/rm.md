<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog rm

| 설명 | 카탈로그 제거 |
| - | - |
| **사용법** | `docker mcp catalog rm <name>` |

## 설명

로컬에 구성된 카탈로그를 제거합니다. 카탈로그와 모든 서버 정의가 삭제됩니다. Docker 공식 카탈로그는 제거할 수 없습니다.

## 예제

# 카탈로그 제거하기

docker mcp catalog rm old-servers
