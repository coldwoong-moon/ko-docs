<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/scale-service/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm의 서비스 확장하기

Swarm에 [서비스를 배포](deploy-service.md)했다면 Docker CLI를 사용해 서비스의 컨테이너 수를 확장할 준비가 된 것입니다. 서비스에서 실행되는 컨테이너를 태스크라고 합니다.

1. 아직 하지 않았다면 터미널을 열고 매니저 노드를 실행하는 머신에 ssh로 접속합니다. 예를 들어 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. 다음 명령을 실행해 Swarm에서 실행 중인 서비스의 원하는 상태를 변경합니다.

    ```console
    $ docker service scale <SERVICE-ID>=<NUMBER-OF-TASKS>
    ```

    예를 들면 다음과 같습니다.

    ```console
    $ docker service scale helloworld=5

    helloworld scaled to 5
    ```

3. `docker service ps <SERVICE-ID>`를 실행해 업데이트된 태스크 목록을 확인합니다.

    ```console
    $ docker service ps helloworld

    NAME                                    IMAGE   NODE      DESIRED STATE  CURRENT STATE
    helloworld.1.8p1vev3fq5zm0mi8g0as41w35  alpine  worker2   Running        Running 7 minutes
    helloworld.2.c7a7tcdq5s0uk3qr88mf8xco6  alpine  worker1   Running        Running 24 seconds
    helloworld.3.6crl09vdcalvtfehfh69ogfb1  alpine  worker1   Running        Running 24 seconds
    helloworld.4.auky6trawmdlcne8ad8phb0f1  alpine  manager1  Running        Running 24 seconds
    helloworld.5.ba19kca06l18zujfwxyc5lkyn  alpine  worker2   Running        Running 24 seconds
    ```

    Swarm이 새 태스크 4개를 만들어 실행 중인 Alpine Linux 인스턴스가 총 5개로 확장된 것을 볼 수 있습니다. 태스크는 Swarm의 세 노드에 분산되어 있습니다. 하나는 `manager1`에서 실행되고 있습니다.

4. `docker ps`를 실행해 연결된 노드에서 실행 중인 컨테이너를 확인합니다. 다음 예는 `manager1`에서 실행 중인 태스크를 보여 줍니다.

    ```console
    $ docker ps

    CONTAINER ID        IMAGE               COMMAND             CREATED             STATUS              PORTS               NAMES
    528d68040f95        alpine:latest       "ping docker.com"   About a minute ago   Up About a minute                       helloworld.4.auky6trawmdlcne8ad8phb0f1
    ```

    다른 노드에서 실행 중인 컨테이너를 보려면 그 노드에 ssh로 접속해 `docker ps` 명령을 실행합니다.

## 다음 단계

이 시점에서 튜토리얼의 `helloworld` 서비스 사용은 끝났습니다. 다음으로 서비스를 삭제합니다.

[서비스 삭제하기](delete-service.md)
