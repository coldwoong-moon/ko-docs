<!-- 원문: https://docs.docker.com/engine/swarm/how-swarm-mode-works/swarm-task-states/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 태스크 상태

Docker를 사용하면 태스크를 시작할 수 있는 서비스를 만들 수 있습니다. 서비스는 원하는 상태에 대한 설명이고, 태스크는 작업을 수행합니다. 작업은 다음 순서로 Swarm 노드에 스케줄링됩니다.

1. `docker service create`를 사용해 서비스를 만듭니다.
2. 요청이 Docker 매니저 노드로 전달됩니다.
3. Docker 매니저 노드가 특정 노드에서 서비스를 실행하도록 스케줄링합니다.
4. 각 서비스는 여러 태스크를 시작할 수 있습니다.
5. 각 태스크에는 `NEW`, `PENDING`, `COMPLETE` 같은 상태가 있는 수명 주기가 있습니다.

태스크는 완료될 때까지 한 번 실행되는 실행 단위입니다. 태스크가 중지되면 다시 실행되지 않지만, 새 태스크가 그 자리를 대신할 수 있습니다.

태스크는 완료되거나 실패할 때까지 여러 상태를 거쳐 진행됩니다. 태스크는 `NEW` 상태로 초기화됩니다. 태스크는 여러 상태를 거쳐 앞으로 진행되며 상태가 뒤로 돌아가지 않습니다. 예를 들어 태스크는 `COMPLETE`에서 `RUNNING`으로 바뀌는 일이 없습니다.

태스크는 다음 순서로 상태를 거칩니다.

| 태스크 상태 | 설명                                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| `NEW`       | 태스크가 초기화되었습니다.                                                                                  |
| `PENDING`   | 태스크를 위한 자원이 할당되었습니다.                                                                        |
| `ASSIGNED`  | Docker가 태스크를 노드에 할당했습니다.                                                                      |
| `ACCEPTED`  | 워커 노드가 태스크를 수락했습니다. 워커 노드가 태스크를 거부하면 상태가 `REJECTED`로 바뀝니다.              |
| `READY`     | 워커 노드가 태스크를 시작할 준비가 되었습니다.                                                              |
| `PREPARING` | Docker가 태스크를 준비하고 있습니다.                                                                        |
| `STARTING`  | Docker가 태스크를 시작하고 있습니다.                                                                        |
| `RUNNING`   | 태스크가 실행되고 있습니다.                                                                                 |
| `COMPLETE`  | 태스크가 오류 코드 없이 종료되었습니다.                                                                     |
| `FAILED`    | 태스크가 오류 코드와 함께 종료되었습니다.                                                                   |
| `SHUTDOWN`  | Docker가 태스크에 종료를 요청했습니다.                                                                      |
| `REJECTED`  | 워커 노드가 태스크를 거부했습니다.                                                                          |
| `ORPHANED`  | 노드가 너무 오래 내려가 있었습니다.                                                                         |
| `REMOVE`    | 태스크가 종료 상태는 아니지만 연결된 서비스가 제거되거나 축소되었습니다.                                    |

## 태스크 상태 보기

태스크의 상태를 가져오려면 `docker service ps <service-name>`을 실행합니다. `CURRENT STATE` 필드는 태스크의 상태와 그 상태로 있었던 시간을 보여 줍니다.

```console
$ docker service ps webserver
ID             NAME              IMAGE    NODE        DESIRED STATE  CURRENT STATE            ERROR                              PORTS
owsz0yp6z375   webserver.1       nginx    UbuntuVM    Running        Running 44 seconds ago
j91iahr8s74p    \_ webserver.1   nginx    UbuntuVM    Shutdown       Failed 50 seconds ago    "No such container: webserver.…"
7dyaszg13mw2    \_ webserver.1   nginx    UbuntuVM    Shutdown       Failed 5 hours ago       "No such container: webserver.…"
```

## 다음에 볼 내용

- [Swarm 태스크 알아보기](https://github.com/moby/swarmkit/blob/master/design/task_model.md)
