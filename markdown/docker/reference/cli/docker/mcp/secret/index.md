<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/secret/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp secret

| 설명 | 로컬 OS 키체인의 시크릿 관리 |
| - | - |

## 설명

로컬 OS 키체인의 시크릿을 관리합니다.

## 예제

### STDIN으로 시크릿 전달하기

> echo my-secret-password > pwd.txt
> cat pwd.txt | docker mcp secret set POSTGRES_PASSWORD

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker mcp secret ls`](ls.md) | 로컬 OS 키체인과 활성 Secrets Engine 공급자의 모든 시크릿 목록 표시 |
| [`docker mcp secret rm`](rm.md) | 로컬 OS 키체인에서 시크릿 제거 |
| [`docker mcp secret set`](set.md) | 로컬 OS 키체인에 시크릿 설정 |
