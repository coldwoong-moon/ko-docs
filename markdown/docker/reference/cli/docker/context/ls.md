<!-- 원문: https://docs.docker.com/reference/cli/docker/context/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context ls

| 설명 | 컨텍스트 목록 표시 |
| - | - |
| **사용법** | `docker context ls [OPTIONS]` |
| **별칭** | `docker context list` |

## 설명

컨텍스트 목록을 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-q, --quiet` |  | 컨텍스트 이름만 표시 |

## 예제

`docker context ls`를 사용해 모든 컨텍스트를 출력합니다. 현재 활성 컨텍스트는 `*`로 표시됩니다.

```console
$ docker context ls

NAME                DESCRIPTION                               DOCKER ENDPOINT                      ORCHESTRATOR
default *           Current DOCKER_HOST based configuration   unix:///var/run/docker.sock          swarm
production                                                    tcp:///prod.corp.example.com:2376
staging                                                       tcp:///stage.corp.example.com:2376
```
