<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/add-nodes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm에 노드 추가하기

매니저 노드로 [Swarm을 만들었다면](create-swarm.md) 워커 노드를 추가할 준비가 된 것입니다.

1. 터미널을 열고 워커 노드를 실행할 머신에 ssh로 접속합니다. 이 튜토리얼에서는 `worker1`이라는 이름을 사용합니다.

2. [Swarm 만들기](create-swarm.md) 튜토리얼 단계의 `docker swarm init` 출력에서 나온 명령을 실행해 기존 Swarm에 참가한 워커 노드를 만듭니다.

    ```console
    $ docker swarm join \
      --token  SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
      192.168.99.100:2377

    This node joined a swarm as a worker.
    ```

    명령을 가지고 있지 않다면 매니저 노드에서 다음 명령을 실행해 워커용 참가 명령을 가져올 수 있습니다.

    ```console
    $ docker swarm join-token worker

    To add a worker to this swarm, run the following command:

        docker swarm join \
        --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
        192.168.99.100:2377
    ```

3. 터미널을 열고 두 번째 워커 노드를 실행할 머신에 ssh로 접속합니다. 이 튜토리얼에서는 `worker2`라는 이름을 사용합니다.

4. [Swarm 만들기](create-swarm.md) 튜토리얼 단계의 `docker swarm init` 출력에서 나온 명령을 실행해 기존 Swarm에 참가한 두 번째 워커 노드를 만듭니다.

    ```console
    $ docker swarm join \
      --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
      192.168.99.100:2377

    This node joined a swarm as a worker.
    ```

5. 터미널을 열고 매니저 노드가 실행되는 머신에 ssh로 접속한 다음 `docker node ls` 명령을 실행해 워커 노드를 확인합니다.

    ```console
    $ docker node ls
    ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
    03g1y59jwfg7cf99w4lt0f662    worker2   Ready   Active
    9j68exjopxe7wfl6yuxml7a7j    worker1   Ready   Active
    dxn1zf6l61qsb1josjja83ngz *  manager1  Ready   Active        Leader
    ```

    `MANAGER` 열은 Swarm의 매니저 노드를 나타냅니다. `worker1`과 `worker2`는 이 열의 상태가 비어 있으므로 워커 노드임을 알 수 있습니다.

    `docker node ls` 같은 Swarm 관리 명령은 매니저 노드에서만 동작합니다.

## 다음 단계

이제 Swarm은 매니저 하나와 워커 노드 두 개로 구성되어 있습니다. 다음으로 서비스를 배포합니다.

[서비스 배포하기](deploy-service.md)
