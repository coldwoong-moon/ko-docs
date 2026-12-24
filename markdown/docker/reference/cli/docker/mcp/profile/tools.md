<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/profile/tools/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp profile tools

| 설명 | 프로필의 서버에 대한 도구 허용 목록 관리 |
| - | - |
| **사용법** | `docker mcp profile tools <profile-id> [--enable <tool> ...] [--disable <tool> ...] [--enable-all <server> ...] [--disable-all <server> ...]` |

## 설명

프로필의 서버에 대한 도구 허용 목록을 관리합니다. 도구는 점 표기법으로 지정합니다: <serverName>.<toolName>

서버의 특정 도구를 활성화하려면 --enable을 사용합니다(여러 번 지정 가능).
서버의 특정 도구를 비활성화하려면 --disable을 사용합니다(여러 번 지정 가능).
서버의 모든 도구를 활성화하려면 --enable-all을 사용합니다(여러 번 지정 가능).
서버의 모든 도구를 비활성화하려면 --disable-all을 사용합니다(여러 번 지정 가능).

활성화된 도구를 보려면 다음을 사용합니다: docker mcp profile show <profile-id>

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--disable` |  | 특정 도구 비활성화: <serverName>.<toolName>(반복 가능) |
| `--disable-all` |  | 서버의 모든 도구 비활성화: <serverName>(반복 가능) |
| `--enable` |  | 특정 도구 활성화: <serverName>.<toolName>(반복 가능) |
| `--enable-all` |  | 서버의 모든 도구 활성화: <serverName>(반복 가능) |

## 예제

# 서버의 특정 도구 활성화하기

docker mcp profile tools my-profile --enable github.create_issue --enable github.list_repos

# 서버의 특정 도구 비활성화하기

docker mcp profile tools my-profile --disable github.create_issue --disable github.search_code

# 한 명령에서 활성화와 비활성화 함께 하기

docker mcp profile tools my-profile --enable github.create_issue --disable github.search_code

# 서버의 모든 도구 활성화하기

docker mcp profile tools my-profile --enable-all github

# 서버의 모든 도구 비활성화하기

docker mcp profile tools my-profile --disable-all github

# 프로필에서 활성화된 모든 도구 보기

docker mcp profile show my-profile
