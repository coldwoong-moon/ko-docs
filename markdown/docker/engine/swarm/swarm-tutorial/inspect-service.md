<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/inspect-service/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm의 서비스 검사하기

Swarm에 [서비스를 배포](deploy-service.md)했다면 Docker CLI를 사용해 Swarm에서 실행 중인 서비스의 세부 정보를 볼 수 있습니다.

1. 아직 하지 않았다면 터미널을 열고 매니저 노드를 실행하는 머신에 ssh로 접속합니다. 예를 들어 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. `docker service inspect --pretty <SERVICE-ID>`를 실행해 서비스의 세부 정보를 읽기 쉬운 형식으로 표시합니다.

    `helloworld` 서비스의 세부 정보를 보려면 다음을 실행합니다.

    ```console
    [manager1]$ docker service inspect --pretty helloworld

    ID:     9uk4639qpg7npwf3fn2aasksr
    Name:		helloworld
    Service Mode:	REPLICATED
     Replicas:		1
    Placement:
    UpdateConfig:
     Parallelism:	1
    ContainerSpec:
     Image:		alpine
     Args:	ping docker.com
    Resources:
    Endpoint Mode:  vip
    ```

    !!! tip "Tip"

        서비스 세부 정보를 json 형식으로 반환하려면 `--pretty` 플래그 없이 같은 명령을 실행합니다.

    ```console
    [manager1]$ docker service inspect helloworld
    [
    {
        "ID": "9uk4639qpg7npwf3fn2aasksr",
        "Version": {
            "Index": 418
        },
        "CreatedAt": "2016-06-16T21:57:11.622222327Z",
        "UpdatedAt": "2016-06-16T21:57:11.622222327Z",
        "Spec": {
            "Name": "helloworld",
            "TaskTemplate": {
                "ContainerSpec": {
                    "Image": "alpine",
                    "Args": [
                        "ping",
                        "docker.com"
                    ]
                },
                "Resources": {
                    "Limits": {},
                    "Reservations": {}
                },
                "RestartPolicy": {
                    "Condition": "any",
                    "MaxAttempts": 0
                },
                "Placement": {}
            },
            "Mode": {
                "Replicated": {
                    "Replicas": 1
                }
            },
            "UpdateConfig": {
                "Parallelism": 1
            },
            "EndpointSpec": {
                "Mode": "vip"
            }
        },
        "Endpoint": {
            "Spec": {}
        }
    }
    ]
    ```

3. `docker service ps <SERVICE-ID>`를 실행해 서비스를 실행 중인 노드를 확인합니다.

    ```console
    [manager1]$ docker service ps helloworld

    NAME                                    IMAGE   NODE     DESIRED STATE  CURRENT STATE           ERROR               PORTS
    helloworld.1.8p1vev3fq5zm0mi8g0as41w35  alpine  worker2  Running        Running 3 minutes
    ```

    이 경우 `helloworld` 서비스의 인스턴스 하나가 `worker2` 노드에서 실행되고 있습니다. 매니저 노드에서 서비스가 실행되는 것으로 표시될 수도 있습니다. 기본적으로 Swarm의 매니저 노드는 워커 노드와 마찬가지로 태스크를 실행할 수 있습니다.

    Swarm은 서비스 태스크의 `DESIRED STATE`와 `CURRENT STATE`도 보여 주므로 태스크가 서비스 정의에 따라 실행되고 있는지 확인할 수 있습니다.

4. 태스크가 실행 중인 노드에서 `docker ps`를 실행해 태스크의 컨테이너에 관한 세부 정보를 확인합니다.

    !!! tip "Tip"

        `helloworld`가 매니저 노드가 아닌 다른 노드에서 실행 중이라면 그 노드에 ssh로 접속해야 합니다.

    ```console
    [worker2]$ docker ps

    CONTAINER ID        IMAGE               COMMAND             CREATED             STATUS              PORTS               NAMES
    e609dde94e47        alpine:latest       "ping docker.com"   3 minutes ago       Up 3 minutes                            helloworld.1.8p1vev3fq5zm0mi8g0as41w35
    ```

## 다음 단계

다음으로 Swarm에서 실행 중인 서비스의 규모를 변경합니다.

[규모 변경하기](scale-service.md)
