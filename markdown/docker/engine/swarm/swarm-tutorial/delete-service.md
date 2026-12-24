<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/delete-service/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm에서 실행 중인 서비스 삭제하기

튜토리얼의 나머지 단계에서는 `helloworld` 서비스를 사용하지 않으므로 이제 Swarm에서 이 서비스를 삭제할 수 있습니다.

1. 아직 하지 않았다면 터미널을 열고 매니저 노드를 실행하는 머신에 ssh로 접속합니다. 예를 들어 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. `docker service rm helloworld`를 실행해 `helloworld` 서비스를 제거합니다.

    ```console
    $ docker service rm helloworld

    helloworld
    ```

3. `docker service inspect <SERVICE-ID>`를 실행해 Swarm 매니저가 서비스를 제거했는지 확인합니다. CLI는 서비스를 찾을 수 없다는 메시지를 반환합니다.

    ```console
    $ docker service inspect helloworld
    []
    Status: Error: no such service: helloworld, Code: 1
    ```

4. 서비스가 더 이상 존재하지 않더라도 태스크 컨테이너를 정리하는 데는 몇 초가 걸립니다. 노드에서 `docker ps`를 사용해 태스크가 제거된 시점을 확인할 수 있습니다.

    ```console
    $ docker ps

    CONTAINER ID        IMAGE               COMMAND                  CREATED             STATUS              PORTS     NAMES
    db1651f50347        alpine:latest       "ping docker.com"        44 minutes ago      Up 46 seconds                 helloworld.5.9lkmos2beppihw95vdwxy1j3w
    43bf6e532a92        alpine:latest       "ping docker.com"        44 minutes ago      Up 46 seconds                 helloworld.3.a71i8rp6fua79ad43ycocl4t2
    5a0fb65d8fa7        alpine:latest       "ping docker.com"        44 minutes ago      Up 45 seconds                 helloworld.2.2jpgensh7d935qdc857pxulfr
    afb0ba67076f        alpine:latest       "ping docker.com"        44 minutes ago      Up 46 seconds                 helloworld.4.1c47o7tluz7drve4vkm2m5olx
    688172d3bfaa        alpine:latest       "ping docker.com"        45 minutes ago      Up About a minute             helloworld.1.74nbhb3fhud8jfrhigd7s29we

    $ docker ps
    CONTAINER ID        IMAGE               COMMAND                  CREATED             STATUS              PORTS     NAMES

    ```

## 다음 단계

다음으로 새 서비스를 설정하고 롤링 업데이트를 적용합니다.

[롤링 업데이트 적용하기](rolling-update.md)
