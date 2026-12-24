<!-- 원문: https://docs.docker.com/reference/cli/docker/volume/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker volume rm

| 설명 | 하나 이상의 볼륨 제거 |
| - | - |
| **사용법** | `docker volume rm [OPTIONS] VOLUME [VOLUME...]` |
| **별칭** | `docker volume remove` |

## 설명

하나 이상의 볼륨을 제거합니다. 컨테이너가 사용 중인 볼륨은 제거할 수 없습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | (API 1.25+) 하나 이상의 볼륨을 강제로 제거 |

## 예제

```console
$ docker volume rm hello

hello
```
