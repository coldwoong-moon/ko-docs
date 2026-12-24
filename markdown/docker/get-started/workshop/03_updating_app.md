<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/03_updating_app.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 애플리케이션 업데이트하기

[1부](02_our_app.md)에서는 할 일 애플리케이션을 컨테이너화했습니다. 이 부에서는 애플리케이션과 이미지를 업데이트합니다. 컨테이너를 중지하고 제거하는 방법도 배웁니다.

## 소스 코드 업데이트하기

다음 단계에서는 할 일 목록에 항목이 없을 때 표시되는 "빈 텍스트"를 "You have no todo items yet! Add one above!"로 바꿉니다.

1. `src/static/js/app.js` 파일의 56번째 줄을 새로운 빈 텍스트를 사용하도록 업데이트합니다.

    ```diff
    - <p className="text-center">No items yet! Add one above!</p>
    + <p className="text-center">You have no todo items yet! Add one above!</p>
    ```

2. `docker build` 명령으로 업데이트된 버전의 이미지를 빌드합니다.

    ```console
    $ docker build -t getting-started .
    ```

3. 업데이트된 코드로 새 컨테이너를 시작합니다.

    ```console
    $ docker run -dp 127.0.0.1:3000:3000 getting-started
    ```

아마 다음과 같은 오류가 나타났을 것입니다.

```console
docker: Error response from daemon: driver failed programming external connectivity on endpoint laughing_burnell 
(bb242b2ca4d67eba76e79474fb36bb5125708ebdabd7f45c8eaf16caaabde9dd): Bind for 127.0.0.1:3000 failed: port is already allocated.
```

이전 컨테이너가 아직 실행 중이어서 새 컨테이너를 시작할 수 없기 때문에 오류가 발생했습니다. 이전 컨테이너가 이미 호스트의 포트 3000을 사용하고 있고, 머신에서는 (컨테이너를 포함해) 프로세스 하나만 특정 포트에서 수신할 수 있기 때문입니다. 이 문제를 해결하려면 이전 컨테이너를 제거해야 합니다.

## 이전 컨테이너 제거하기

컨테이너를 제거하려면 먼저 중지해야 합니다. 중지한 다음에 제거할 수 있습니다. CLI나 Docker Desktop의 그래픽 인터페이스를 사용해 이전 컨테이너를 제거할 수 있습니다. 가장 편한 방법을 선택하세요.

=== "CLI"

    ### CLI로 컨테이너 제거하기

    1. `docker ps` 명령으로 컨테이너의 ID를 확인합니다.

        ```console
        $ docker ps
        ```

    2. `docker stop` 명령으로 컨테이너를 중지합니다. `<the-container-id>`를 `docker ps`에서 확인한 ID로 바꿉니다.

        ```console
        $ docker stop <the-container-id>
        ```

    3. 컨테이너가 중지되면 `docker rm` 명령으로 제거할 수 있습니다.

        ```console
        $ docker rm <the-container-id>
        ```

    !!! note "Note"

        `docker rm` 명령에 `force` 플래그를 추가하면 명령 하나로 컨테이너를 중지하고 제거할 수 있습니다. 예: `docker rm -f <the-container-id>`

=== "Docker Desktop"

    ### Docker Desktop으로 컨테이너 제거하기

    1. Docker Desktop을 열고 **Containers** 보기로 이동합니다.
    2. 삭제하려는 컨테이너의 **Actions** 열에서 휴지통 아이콘을 선택합니다.
    3. 확인 대화 상자에서 **Delete forever**를 선택합니다.

### 업데이트된 앱 컨테이너 시작하기

1. 이제 `docker run` 명령으로 업데이트된 앱을 시작합니다.

    ```console
    $ docker run -dp 127.0.0.1:3000:3000 getting-started
    ```

2. 브라우저에서 [http://localhost:3000](http://localhost:3000)을 새로 고치면 업데이트된 도움말 텍스트가 보여야 합니다.

## 요약

이 절에서는 이미지를 업데이트하고 다시 빌드하는 방법과 컨테이너를 중지하고 제거하는 방법을 배웠습니다.

관련 정보:

- [docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)

## 다음 단계

다음으로 이미지를 다른 사람과 공유하는 방법을 배웁니다.

[애플리케이션 공유하기](04_sharing_app.md)
