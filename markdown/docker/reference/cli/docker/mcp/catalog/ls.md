<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog ls

| 설명 | 구성된 모든 카탈로그 목록 표시 |
| - | - |
| **사용법** | `docker mcp catalog ls` |

## 설명

Docker 공식 카탈로그와 로컬에서 관리하는 카탈로그를 포함해 구성된 모든 카탈로그를 나열합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` |  | 출력 형식입니다. 지원되는 값: "json", "yaml". |

## 예제

# 모든 카탈로그 나열하기

docker mcp catalog ls

# 카탈로그를 JSON 형식으로 나열하기

docker mcp catalog ls --format=json
