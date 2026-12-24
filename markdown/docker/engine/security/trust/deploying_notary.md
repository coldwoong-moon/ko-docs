<!-- 원문: https://docs.docker.com/engine/security/trust/deploying_notary/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose로 Notary 서버 배포하기

Notary 서버를 배포하는 가장 쉬운 방법은 Docker Compose를 사용하는 것입니다. 이 페이지의 절차를 따르려면 이미 [Docker Compose를 설치](../../../compose/install/index.md)했어야 합니다.

1. Notary 저장소를 복제합니다.

    ```console
    $ git clone https://github.com/theupdateframework/notary.git
    ```

2. 샘플 인증서로 Notary 서버를 빌드하고 시작합니다.

    ```console
    $ docker compose up -d 
    ```

    Notary 서버를 배포하는 방법에 대한 더 자세한 문서는 [Notary 서비스 실행 방법](https://github.com/theupdateframework/notary/blob/master/docs/running_a_service.md)과 [Notary 저장소](https://github.com/theupdateframework/notary)를 참고하세요.

3. Notary 서버와 상호 작용하기 전에 Docker 또는 Notary 클라이언트가 Notary 서버의 인증서를 신뢰하는지 확인합니다.

사용하는 클라이언트에 따라 [Docker](https://docs.docker.com/reference/cli/docker/#notary) 또는 [Notary](https://github.com/docker/notary#using-notary)의 안내를 참고하세요.

## 프로덕션에서 Notary를 사용하려는 경우

이 페이지의 Compose 샘플은 로컬 테스트용이며 샘플 인증서를 사용합니다. 프로덕션 배포의 경우 업스트림의 [Notary 서비스 실행 방법](https://github.com/theupdateframework/notary/blob/master/docs/running_a_service.md)과 [Notary 저장소](https://github.com/theupdateframework/notary)의 나머지 내용을 따르세요.
