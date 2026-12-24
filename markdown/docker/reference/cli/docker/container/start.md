<!-- 원문: https://docs.docker.com/reference/cli/docker/container/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container start

| 설명 | 중지된 컨테이너를 하나 이상 시작 |
| - | - |
| **사용법** | `docker container start [OPTIONS] CONTAINER [CONTAINER...]` |
| **별칭** | `docker start` |

## 설명

중지된 컨테이너를 하나 이상 시작합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --attach` |  | STDOUT/STDERR를 연결하고 시그널 전달 |
| `--checkpoint` |  | (실험적(데몬)) 이 체크포인트에서 복원 |
| `--checkpoint-dir` |  | (실험적(데몬)) 사용자 지정 체크포인트 저장 디렉터리 사용 |
| `--detach-keys` |  | 컨테이너에서 분리할 때 쓰는 키 시퀀스 재정의 |
| `-i, --interactive` |  | 컨테이너의 STDIN 연결 |

## 예제

```console
$ docker start my_container
```
