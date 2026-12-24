<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/deploy-service/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm에 서비스 배포하기

[Swarm을 만든](create-swarm.md) 다음 Swarm에 서비스를 배포할 수 있습니다. 이 튜토리얼에서는 [워커 노드도 추가](add-nodes.md)했지만, 서비스를 배포하는 데 반드시 필요한 것은 아닙니다.

1. 터미널을 열고 매니저 노드를 실행하는 머신에 ssh로 접속합니다. 예를 들어 이 튜토리얼에서는 `manager1`이라는 머신을 사용합니다.

2. 다음 명령을 실행합니다.

    ```console
    $ docker service create --replicas 1 --name helloworld alpine ping docker.com

    9uk4639qpg7npwf3fn2aasksr
    ```

    * `docker service create` 명령은 서비스를 만듭니다.
    * `--name` 플래그는 서비스 이름을 `helloworld`로 지정합니다.
    * `--replicas` 플래그는 원하는 상태로 실행 중인 인스턴스 1개를 지정합니다.
    * 인수 `alpine ping docker.com`은 서비스를 `ping docker.com` 명령을 실행하는 Alpine Linux 컨테이너로 정의합니다.

3. `docker service ls`를 실행해 실행 중인 서비스 목록을 확인합니다.

    ```console
    $ docker service ls

    ID            NAME        SCALE  IMAGE   COMMAND
    9uk4639qpg7n  helloworld  1/1    alpine  ping docker.com
    ```

## 다음 단계

이제 서비스를 검사할 준비가 되었습니다.

[서비스 검사하기](inspect-service.md)
