<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 서비스에 롤링 업데이트 적용하기

튜토리얼의 이전 단계에서 서비스의 인스턴스 수를 [확장](scale-service.md)했습니다. 이 단계에서는 Redis 7.4.0 컨테이너 태그를 기반으로 하는 서비스를 배포합니다. 그런 다음 롤링 업데이트를 사용해 Redis 7.4.1 컨테이너 이미지를 사용하도록 서비스를 업그레이드합니다.

1. 아직 하지 않았다면 터미널을 열고 매니저 노드를 실행하는 머신에 ssh로 접속합니다. 예를 들어 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. Redis 태그를 Swarm에 배포하고 업데이트 지연을 10초로 구성합니다. 다음 예에서는 이전 Redis 태그를 사용한다는 점에 유의하세요.

    ```console
    $ docker service create \
      --replicas 3 \
      --name redis \
      --update-delay 10s \
      redis:7.4.0

    0u6a4s31ybk7yw2wyvtikmu50
    ```

    롤링 업데이트 정책은 서비스를 배포할 때 구성합니다.

    `--update-delay` 플래그는 서비스 태스크 또는 태스크 집합의 업데이트 사이에 두는 시간 지연을 구성합니다. 시간 `T`는 초 수 `Ts`, 분 수 `Tm`, 시간 수 `Th`를 조합해 나타낼 수 있습니다. 따라서 `10m30s`는 10분 30초의 지연을 나타냅니다.

    기본적으로 스케줄러는 한 번에 태스크 1개를 업데이트합니다. `--update-parallelism` 플래그를 전달해 스케줄러가 동시에 업데이트하는 최대 서비스 태스크 수를 구성할 수 있습니다.

    기본적으로 개별 태스크의 업데이트가 `RUNNING` 상태를 반환하면 스케줄러는 모든 태스크가 업데이트될 때까지 다른 태스크의 업데이트를 스케줄링합니다. 업데이트 중 언제든 태스크가 `FAILED`를 반환하면 스케줄러는 업데이트를 일시 중지합니다. `docker service create`나 `docker service update`의 `--update-failure-action` 플래그를 사용해 이 동작을 제어할 수 있습니다.

3. `redis` 서비스를 검사합니다.

    ```console
    $ docker service inspect --pretty redis

    ID:             0u6a4s31ybk7yw2wyvtikmu50
    Name:           redis
    Service Mode:   Replicated
     Replicas:      3
    Placement:
     Strategy:	    Spread
    UpdateConfig:
     Parallelism:   1
     Delay:         10s
    ContainerSpec:
     Image:         redis:7.4.0
    Resources:
    Endpoint Mode:  vip
    ```

4. 이제 `redis`의 컨테이너 이미지를 업데이트할 수 있습니다. Swarm 매니저는 `UpdateConfig` 정책에 따라 노드에 업데이트를 적용합니다.

    ```console
    $ docker service update --image redis:7.4.1 redis
    redis
    ```

    스케줄러는 기본적으로 다음과 같이 롤링 업데이트를 적용합니다.

    * 첫 번째 태스크를 중지합니다.
    * 중지된 태스크의 업데이트를 스케줄링합니다.
    * 업데이트된 태스크의 컨테이너를 시작합니다.
    * 태스크 업데이트가 `RUNNING`을 반환하면 지정된 지연 시간 동안 기다린 다음 다음 태스크를 시작합니다.
    * 업데이트 중 언제든 태스크가 `FAILED`를 반환하면 업데이트를 일시 중지합니다.

5. `docker service inspect --pretty redis`를 실행해 원하는 상태의 새 이미지를 확인합니다.

    ```console
    $ docker service inspect --pretty redis

    ID:             0u6a4s31ybk7yw2wyvtikmu50
    Name:           redis
    Service Mode:   Replicated
     Replicas:      3
    Placement:
     Strategy:	    Spread
    UpdateConfig:
     Parallelism:   1
     Delay:         10s
    ContainerSpec:
     Image:         redis:7.4.1
    Resources:
    Endpoint Mode:  vip
    ```

    실패로 인해 업데이트가 일시 중지되었다면 `service inspect`의 출력에 표시됩니다.

    ```console
    $ docker service inspect --pretty redis

    ID:             0u6a4s31ybk7yw2wyvtikmu50
    Name:           redis
    ...snip...
    Update status:
     State:      paused
     Started:    11 seconds ago
     Message:    update paused due to failure or early termination of task 9p7ith557h8ndf0ui9s0q951b
    ...snip...
    ```

    일시 중지된 업데이트를 다시 시작하려면 `docker service update <SERVICE-ID>`를 실행합니다. 예는 다음과 같습니다.

    ```console
    $ docker service update redis
    ```

    특정 업데이트 실패가 반복되지 않게 하려면 `docker service update`에 플래그를 전달해 서비스를 다시 구성해야 할 수 있습니다.

6. `docker service ps <SERVICE-ID>`를 실행해 롤링 업데이트를 지켜봅니다.

    ```console
    $ docker service ps redis

    NAME                                   IMAGE        NODE       DESIRED STATE  CURRENT STATE            ERROR
    redis.1.dos1zffgeofhagnve8w864fco      redis:7.4.1  worker1    Running        Running 37 seconds
     \_ redis.1.88rdo6pa52ki8oqx6dogf04fh  redis:7.4.0  worker2    Shutdown       Shutdown 56 seconds ago
    redis.2.9l3i4j85517skba5o7tn5m8g0      redis:7.4.1  worker2    Running        Running About a minute
     \_ redis.2.66k185wilg8ele7ntu8f6nj6i  redis:7.4.0  worker1    Shutdown       Shutdown 2 minutes ago
    redis.3.egiuiqpzrdbxks3wxgn8qib1g      redis:7.4.1  worker1    Running        Running 48 seconds
     \_ redis.3.ctzktfddb2tepkr45qcmqln04  redis:7.4.0  mmanager1  Shutdown       Shutdown 2 minutes ago
    ```

    Swarm이 모든 태스크를 업데이트하기 전에는 일부는 `redis:7.4.0`을, 다른 일부는 `redis:7.4.1`을 실행하고 있는 것을 볼 수 있습니다. 위 출력은 롤링 업데이트가 완료된 상태를 보여 줍니다.

## 다음 단계

다음으로 Swarm의 노드를 드레인하는 방법을 알아봅니다.

[노드 드레인하기](drain-node.md)
