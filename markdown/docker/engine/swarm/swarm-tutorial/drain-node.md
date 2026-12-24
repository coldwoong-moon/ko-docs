<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/drain-node/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm의 노드 드레인하기

튜토리얼의 이전 단계에서는 모든 노드가 `Active` 가용성으로 실행되었습니다. Swarm 매니저는 모든 `Active` 노드에 태스크를 할당할 수 있으므로, 지금까지는 모든 노드가 태스크를 받을 수 있었습니다.

계획된 유지 관리 시간처럼 때로는 노드의 가용성을 `Drain`으로 설정해야 합니다. `Drain` 가용성은 노드가 Swarm 매니저로부터 새 태스크를 받지 못하게 합니다. 또한 매니저가 해당 노드에서 실행 중인 태스크를 중지하고 가용성이 `Active`인 노드에서 복제본 태스크를 시작한다는 뜻이기도 합니다.

!!! important "Important"

    : 

    노드를 `Drain`으로 설정해도 `docker run`, `docker compose up`, Docker Engine API로 만든 것과 같은 독립 실행형 컨테이너는 그 노드에서 제거되지 않습니다. `Drain`을 포함한 노드의 상태는 노드가 Swarm 서비스 워크로드를 스케줄링하는 능력에만 영향을 줍니다.

1. 아직 하지 않았다면 터미널을 열고 매니저 노드를 실행하는 머신에 ssh로 접속합니다. 예를 들어 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. 모든 노드가 활성 상태로 사용 가능한지 확인합니다.

    ```console
    $ docker node ls

    ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
    1bcef6utixb0l0ca7gxuivsj0    worker2   Ready   Active
    38ciaotwjuritcdtn9npbnkuz    worker1   Ready   Active
    e216jshn25ckzbvmwlnh5jr3g *  manager1  Ready   Active        Leader
    ```

3. [롤링 업데이트](rolling-update.md) 튜토리얼의 `redis` 서비스가 아직 실행 중이 아니라면 지금 시작합니다.

    ```console
    $ docker service create --replicas 3 --name redis --update-delay 10s redis:7.4.0

    c5uo6kdmzpon37mgj9mwglcfw
    ```

4. `docker service ps redis`를 실행해 Swarm 매니저가 여러 노드에 태스크를 어떻게 할당했는지 확인합니다.

    ```console
    $ docker service ps redis

    NAME                               IMAGE        NODE     DESIRED STATE  CURRENT STATE
    redis.1.7q92v0nr1hcgts2amcjyqg3pq  redis:7.4.0  manager1 Running        Running 26 seconds
    redis.2.7h2l8h3q3wqy5f66hlv9ddmi6  redis:7.4.0  worker1  Running        Running 26 seconds
    redis.3.9bg7cezvedmkgg6c8yzvbhwsd  redis:7.4.0  worker2  Running        Running 26 seconds
    ```

    이 경우 Swarm 매니저는 각 노드에 태스크를 하나씩 분산했습니다. 환경에 따라 노드에 태스크가 다르게 분산될 수 있습니다.

5. `docker node update --availability drain <NODE-ID>`를 실행해 태스크가 할당된 노드를 드레인합니다.

    ```console
    $ docker node update --availability drain worker1

    worker1
    ```

6. 노드를 검사해 가용성을 확인합니다.

    ```console
    $ docker node inspect --pretty worker1

    ID:         38ciaotwjuritcdtn9npbnkuz
    Hostname:		worker1
    Status:
     State:			Ready
     Availability:		Drain
    ...snip...
    ```

    드레인된 노드의 `Availability`에는 `Drain`이 표시됩니다.

7. `docker service ps redis`를 실행해 Swarm 매니저가 `redis` 서비스의 태스크 할당을 어떻게 업데이트했는지 확인합니다.

    ```console
    $ docker service ps redis

    NAME                                    IMAGE        NODE      DESIRED STATE  CURRENT STATE           ERROR
    redis.1.7q92v0nr1hcgts2amcjyqg3pq       redis:7.4.0  manager1  Running        Running 4 minutes
    redis.2.b4hovzed7id8irg1to42egue8       redis:7.4.0  worker2   Running        Running About a minute
     \_ redis.2.7h2l8h3q3wqy5f66hlv9ddmi6   redis:7.4.0  worker1   Shutdown       Shutdown 2 minutes ago
    redis.3.9bg7cezvedmkgg6c8yzvbhwsd       redis:7.4.0  worker2   Running        Running 4 minutes
    ```

    Swarm 매니저는 가용성이 `Drain`인 노드에서 태스크를 종료하고 가용성이 `Active`인 노드에 새 태스크를 만들어 원하는 상태를 유지합니다.

8. `docker node update --availability active <NODE-ID>`를 실행해 드레인된 노드를 활성 상태로 되돌립니다.

    ```console
    $ docker node update --availability active worker1

    worker1
    ```

9. 노드를 검사해 업데이트된 상태를 확인합니다.

    ```console
    $ docker node inspect --pretty worker1

    ID:         38ciaotwjuritcdtn9npbnkuz
    Hostname:		worker1
    Status:
     State:			Ready
     Availability:		Active
    ...snip...
    ```

    노드의 가용성을 다시 `Active`로 설정하면 다음과 같은 경우 새 태스크를 받을 수 있습니다.

    * 확장을 위해 서비스를 업데이트하는 동안
    * 롤링 업데이트 중
    * 다른 노드의 가용성을 `Drain`으로 설정할 때
    * 다른 활성 노드에서 태스크가 실패할 때

## 다음 단계

다음으로 Swarm 모드 라우팅 메시를 사용하는 방법을 알아봅니다.

[Swarm 모드 라우팅 메시 사용하기](../ingress.md)
