<!-- 원문: https://docs.docker.com/reference/cli/docker/stack/deploy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker stack deploy

| 설명 | 새 스택 배포 또는 기존 스택 업데이트 |
| - | - |
| **사용법** | `docker stack deploy [OPTIONS] STACK` |
| **별칭** | `docker stack up` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

swarm에서 `compose` 파일로 스택을 생성하고 업데이트합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-c, --compose-file`](#compose-file) |  | (API 1.25+) Compose 파일의 경로, 또는 표준 입력에서 읽으려면 `-` |
| `-d, --detach` | `true` | 스택 서비스가 수렴할 때까지 기다리지 않고 즉시 종료 |
| `--prune` |  | (API 1.27+) 더 이상 참조되지 않는 서비스 정리 |
| `-q, --quiet` |  | 진행 상황 출력 숨기기 |
| `--resolve-image` | `always` | (API 1.30+) 레지스트리를 조회해 이미지 다이제스트와 지원 플랫폼 확인(`always`, `changed`, `never`) |
| `--with-registry-auth` |  | Swarm 에이전트에 레지스트리 인증 정보 전송 |

## 예제

### Compose 파일(--compose-file) {#compose-file}

`deploy` 명령은 Compose 파일 버전 `3.0` 이상을 지원합니다.

```console
$ docker stack deploy --compose-file docker-compose.yml vossibility

Ignoring unsupported options: links

Creating network vossibility_vossibility
Creating network vossibility_default
Creating service vossibility_nsqd
Creating service vossibility_logstash
Creating service vossibility_elasticsearch
Creating service vossibility_kibana
Creating service vossibility_ghollector
Creating service vossibility_lookupd
```

`--compose-file -`을 사용해 Compose 파일을 표준 입력으로 제공할 수도 있습니다.

```console
$ cat docker-compose.yml | docker stack deploy --compose-file - vossibility

Ignoring unsupported options: links

Creating network vossibility_vossibility
Creating network vossibility_default
Creating service vossibility_nsqd
Creating service vossibility_logstash
Creating service vossibility_elasticsearch
Creating service vossibility_kibana
Creating service vossibility_ghollector
Creating service vossibility_lookupd
```

구성이 여러 Compose 파일(예: 기본 구성과 환경별 재정의)로 나뉘어 있으면 `--compose-file` 플래그를 여러 개 제공할 수 있습니다.

```console
$ docker stack deploy --compose-file docker-compose.yml -c docker-compose.prod.yml vossibility

Ignoring unsupported options: links

Creating network vossibility_vossibility
Creating network vossibility_default
Creating service vossibility_nsqd
Creating service vossibility_logstash
Creating service vossibility_elasticsearch
Creating service vossibility_kibana
Creating service vossibility_ghollector
Creating service vossibility_lookupd
```

서비스가 올바르게 생성되었는지 확인할 수 있습니다.

```console
$ docker service ls

ID            NAME                               MODE        REPLICAS  IMAGE
29bv0vnlm903  vossibility_lookupd                replicated  1/1       nsqio/nsq@sha256:eeba05599f31eba418e96e71e0984c3dc96963ceb66924dd37a47bf7ce18a662
4awt47624qwh  vossibility_nsqd                   replicated  1/1       nsqio/nsq@sha256:eeba05599f31eba418e96e71e0984c3dc96963ceb66924dd37a47bf7ce18a662
4tjx9biia6fs  vossibility_elasticsearch          replicated  1/1       elasticsearch@sha256:12ac7c6af55d001f71800b83ba91a04f716e58d82e748fa6e5a7359eed2301aa
7563uuzr9eys  vossibility_kibana                 replicated  1/1       kibana@sha256:6995a2d25709a62694a937b8a529ff36da92ebee74bafd7bf00e6caf6db2eb03
9gc5m4met4he  vossibility_logstash               replicated  1/1       logstash@sha256:2dc8bddd1bb4a5a34e8ebaf73749f6413c101b2edef6617f2f7713926d2141fe
axqh55ipl40h  vossibility_vossibility-collector  replicated  1/1       icecrime/vossibility-collector@sha256:f03f2977203ba6253988c18d04061c5ec7aab46bca9dfd89a9a1fa4500989fba
```
