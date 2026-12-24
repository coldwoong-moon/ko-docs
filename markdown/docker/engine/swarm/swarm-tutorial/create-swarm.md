<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/create-swarm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 만들기

[튜토리얼 설정](index.md) 단계를 완료하면 Swarm을 만들 준비가 된 것입니다. 호스트 머신에서 Docker Engine 데몬이 시작되어 있는지 확인하세요.

1. 터미널을 열고 매니저 노드를 실행할 머신에 ssh로 접속합니다. 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. 다음 명령을 실행해 새 Swarm을 만듭니다.

    ```console
    $ docker swarm init --advertise-addr <MANAGER-IP>
    ```

    이 튜토리얼에서 다음 명령은 `manager1` 머신에 Swarm을 만듭니다.

    ```console
    $ docker swarm init --advertise-addr 192.168.99.100
    Swarm initialized: current node (dxn1zf6l61qsb1josjja83ngz) is now a manager.

    To add a worker to this swarm, run the following command:

        docker swarm join \
        --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
        192.168.99.100:2377

    To add a manager to this swarm, run 'docker swarm join-token manager' and follow the instructions.
    ```

    `--advertise-addr` 플래그는 매니저 노드가 자신의 주소를 `192.168.99.100`으로 게시하도록 구성합니다. Swarm의 다른 노드는 이 IP 주소로 매니저에 접근할 수 있어야 합니다.

    출력에는 Swarm에 새 노드를 참가시키는 명령이 포함됩니다. 노드는 `--token` 플래그의 값에 따라 매니저나 워커로 참가합니다.

3. `docker info`를 실행해 Swarm의 현재 상태를 확인합니다.

    ```console
    $ docker info

    Containers: 2
    Running: 0
    Paused: 0
    Stopped: 2
      ...snip...
    Swarm: active
      NodeID: dxn1zf6l61qsb1josjja83ngz
      Is Manager: true
      Managers: 1
      Nodes: 1
      ...snip...
    ```

4. `docker node ls` 명령을 실행해 노드에 관한 정보를 확인합니다.

    ```console
    $ docker node ls

    ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
    dxn1zf6l61qsb1josjja83ngz *  manager1  Ready   Active        Leader

    ```

    노드 ID 옆의 `*`는 현재 이 노드에 연결되어 있음을 나타냅니다.

    Docker Engine Swarm 모드는 노드 이름을 머신 호스트 이름으로 자동 지정합니다. 이 튜토리얼의 이후 단계에서 다른 열을 다룹니다.

## 다음 단계

다음으로 클러스터에 노드 두 개를 더 추가합니다.

[노드 두 개 더 추가하기](add-nodes.md)
