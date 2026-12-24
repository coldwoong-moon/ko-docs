<!-- 원문: https://docs.docker.com/reference/cli/docker/container/diff/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container diff

| 설명 | 컨테이너 파일 시스템의 파일 또는 디렉터리 변경 사항 검사 |
| - | - |
| **사용법** | `docker container diff CONTAINER` |
| **별칭** | `docker diff` |

## 설명

컨테이너가 생성된 이후 컨테이너의 파일 시스템에서 변경된 파일과 디렉터리를 나열합니다. 세 가지 유형의 변경 사항이 추적됩니다.

| 기호 | 설명 |
|--------|---------------------------------|
| `A` | 파일 또는 디렉터리가 추가됨 |
| `D` | 파일 또는 디렉터리가 삭제됨 |
| `C` | 파일 또는 디렉터리가 변경됨 |

전체 또는 축약된 컨테이너 ID를 사용하거나 `docker run --name` 옵션으로 설정한 컨테이너 이름을 사용할 수 있습니다.

## 예제

`nginx` 컨테이너의 변경 사항을 검사합니다.

```console
$ docker diff 1fdfd1f54c1b

C /dev
C /dev/console
C /dev/core
C /dev/stdout
C /dev/fd
C /dev/ptmx
C /dev/stderr
C /dev/stdin
C /run
A /run/nginx.pid
C /var/lib/nginx/tmp
A /var/lib/nginx/tmp/client_body
A /var/lib/nginx/tmp/fastcgi
A /var/lib/nginx/tmp/proxy
A /var/lib/nginx/tmp/scgi
A /var/lib/nginx/tmp/uwsgi
C /var/log/nginx
A /var/log/nginx/access.log
A /var/log/nginx/error.log
```
