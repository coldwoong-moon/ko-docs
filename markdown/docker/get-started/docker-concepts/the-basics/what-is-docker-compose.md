<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/the-basics/what-is-docker-compose.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose란 무엇인가요?

<iframe src="https://www.youtube.com/embed/xhcUIK4fGtY"></iframe>

## 설명

지금까지의 가이드를 따라왔다면 단일 컨테이너 애플리케이션을 다뤄 왔을 것입니다. 이제는 데이터베이스, 메시지 큐, 캐시, 그 밖의 다양한 서비스를 실행하는 더 복잡한 일을 하려고 합니다. 모든 것을 컨테이너 하나에 설치해야 할까요? 아니면 컨테이너를 여러 개 실행해야 할까요? 여러 개를 실행한다면 어떻게 모두 연결할까요?

컨테이너 모범 사례 중 하나는 각 컨테이너가 한 가지 일만 잘해야 한다는 것입니다. 예외도 있지만 컨테이너 하나가 여러 가지 일을 하게 만드는 경향은 피하세요.

`docker run` 명령을 여러 번 사용해 여러 컨테이너를 시작할 수 있습니다. 하지만 곧 네트워크, 컨테이너를 네트워크에 연결하는 데 필요한 온갖 플래그 등을 관리해야 한다는 사실을 깨닫게 됩니다. 작업을 끝낸 뒤 정리하는 일도 조금 더 복잡합니다.

Docker Compose를 사용하면 모든 컨테이너와 그 구성을 YAML 파일 하나에 정의할 수 있습니다. 이 파일을 코드 저장소에 포함하면 저장소를 복제한 누구나 명령 하나로 실행할 수 있습니다.

Compose가 선언적 도구라는 점을 이해하는 것이 중요합니다. 정의하고 실행하기만 하면 됩니다. 항상 모든 것을 처음부터 다시 만들 필요는 없습니다. 변경한 뒤 `docker compose up`을 다시 실행하면 Compose가 파일의 변경 사항을 조정해 지능적으로 적용합니다.

> **Dockerfile과 Compose 파일**
>
> Dockerfile은 컨테이너 이미지를 빌드하는 지침을 제공하고, Compose 파일은 실행 중인 컨테이너를 정의합니다. Compose 파일이 특정 서비스에 사용할 이미지를 빌드하기 위해 Dockerfile을 참조하는 경우가 많습니다.

## 실습해 보기

이 실습에서는 Docker Compose를 사용해 다중 컨테이너 애플리케이션을 실행하는 방법을 배웁니다. Node.js로 만들고 MySQL을 데이터베이스 서버로 사용하는 간단한 할 일 목록 앱을 사용합니다.

### 애플리케이션 시작하기

지침에 따라 시스템에서 할 일 목록 앱을 실행합니다.

1. Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.
2. 터미널을 열고 [이 샘플 애플리케이션을 복제](https://github.com/dockersamples/todo-list-app)합니다.

    ```console
    git clone https://github.com/dockersamples/todo-list-app 
    ```

3. `todo-list-app` 디렉터리로 이동합니다.

    ```console
    cd todo-list-app
    ```

    이 디렉터리 안에는 `compose.yaml`이라는 파일이 있습니다. 모든 마법은 이 YAML 파일에서 일어납니다! 애플리케이션을 구성하는 모든 서비스와 그 구성을 정의합니다. 각 서비스는 이미지, 포트, 볼륨, 네트워크, 그 밖에 동작에 필요한 설정을 지정합니다. 시간을 들여 YAML 파일을 살펴보고 구조를 익혀 두세요.

4. [`docker compose up`](https://docs.docker.com/reference/cli/docker/compose/up/) 명령으로 애플리케이션을 시작합니다.

    ```console
    docker compose up -d --build
    ```

    이 명령을 실행하면 다음과 같은 출력이 표시됩니다.

    ```console
    [+] Running 5/5
    ✔ app 3 layers [⣿⣿⣿]      0B/0B            Pulled          7.1s
      ✔ e6f4e57cc59e Download complete                          0.9s
      ✔ df998480d81d Download complete                          1.0s
      ✔ 31e174fedd23 Download complete                          2.5s
      ✔ 43c47a581c29 Download complete                          2.0s
    [+] Running 4/4
      ⠸ Network todo-list-app_default           Created         0.3s
      ⠸ Volume "todo-list-app_todo-mysql-data"  Created         0.3s
      ✔ Container todo-list-app-app-1           Started         0.3s
      ✔ Container todo-list-app-mysql-1         Started         0.3s
    ```

    많은 일이 일어났습니다! 주목할 점은 다음과 같습니다.

    - Docker Hub에서 node와 MySQL이라는 컨테이너 이미지 두 개를 내려받았습니다.
    - 애플리케이션을 위한 네트워크가 만들어졌습니다.
    - 컨테이너를 다시 시작해도 데이터베이스 파일을 유지하기 위한 볼륨이 만들어졌습니다.
    - 필요한 구성을 모두 갖춘 컨테이너 두 개가 시작되었습니다.

    벅차게 느껴지더라도 걱정하지 마세요! 곧 익숙해질 것입니다!

5. 이제 모든 것이 실행 중이므로 브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 사이트를 볼 수 있습니다. 애플리케이션이 완전히 시작되는 데 10~15초가 걸릴 수 있습니다. 페이지가 바로 로드되지 않으면 잠시 기다렸다가 새로 고칩니다. 목록에 항목을 추가하고, 완료로 표시하고, 제거해 보세요.

    ![포트 3000에서 실행 중인 todo-list 애플리케이션을 보여 주는 웹 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/todo-list-app.webp)

6. Docker Desktop GUI를 보면 컨테이너를 확인하고 구성을 더 자세히 살펴볼 수 있습니다.

    ![todo-list 앱을 실행하는 컨테이너 목록을 보여 주는 Docker Desktop 대시보드 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/todo-list-containers.webp)

### 해체하기

이 애플리케이션은 Docker Compose로 시작했으므로 작업이 끝나면 모두 쉽게 해체할 수 있습니다.

1. CLI에서 [`docker compose down`](https://docs.docker.com/reference/cli/docker/compose/down/) 명령을 사용해 모두 제거합니다.

    ```console
    docker compose down
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```console
    [+] Running 3/3
    ✔ Container todo-list-app-mysql-1  Removed        2.9s
    ✔ Container todo-list-app-app-1    Removed        0.1s
    ✔ Network todo-list-app_default    Removed        0.1s
    ```

    > **볼륨 유지**
    >
    > 기본적으로 Compose 스택을 해체해도 볼륨은 자동으로 제거되지 *않습니다*. 스택을 다시 시작할 때 데이터를 되찾고 싶을 수 있기 때문입니다.
    >
    > 볼륨을 제거하려면 `docker compose down` 명령을 실행할 때 `--volumes` 플래그를 추가합니다.
    >
    > ```console
    > docker compose down --volumes
    > [+] Running 1/0
    > ✔ Volume todo-list-app_todo-mysql-data  Removed
    > ```

2. 또는 Docker Desktop GUI에서 애플리케이션 스택을 선택하고 **Delete** 버튼을 선택해 컨테이너를 제거할 수 있습니다.

    !["Delete" 버튼을 가리키는 화살표가 있는 컨테이너 보기를 보여 주는 Docker Desktop GUI 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/todo-list-delete.webp)

    > **Compose 스택에 GUI 사용하기**
    >
    > GUI에서 Compose 앱의 컨테이너를 제거하면 컨테이너만 제거된다는 점에 유의하세요. 네트워크와 볼륨도 제거하려면 직접 제거해야 합니다.

이 실습에서는 Docker Compose를 사용해 다중 컨테이너 애플리케이션을 시작하고 중지하는 방법을 배웠습니다.

## 추가 자료

이 페이지는 Compose를 간략하게 소개했습니다. 다음 자료에서 Compose와 Compose 파일 작성 방법을 더 깊이 살펴볼 수 있습니다.

* [Docker Compose 개요](../../../compose/index.md)
* [Docker Compose CLI 개요](https://docs.docker.com/reference/cli/docker/compose/)
* [Compose의 동작 방식](../../../compose/intro/compose-application-model.md)
