<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/profile/server/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp profile server ls

| 설명 | 전체 프로필의 서버 목록 표시 |
| - | - |
| **사용법** | `docker mcp profile server ls` |
| **별칭** | `docker mcp profile server list` |

## 설명

모든 서버를 프로필별로 묶어 나열합니다.

--filter를 사용해 쿼리와 일치하는 서버를 검색합니다(서버 이름에 대해 대소문자를 구분하지 않는 부분 문자열 일치). 필터는 key=value 형식을 사용합니다(예: name=github, profile=my-dev-env).

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --filter` |  | 출력 필터링(예: name=github, profile=my-dev-env) |
| `--format` | `human` | 지원되는 값: json, yaml, human. |

## 예제

# 모든 프로필의 모든 서버 나열하기

docker mcp profile server ls

# 이름으로 서버 필터링하기

docker mcp profile server ls --filter name=github

# 특정 프로필의 서버 표시하기

docker mcp profile server ls --filter profile=my-dev-env

# 여러 필터 결합하기(짧은 플래그 사용)

docker mcp profile server ls -f name=slack -f profile=my-dev-env

# JSON 형식으로 출력하기

docker mcp profile server ls --format json
