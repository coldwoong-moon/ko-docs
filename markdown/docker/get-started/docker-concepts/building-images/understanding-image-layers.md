<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/building-images/understanding-image-layers.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 레이어 이해하기

<iframe src="https://www.youtube.com/embed/wJwqtAkmtQA"></iframe>

## 설명

[이미지란 무엇인가요?](../the-basics/what-is-an-image.md)에서 배웠듯이 컨테이너 이미지는 레이어로 구성됩니다. 그리고 각 레이어는 한 번 만들어지면 변경할 수 없습니다. 그런데 이것은 실제로 무슨 뜻일까요? 그리고 이러한 레이어로 컨테이너가 사용할 수 있는 파일 시스템을 어떻게 만들까요?

### 이미지 레이어

이미지의 각 레이어에는 추가, 삭제, 수정이라는 파일 시스템 변경 집합이 들어 있습니다. 가상의 이미지를 살펴보겠습니다.

1. 첫 번째 레이어는 기본 명령과 apt 같은 패키지 관리자를 추가합니다.
2. 두 번째 레이어는 Python 런타임과 의존성 관리를 위한 pip을 설치합니다.
3. 세 번째 레이어는 애플리케이션의 requirements.txt 파일을 복사합니다.
4. 네 번째 레이어는 애플리케이션의 의존성을 설치합니다.
5. 다섯 번째 레이어는 애플리케이션의 실제 소스 코드를 복사합니다.

이 예는 다음과 같은 모습일 수 있습니다.

![이미지 레이어의 개념을 보여 주는 순서도 스크린샷](../../../../../docker/get-started/docker-concepts/building-images/images/container_image_layers.webp)

이 방식은 이미지 간에 레이어를 재사용할 수 있어 유익합니다. 예를 들어 다른 Python 애플리케이션을 만든다고 상상해 보세요. 레이어 덕분에 같은 Python 베이스를 활용할 수 있습니다. 그러면 빌드가 빨라지고 이미지를 배포하는 데 필요한 저장 공간과 대역폭이 줄어듭니다. 이미지 레이어 구성은 다음과 비슷할 수 있습니다.

![이미지 레이어 구조의 이점을 보여 주는 순서도 스크린샷](../../../../../docker/get-started/docker-concepts/building-images/images/container_image_layer_reuse.webp)

레이어를 사용하면 다른 사람의 베이스 레이어를 재사용해 이미지를 확장하고, 애플리케이션에 필요한 데이터만 추가할 수 있습니다.

### 레이어 쌓기

레이어 구조는 콘텐츠 주소 지정 스토리지(content-addressable storage)와 유니언 파일 시스템(union filesystem) 덕분에 가능합니다. 기술적인 내용이지만 동작 방식은 다음과 같습니다.

1. 각 레이어는 내려받은 뒤 호스트 파일 시스템의 자체 디렉터리에 압축이 풀립니다.
2. 이미지로 컨테이너를 실행하면 레이어를 차례로 쌓은 유니언 파일 시스템이 만들어져 새로운 통합 뷰가 생깁니다.
3. 컨테이너가 시작되면 `chroot`를 사용해 루트 디렉터리를 이 통합 디렉터리의 위치로 설정합니다.

유니언 파일 시스템을 만들 때는 이미지 레이어 외에 실행 중인 컨테이너 전용 디렉터리도 만들어집니다. 덕분에 원래 이미지 레이어를 건드리지 않으면서 컨테이너가 파일 시스템을 변경할 수 있습니다. 그래서 같은 기반 이미지로 여러 컨테이너를 실행할 수 있습니다.

## 실습해 보기

이 실습 가이드에서는 [`docker container commit`](https://docs.docker.com/reference/cli/docker/container/commit/) 명령을 사용해 새 이미지 레이어를 직접 만듭니다. 보통은 [Dockerfile을 사용](writing-a-dockerfile.md)하므로 이런 방식으로 이미지를 만드는 일은 거의 없습니다. 하지만 전체가 어떻게 동작하는지 이해하기는 더 쉽습니다.

### 베이스 이미지 만들기

첫 단계에서는 다음 단계에서 사용할 베이스 이미지를 직접 만듭니다.

1. Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.

2. 터미널에서 다음 명령을 실행해 새 컨테이너를 시작합니다.

    ```console
    $ docker run --name=base-container -ti ubuntu
    ```

    이미지를 내려받고 컨테이너가 시작되면 새 셸 프롬프트가 나타납니다. 이 프롬프트는 컨테이너 안에서 실행되고 있습니다. 다음과 비슷하게 보입니다(컨테이너 ID는 다를 수 있습니다).

    ```console
    root@d8c5ca119fcd:/#
    ```

3. 컨테이너 안에서 다음 명령을 실행해 Node.js를 설치합니다.

    ```console
    $ apt update && apt install -y nodejs
    ```

    이 명령을 실행하면 컨테이너 안에 Node를 내려받아 설치합니다. 유니언 파일 시스템의 관점에서 보면 이러한 파일 시스템 변경은 이 컨테이너 전용 디렉터리 안에서 일어납니다.

4. 다음 명령을 실행해 Node가 설치되었는지 확인합니다.

    ```console
    $ node -e 'console.log("Hello world!")'
    ```

    그러면 콘솔에 “Hello world!”가 나타납니다.

5. Node를 설치했으니 이제 변경 사항을 새 이미지 레이어로 저장할 준비가 되었습니다. 이 레이어로 새 컨테이너를 시작하거나 새 이미지를 빌드할 수 있습니다. 이를 위해 [`docker container commit`](https://docs.docker.com/reference/cli/docker/container/commit/) 명령을 사용합니다. 새 터미널에서 다음 명령을 실행합니다.

    ```console
    $ docker container commit -m "Add node" base-container node-base
    ```

6. `docker image history` 명령으로 이미지의 레이어를 확인합니다.

    ```console
    $ docker image history node-base
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```console
    IMAGE          CREATED          CREATED BY                                      SIZE      COMMENT
    9e274734bb25   10 seconds ago   /bin/bash                                       157MB     Add node
    cd1dba651b30   7 days ago       /bin/sh -c #(nop)  CMD ["/bin/bash"]            0B
    <missing>      7 days ago       /bin/sh -c #(nop) ADD file:6089c6bede9eca8ec…   110MB
    <missing>      7 days ago       /bin/sh -c #(nop)  LABEL org.opencontainers.…   0B
    <missing>      7 days ago       /bin/sh -c #(nop)  LABEL org.opencontainers.…   0B
    <missing>      7 days ago       /bin/sh -c #(nop)  ARG LAUNCHPAD_BUILD_ARCH     0B
    <missing>      7 days ago       /bin/sh -c #(nop)  ARG RELEASE                  0B
    ```

    맨 윗줄의 “Add node” 주석에 주목하세요. 이 레이어에는 방금 설치한 Node.js가 들어 있습니다.

7. 이미지에 Node가 설치되었음을 확인하기 위해 이 새 이미지로 새 컨테이너를 시작할 수 있습니다.

    ```console
    $ docker run node-base node -e "console.log('Hello again')"
    ```

    그러면 터미널에 “Hello again”이 출력되어 Node가 설치되어 동작한다는 것을 보여 줍니다.

8. 베이스 이미지를 만들었으니 컨테이너를 제거해도 됩니다.

    ```console
    $ docker rm -f base-container
    ```

> **베이스 이미지의 정의**
>
> 베이스 이미지는 다른 이미지를 빌드하기 위한 토대입니다. 어떤 이미지든 베이스 이미지로 사용할 수 있습니다. 하지만 일부 이미지는 애플리케이션의 토대나 출발점을 제공하는 구성 요소로 의도적으로 만들어집니다.
>
> 이 예제의 `node-base` 이미지는 아직 실제로 하는 일이 없으므로 배포하지는 않을 것입니다. 하지만 다른 빌드에 사용할 수 있는 베이스입니다.

### 앱 이미지 빌드하기

이제 베이스 이미지가 있으니 이 이미지를 확장해 추가 이미지를 빌드할 수 있습니다.

1. 새로 만든 node-base 이미지로 새 컨테이너를 시작합니다.

    ```console
    $ docker run --name=app-container -ti node-base
    ```

2. 이 컨테이너 안에서 다음 명령을 실행해 Node 프로그램을 만듭니다.

    ```console
    $ echo 'console.log("Hello from an app")' > app.js
    ```

    이 Node 프로그램을 실행하려면 다음 명령을 사용합니다. 화면에 메시지가 출력됩니다.

    ```console
    $ node app.js
    ```

3. 다른 터미널에서 다음 명령을 실행해 이 컨테이너의 변경 사항을 새 이미지로 저장합니다.

    ```console
    $ docker container commit -c "CMD node app.js" -m "Add app" app-container sample-app
    ```

    이 명령은 `sample-app`이라는 새 이미지를 만들 뿐만 아니라, 컨테이너를 시작할 때 실행할 기본 명령을 설정하는 구성도 이미지에 추가합니다. 여기서는 `node app.js`를 자동으로 실행하도록 설정합니다.

4. 컨테이너 밖의 터미널에서 다음 명령을 실행해 업데이트된 레이어를 확인합니다.

    ```console
    $ docker image history sample-app
    ```

    그러면 다음과 같은 출력이 표시됩니다. 맨 위 레이어의 주석은 “Add app”이고 그다음 레이어는 “Add node”입니다.

    ```console
    IMAGE          CREATED              CREATED BY                                      SIZE      COMMENT
    c1502e2ec875   About a minute ago   /bin/bash                                       33B       Add app
    5310da79c50a   4 minutes ago        /bin/bash                                       126MB     Add node
    2b7cc08dcdbb   5 weeks ago          /bin/sh -c #(nop)  CMD ["/bin/bash"]            0B
    <missing>      5 weeks ago          /bin/sh -c #(nop) ADD file:07cdbabf782942af0…   69.2MB
    <missing>      5 weeks ago          /bin/sh -c #(nop)  LABEL org.opencontainers.…   0B
    <missing>      5 weeks ago          /bin/sh -c #(nop)  LABEL org.opencontainers.…   0B
    <missing>      5 weeks ago          /bin/sh -c #(nop)  ARG LAUNCHPAD_BUILD_ARCH     0B
    <missing>      5 weeks ago          /bin/sh -c #(nop)  ARG RELEASE                  0B
    ```

5. 마지막으로 새로 만든 이미지로 새 컨테이너를 시작합니다. 기본 명령을 지정했으므로 다음 명령을 사용할 수 있습니다.

    ```console
    $ docker run sample-app
    ```

    터미널에 Node 프로그램이 출력한 인사말이 나타납니다.

6. 컨테이너를 다 사용했으니 다음 명령으로 제거할 수 있습니다.

    ```console
    $ docker rm -f app-container
    ```

## 추가 자료

배운 내용을 더 깊이 살펴보려면 다음 자료를 확인하세요.

* [`docker image history`](https://docs.docker.com/reference/cli/docker/image/history/)
* [`docker container commit`](https://docs.docker.com/reference/cli/docker/container/commit/)

## 다음 단계

앞서 언급했듯이 대부분의 이미지 빌드는 `docker container commit`을 사용하지 않습니다. 대신 이러한 단계를 자동화하는 Dockerfile을 사용합니다.

[Dockerfile 작성하기](writing-a-dockerfile.md)
