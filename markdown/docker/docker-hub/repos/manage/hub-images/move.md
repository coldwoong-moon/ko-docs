<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/hub-images/move/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 저장소 간 이미지 이동하기

개인 프로젝트를 관리하든 조직에 기여하든, 여러 저장소에 있는 Docker 이미지를 통합하고 정리하면 워크플로를 간소화할 수 있습니다. 이 주제에서는 콘텐츠를 계속 이용할 수 있고 올바른 계정이나 네임스페이스 아래에 정리된 상태로 유지하면서 Docker Hub 저장소 사이에서 이미지를 이동하는 방법을 설명합니다.

!!! note "Note"

    대량 마이그레이션, 다중 아키텍처 이미지, 스크립트 기반 워크플로는 [Docker 이미지 대량 마이그레이션하기](bulk-migrate.md)를 참고하세요.

## 개인 계정에서 개인 계정으로

개인 저장소를 통합할 때는 처음 저장소에서 비공개 이미지를 풀한 다음 자신이 소유한 다른 저장소로 푸시할 수 있습니다. 비공개 이미지를 잃지 않으려면 다음 단계를 수행하세요.

1. 개인 구독으로 새 Docker 계정에 [가입합니다](https://app.docker.com/signup). (가입한 후 반드시 계정을 인증하세요.)
2. 원래 Docker 계정을 사용해 [Docker](https://app.docker.com/login)에 로그인합니다.
3. 이미지를 풀합니다.

    ```console
    $ docker pull namespace1/docker101tutorial
    ```

4. 예를 들어 다음과 같이 새로 만든 Docker 사용자 이름으로 비공개 이미지에 태그를 지정합니다.

    ```console
    $ docker tag namespace1/docker101tutorial new_namespace/docker101tutorial
    ```

5. CLI에서 `docker login`을 사용해 새로 만든 Docker 계정으로 로그인하고, 새로 태그를 지정한 비공개 이미지를 새 Docker 계정 네임스페이스에 푸시합니다.

    ```console
    $ docker push new_namespace/docker101tutorial
    ```

이전 계정에 있던 비공개 이미지를 이제 새 계정에서 사용할 수 있습니다.

## 개인 계정에서 조직으로

비공개 이미지를 잃지 않으려면 개인 계정에서 비공개 이미지를 풀해 자신이 소유한 조직에 푸시할 수 있습니다.

1. [Docker Hub](https://hub.docker.com)로 이동해 **My Hub**를 선택합니다.
2. 해당하는 조직을 선택하고 사용자 계정이 조직의 멤버인지 확인합니다.
3. 원래 Docker 계정을 사용해 [Docker Hub](https://hub.docker.com)에 로그인하고 이미지를 풀합니다.

    ```console
    $ docker pull namespace1/docker101tutorial
    ```

4. 새 조직 네임스페이스로 이미지에 태그를 지정합니다.

    ```console
    $ docker tag namespace1/docker101tutorial <new_org>/docker101tutorial
    ```

5. 새로 태그를 지정한 이미지를 새 조직 네임스페이스에 푸시합니다.

    ```console
    $ docker push new_org/docker101tutorial
    ```

사용자 계정에 있던 비공개 이미지를 이제 조직에서 사용할 수 있습니다.
