<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/secret/set/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp secret set

| 설명 | 로컬 OS 키체인에 시크릿 설정 |
| - | - |
| **사용법** | `docker mcp secret set key[=value]` |

## 설명

로컬 OS 키체인에 시크릿을 설정합니다.

## 예제

### STDIN으로 시크릿 전달하기

```console
echo my-secret-password > pwd.txt
cat pwd.txt | docker mcp secret set postgres_password
```
