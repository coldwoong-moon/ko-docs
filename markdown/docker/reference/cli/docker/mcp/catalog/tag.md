<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/tag/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog tag

| 설명 | 카탈로그의 태그된 사본 생성 |
| - | - |
| **사용법** | `docker mcp catalog tag SOURCE_IMAGE[:TAG] TARGET_IMAGE[:TAG]` |

## 설명

기존 카탈로그에 새 이름이나 버전으로 태그를 지정해 새 카탈로그를 만듭니다. Docker 이미지에 태그를 지정하는 것과 비슷하게, 새 참조로 원본 카탈로그의 사본을 만듭니다.

## 예제

# 카탈로그에 새 버전으로 태그 지정하기

docker mcp catalog tag mcp/my-catalog:v1 mcp/my-catalog:v2

# 다른 이름으로 태그된 사본 만들기

docker mcp catalog tag mcp/team-catalog:latest mcp/prod-catalog:v1.0

# 버전을 명시하지 않고 태그 지정하기(latest 사용)

docker mcp catalog tag mcp/my-catalog mcp/my-catalog:backup
