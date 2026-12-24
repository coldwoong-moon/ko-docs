<!-- 원문: https://docs.docker.com/reference/cli/docker/context/update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context update

| 설명 | 컨텍스트 업데이트 |
| - | - |
| **사용법** | `docker context update [OPTIONS] CONTEXT` |

## 설명

기존 `context`를 업데이트합니다. [context create](create.md)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--description` |  | 컨텍스트의 설명 |
| `--docker` |  | docker 엔드포인트 설정 |

## 예제

### 기존 컨텍스트 업데이트하기

```console
$ docker context update \
    --description "some description" \
    --docker "host=tcp://myserver:2376,ca=~/ca-file,cert=~/cert-file,key=~/key-file" \
    my-context
```
