<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/04_sharing_app.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 애플리케이션 공유하기

이제 이미지를 빌드했으니 공유할 수 있습니다. Docker 이미지를 공유하려면 Docker 레지스트리를 사용해야 합니다. 기본 레지스트리는 Docker Hub이며, 지금까지 사용한 모든 이미지도 여기에서 왔습니다.

> **Docker ID**
>
> Docker ID가 있으면 세계 최대의 컨테이너 이미지 라이브러리이자 커뮤니티인 Docker Hub에 접근할 수 있습니다. Docker ID가 없다면 [Docker ID](https://hub.docker.com/signup)를 무료로 만드세요.

## 저장소 만들기

이미지를 푸시하려면 먼저 Docker Hub에 저장소를 만들어야 합니다.

1. [Docker Hub](https://hub.docker.com)에 [가입](https://www.docker.com/pricing?ref=Docs&refAction=DocsSharingApp)하거나 로그인합니다.

2. **Create Repository** 버튼을 선택합니다.

3. 저장소 이름으로 `getting-started`를 사용합니다. **Visibility**가 **Public**인지 확인합니다.

4. **Create**를 선택합니다.

다음 그림에서 Docker Hub의 Docker 명령 예를 볼 수 있습니다. 이 명령은 이 저장소로 푸시합니다.

![푸시 예제가 있는 Docker 명령](../../../../docker/get-started/workshop/images/push-command.webp)

## 이미지 푸시하기

이미지를 Docker Hub로 푸시해 보겠습니다.

1. 명령줄에서 다음 명령을 실행합니다.

    ```console
    docker push docker/getting-started
    ```

    다음과 같은 오류가 표시됩니다.

    ```console
    $ docker push docker/getting-started
    The push refers to repository [docker.io/docker/getting-started]
    An image does not exist locally with the tag: docker/getting-started
    ```

    이미지에 아직 올바른 태그가 붙지 않았으므로 이 실패는 예상된 것입니다. Docker는 `docker/getting-started`라는 이미지 이름을 찾고 있지만 로컬 이미지의 이름은 여전히 `getting-started`입니다.

    다음을 실행해 확인할 수 있습니다.

    ```console
    docker image ls
    ```

2. 이 문제를 해결하려면 먼저 Docker ID로 Docker Hub에 로그인합니다. `docker login -u YOUR-USER-NAME`
3. `docker tag` 명령으로 `getting-started` 이미지에 새 이름을 붙입니다. `YOUR-USER-NAME`을 자신의 Docker ID로 바꿉니다.

    ```console
    $ docker tag getting-started YOUR-USER-NAME/getting-started
    ```

4. 이제 `docker push` 명령을 다시 실행합니다. Docker Hub에서 값을 복사한다면 이미지 이름에 태그를 추가하지 않았으므로 `tagname` 부분을 빼도 됩니다. 태그를 지정하지 않으면 Docker는 `latest`라는 태그를 사용합니다.

    ```console
    $ docker push YOUR-USER-NAME/getting-started
    ```

## 새 인스턴스에서 이미지 실행하기

이제 이미지를 빌드해 레지스트리로 푸시했으므로 Docker가 설치된 어떤 머신에서든 앱을 실행할 수 있습니다. 다른 컴퓨터나 클라우드 인스턴스에서 이미지를 가져와 실행해 보세요.

## 요약

이 절에서는 이미지를 레지스트리로 푸시해 공유하는 방법을 배웠습니다. 그런 다음 완전히 새로운 인스턴스로 이동해 방금 푸시한 이미지를 실행할 수 있었습니다. 이는 CI 파이프라인에서 아주 흔한 방식입니다. 파이프라인이 이미지를 만들어 레지스트리로 푸시하면 프로덕션 환경에서 최신 버전의 이미지를 사용할 수 있습니다.

관련 정보:

- [docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)
- [다중 플랫폼 이미지](../../build/building/multi-platform.md)
- [Docker Hub 개요](../../docker-hub/index.md)

## 다음 단계

다음 절에서는 컨테이너화된 애플리케이션의 데이터를 유지하는 방법을 배웁니다.

[DB 유지하기](05_persisting_data.md)
