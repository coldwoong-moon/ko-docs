<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm update

| 설명 | swarm 업데이트 |
| - | - |
| **사용법** | `docker swarm update [OPTIONS]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

새 매개변수 값으로 swarm을 업데이트합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--autolock` |  | 매니저 자동 잠금 설정 변경(true\|false) |
| `--cert-expiry` | `2160h0m0s` | 노드 인증서의 유효 기간(ns\|us\|ms\|s\|m\|h) |
| `--dispatcher-heartbeat` | `5s` | 디스패처 하트비트 주기(ns\|us\|ms\|s\|m\|h) |
| `--external-ca` |  | 하나 이상의 인증서 서명 엔드포인트 사양 |
| `--max-snapshots` |  | (API 1.25+) 추가로 보존할 Raft 스냅샷 수 |
| `--snapshot-interval` | `10000` | (API 1.25+) Raft 스냅샷 사이의 로그 항목 수 |
| `--task-history-limit` | `5` | 태스크 기록 보존 한도 |

## 예제

```console
$ docker swarm update --cert-expiry 720h
```
