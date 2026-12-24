<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/running-containers/sharing-local-files.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 파일을 컨테이너와 공유하기

<iframe src="https://www.youtube.com/embed/2dAzsVg3Dek"></iframe>

## 설명

각 컨테이너는 동작에 필요한 모든 것을 갖추고 있어 호스트 머신에 미리 설치된 의존성에 기대지 않습니다. 컨테이너는 격리된 상태로 실행되므로 호스트와 다른 컨테이너에 미치는 영향이 아주 적습니다. 이러한 격리에는 호스트 시스템이나 다른 컨테이너와의 충돌을 최소화한다는 큰 장점이 있습니다. 하지만 격리되어 있다는 것은 기본적으로 컨테이너가 호스트 머신의 데이터에 직접 접근할 수 없다는 뜻이기도 합니다.

호스트 시스템의 파일에 저장된 구성 설정에 접근해야 하는 웹 애플리케이션 컨테이너가 있다고 생각해 보세요. 이 파일에는 데이터베이스 자격 증명이나 API 키 같은 민감한 데이터가 들어 있을 수 있습니다. 이러한 민감한 정보를 컨테이너 이미지 안에 직접 저장하면 특히 이미지를 공유할 때 보안 위험이 생깁니다. 이 문제를 해결하기 위해 Docker는 컨테이너 격리와 호스트 머신의 데이터 사이를 이어 주는 스토리지 옵션을 제공합니다.

Docker는 데이터를 유지하고 호스트 머신과 컨테이너 간에 파일을 공유하기 위한 두 가지 주요 스토리지 옵션인 볼륨과 바인드 마운트를 제공합니다.

### 볼륨과 바인드 마운트

컨테이너 안에서 생성되거나 수정된 데이터를 컨테이너 실행이 멈춘 뒤에도 유지하려면 볼륨을 선택합니다. 볼륨과 그 사용 사례를 더 알아보려면 [컨테이너 데이터 유지하기](persisting-container-data.md)를 참고하세요.

구성 파일이나 개발 코드처럼 호스트 시스템의 특정 파일이나 디렉터리를 컨테이너와 직접 공유하려면 바인드 마운트를 사용합니다. 호스트와 컨테이너 사이에 공유를 위한 직접 통로를 여는 것과 같습니다. 바인드 마운트는 호스트와 컨테이너 간의 실시간 파일 접근과 공유가 중요한 개발 환경에 이상적입니다.

### 호스트와 컨테이너 간에 파일 공유하기

`docker run` 명령과 함께 사용하는 `-v`(또는 `--volume`)와 `--mount` 플래그는 둘 다 로컬 머신(호스트)과 Docker 컨테이너 간에 파일이나 디렉터리를 공유할 수 있게 해 줍니다. 하지만 동작과 사용법에 몇 가지 중요한 차이가 있습니다.

`-v` 플래그는 기본적인 볼륨이나 바인드 마운트 작업에 더 간단하고 편리합니다. `-v`나 `--volume`을 사용할 때 호스트 위치가 없으면 디렉터리가 자동으로 만들어집니다.

프로젝트를 진행하는 개발자라고 상상해 보세요. 개발 머신에 코드가 있는 소스 디렉터리가 있습니다. 코드를 컴파일하거나 빌드하면 생성된 아티팩트(컴파일된 코드, 실행 파일, 이미지 등)가 소스 디렉터리 안의 별도 하위 디렉터리에 저장됩니다. 다음 예제에서 이 하위 디렉터리는 `/HOST/PATH`입니다. 이제 애플리케이션을 실행하는 Docker 컨테이너 안에서 이 빌드 아티팩트에 접근하고 싶습니다. 또한 코드를 다시 빌드할 때마다 컨테이너가 최신 빌드 아티팩트에 자동으로 접근하기를 원합니다.

`docker run`으로 바인드 마운트를 사용해 컨테이너를 시작하고 컨테이너의 파일 위치에 매핑하는 방법은 다음과 같습니다.

```console
$ docker run -v /HOST/PATH:/CONTAINER/PATH -it nginx
```

`--mount` 플래그는 더 고급 기능과 세밀한 제어를 제공하므로 복잡한 마운트 시나리오나 프로덕션 배포에 적합합니다. `--mount`를 사용해 Docker 호스트에 아직 없는 파일이나 디렉터리를 바인드 마운트하면, 기본적으로 `docker run` 명령은 자동으로 만들어 주지 않고 오류를 발생시킵니다.

```console
$ docker run --mount type=bind,source=/HOST/PATH,target=/CONTAINER/PATH,readonly nginx
```

!!! note "Note"

    Docker는 `-v` 대신 `--mount` 문법을 사용할 것을 권장합니다. 마운트 과정을 더 잘 제어할 수 있고 디렉터리가 없을 때 생길 수 있는 문제를 피할 수 있습니다.

### Docker가 호스트 파일에 접근하기 위한 파일 권한

바인드 마운트를 사용할 때는 Docker가 호스트 디렉터리에 접근하는 데 필요한 권한이 있는지 확인하는 것이 중요합니다. 읽기/쓰기 접근 권한을 부여하려면 컨테이너를 생성할 때 `-v`나 `--mount` 플래그와 함께 `:ro` 플래그(읽기 전용)나 `:rw`(읽기-쓰기)를 사용할 수 있습니다. 예를 들어 다음 명령은 읽기-쓰기 접근 권한을 부여합니다.

```console
$ docker run -v HOST-DIRECTORY:/CONTAINER-DIRECTORY:rw nginx
```

읽기 전용 바인드 마운트를 사용하면 컨테이너가 호스트에 마운트된 파일을 읽을 수는 있지만 변경하거나 삭제할 수는 없습니다. 읽기-쓰기 바인드 마운트를 사용하면 컨테이너가 마운트된 파일을 수정하거나 삭제할 수 있으며, 이러한 변경이나 삭제는 호스트 시스템에도 반영됩니다. 읽기 전용 바인드 마운트는 컨테이너가 호스트의 파일을 실수로 수정하거나 삭제하지 못하게 합니다.

> **동기화된 파일 공유**
>
> 코드베이스가 커질수록 바인드 마운트 같은 전통적인 파일 공유 방법은 비효율적이거나 느려질 수 있으며, 파일에 자주 접근해야 하는 개발 환경에서는 특히 그렇습니다. [동기화된 파일 공유](https://docs.docker.com/desktop/features/synchronized-file-sharing/)는 동기화된 파일 시스템 캐시를 활용해 바인드 마운트 성능을 높입니다. 이 최적화를 통해 호스트와 가상 머신(VM) 간의 파일 접근이 빠르고 효율적으로 이루어집니다.

## 실습해 보기

이 실습 가이드에서는 바인드 마운트를 만들고 사용해 호스트와 컨테이너 간에 파일을 공유하는 연습을 합니다.

### 컨테이너 실행하기

1. Docker Desktop을 [내려받아 설치](../../get-docker.md)합니다.

2. 다음 명령으로 [httpd](https://hub.docker.com/_/httpd) 이미지를 사용해 컨테이너를 시작합니다.

    ```console
    $ docker run -d -p 8080:80 --name my_site httpd:2.4
    ```

    그러면 `httpd` 서비스가 백그라운드에서 시작되고 웹 페이지가 호스트의 포트 `8080`에 게시됩니다.

3. 브라우저를 열고 [http://localhost:8080](http://localhost:8080)에 접속하거나 curl 명령을 사용해 제대로 동작하는지 확인합니다.

    ```console
    $ curl localhost:8080
    ```

### 바인드 마운트 사용하기

바인드 마운트를 사용하면 호스트 컴퓨터의 구성 파일을 컨테이너 안의 특정 위치에 매핑할 수 있습니다. 이 예제에서는 바인드 마운트를 사용해 웹 페이지의 모양과 느낌을 바꾸는 방법을 알아봅니다.

1. Docker Desktop Dashboard를 사용해 기존 컨테이너를 삭제합니다.

    ![httpd 컨테이너를 삭제하는 방법을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/delete-httpd-container.webp)

2. 호스트 시스템에 `public_html`이라는 새 디렉터리를 만듭니다.

    ```console
    $ mkdir public_html
    ```

3. 새로 만든 `public_html` 디렉터리로 이동해 다음 내용으로 `index.html` 파일을 만듭니다. 친근한 고래가 환영해 주는 간단한 웹 페이지를 만드는 기본적인 HTML 문서입니다.

    ```html
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8">
    <title> My Website with a Whale & Docker!</title>
    </head>
    <body>
    <h1>Whalecome!!</h1>
    <p>Look! There's a friendly whale greeting you!</p>
    <pre id="docker-art">
       ##         .
      ## ## ##        ==
     ## ## ## ## ##    ===
     /"""""""""""""""""\___/ ===
    {                       /  ===-
    \______ O           __/
    \    \         __/
     \____\_______/

    Hello from Docker!
    </pre>
    </body>
    </html>
    ```

4. 이제 컨테이너를 실행할 차례입니다. `--mount`와 `-v` 예제는 같은 결과를 냅니다. 첫 번째 예제를 실행한 뒤 `my_site` 컨테이너를 제거하지 않으면 둘 다 실행할 수 없습니다.

    === "`-v`"

        ```console
        $ docker run -d --name my_site -p 8080:80 -v .:/usr/local/apache2/htdocs/ httpd:2.4
        ```

    === "`--mount`"

        ```console
        $ docker run -d --name my_site -p 8080:80 --mount type=bind,source=./,target=/usr/local/apache2/htdocs/ httpd:2.4
        ```

    !!! tip "Tip"

        Windows PowerShell에서 `-v`나 `--mount` 플래그를 사용할 때는 `./`만 쓰지 말고 디렉터리의 절대 경로를 제공해야 합니다. PowerShell이 상대 경로를 bash(Mac과 Linux 환경에서 흔히 사용)와 다르게 처리하기 때문입니다.

    이제 모든 것이 실행 중이므로 [http://localhost:8080](http://localhost:8080)을 통해 사이트에 접속하면 친근한 고래가 환영해 주는 새 웹 페이지를 볼 수 있습니다.

### Docker Desktop Dashboard에서 파일에 접근하기

1. 컨테이너의 **Files** 탭을 선택한 다음 `/usr/local/apache2/htdocs/` 디렉터리 안의 파일을 선택하면 컨테이너 안에 마운트된 파일을 볼 수 있습니다. 그런 다음 **Open file editor**를 선택합니다.

    ![컨테이너 안에 마운트된 파일을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/mounted-files.webp)

2. 호스트에서 파일을 삭제하고 컨테이너에서도 파일이 삭제되었는지 확인합니다. Docker Desktop Dashboard의 **Files**에 파일이 더 이상 없습니다.

    ![컨테이너 안에서 삭제된 파일을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/deleted-files.webp)

3. 호스트 시스템에서 HTML 파일을 다시 만들고 Docker Desktop Dashboard의 **Containers** 아래 **Files** 탭에 파일이 다시 나타나는지 확인합니다. 이제 사이트에도 접속할 수 있습니다.

### 컨테이너 중지하기

컨테이너는 중지할 때까지 계속 실행됩니다.

1. Docker Desktop Dashboard에서 **Containers** 보기로 이동합니다.

2. 중지하려는 컨테이너를 찾습니다.

3. Actions 열에서 **Stop** 동작을 선택합니다.

## 추가 자료

다음 자료는 바인드 마운트에 대해 더 배우는 데 도움이 됩니다.

* [Docker에서 데이터 관리하기](../../../engine/storage/index.md)
* [볼륨](../../../engine/storage/volumes.md)
* [바인드 마운트](../../../engine/storage/bind-mounts.md)
* [컨테이너 실행하기](../../../engine/containers/run.md)
* [스토리지 오류 문제 해결](../../../engine/daemon/troubleshoot.md)
* [컨테이너 데이터 유지하기](persisting-container-data.md)

## 다음 단계

로컬 파일을 컨테이너와 공유하는 방법을 배웠으니 이제 다중 컨테이너 애플리케이션을 배울 차례입니다.

[다중 컨테이너 애플리케이션](multi-container-applications.md)
