<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/extensions/share/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 공유하기

Docker Hub에서 확장 이미지에 접근할 수 있게 되면, 이미지에 접근할 수 있는 사람은 누구나 확장을 설치할 수 있습니다.

사람들은 터미널에 `docker extension install my/awesome-extension:latest`를 입력해 확장을 설치할 수 있습니다.

하지만 이 방법은 설치 전에 확장의 미리 보기를 제공하지 않습니다.

## 공유 URL 만들기

Docker에서는 URL을 사용해 확장을 공유할 수 있습니다.

사람들이 이 URL로 이동하면 Docker Desktop이 열리고, Marketplace의 확장과 같은 방식으로 확장의 미리 보기가 표시됩니다. 그런 다음 미리 보기에서 **Install**을 선택할 수 있습니다.

이 링크를 생성하려면 다음 중 하나를 수행하세요.

- 다음 명령을 실행합니다.

    ```console
    $ docker extension share my/awesome-extension:0.0.1
    ```

- 확장을 로컬에 설치한 후 **Manage** 탭으로 이동해 **Share**를 선택합니다.

!!! note "Note"

    확장 설명이나 스크린샷 등의 미리 보기는 [확장 레이블](labels.md)을 사용해 만들어집니다.
