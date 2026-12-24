<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/05_persisting_data.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DB 유지하기

눈치채지 못했을 수도 있지만, 컨테이너를 시작할 때마다 할 일 목록이 비어 있습니다. 왜 그럴까요? 이 부에서는 컨테이너가 어떻게 동작하는지 자세히 살펴봅니다.

## 컨테이너의 파일 시스템

컨테이너가 실행되면 이미지의 여러 레이어를 파일 시스템으로 사용합니다. 각 컨테이너는 파일을 만들고, 업데이트하고, 제거할 자체 "임시 공간"도 갖습니다. 같은 이미지를 사용하더라도 변경 사항은 다른 컨테이너에서 보이지 않습니다.

### 실제로 확인하기

이를 직접 확인하기 위해 컨테이너 두 개를 시작합니다. 한 컨테이너에서는 파일을 만들고, 다른 컨테이너에서는 같은 파일이 있는지 확인합니다.

1. Alpine 컨테이너를 시작하고 그 안에 새 파일을 만듭니다.

    ```console
    $ docker run --rm alpine touch greeting.txt
    ```

    !!! tip "Tip"

        이미지 이름(여기서는 `alpine`) 뒤에 지정한 명령은 컨테이너 안에서 실행됩니다. 여기서는 `touch greeting.txt` 명령이 컨테이너의 파일 시스템에 `greeting.txt`라는 파일을 만듭니다.

2. 새 Alpine 컨테이너를 실행하고 `stat` 명령으로 파일이 있는지 확인합니다.

    ```console
    $ docker run --rm alpine stat greeting.txt
    ```

    새 컨테이너에 파일이 없다는 것을 나타내는 다음과 비슷한 출력이 표시됩니다.

    ```console
    stat: can't stat 'greeting.txt': No such file or directory
    ```

첫 번째 컨테이너가 만든 `greeting.txt` 파일이 두 번째 컨테이너에는 없었습니다. 각 컨테이너의 쓰기 가능한 "최상위 레이어"가 격리되어 있기 때문입니다. 두 컨테이너가 베이스 이미지를 구성하는 같은 하위 레이어를 공유하더라도 쓰기 가능한 레이어는 컨테이너마다 고유합니다.

## 컨테이너 볼륨

앞의 실험에서 각 컨테이너는 시작할 때마다 이미지 정의에서 시작한다는 것을 확인했습니다. 컨테이너가 파일을 만들고, 업데이트하고, 삭제할 수는 있지만 컨테이너를 제거하면 그 변경 사항은 사라지며, Docker는 모든 변경 사항을 그 컨테이너로 격리합니다. 볼륨을 사용하면 이 모든 것을 바꿀 수 있습니다.

[볼륨](../../engine/storage/volumes.md)은 컨테이너의 특정 파일 시스템 경로를 호스트 머신에 연결하는 기능을 제공합니다. 컨테이너에 디렉터리를 마운트하면 그 디렉터리의 변경 사항이 호스트 머신에서도 보입니다. 컨테이너를 다시 시작할 때 같은 디렉터리를 마운트하면 같은 파일이 보입니다.

볼륨에는 두 가지 주요 유형이 있습니다. 결국 둘 다 사용하게 되지만 먼저 볼륨 마운트로 시작합니다.

## 할 일 데이터 유지하기

기본적으로 할 일 앱은 컨테이너 파일 시스템의 `/etc/todos/todo.db`에 있는 SQLite 데이터베이스에 데이터를 저장합니다. SQLite에 익숙하지 않아도 괜찮습니다! 모든 데이터를 파일 하나에 저장하는 관계형 데이터베이스일 뿐입니다. 대규모 애플리케이션에는 최선이 아니지만 작은 데모에는 잘 동작합니다. 나중에 다른 데이터베이스 엔진으로 바꾸는 방법을 배웁니다.

데이터베이스가 단일 파일이므로, 그 파일을 호스트에 유지하고 다음 컨테이너에서 사용할 수 있게 하면 마지막 컨테이너가 멈춘 지점부터 이어 갈 수 있습니다. 볼륨을 만들어 데이터를 저장하는 디렉터리에 연결(흔히 "마운트"라고 합니다)하면 데이터를 유지할 수 있습니다. 컨테이너가 `todo.db` 파일에 쓰면 볼륨을 통해 데이터가 호스트에 유지됩니다.

앞서 언급했듯이 볼륨 마운트를 사용합니다. 볼륨 마운트는 내부가 보이지 않는 데이터 저장통이라고 생각하면 됩니다. 디스크의 저장 위치를 포함해 Docker가 볼륨을 완전히 관리합니다. 볼륨의 이름만 기억하면 됩니다.

### 볼륨을 만들고 컨테이너 시작하기

CLI나 Docker Desktop의 그래픽 인터페이스를 사용해 볼륨을 만들고 컨테이너를 시작할 수 있습니다.

=== "CLI"

    1. `docker volume create` 명령으로 볼륨을 만듭니다.

        ```console
        $ docker volume create todo-db
        ```

    2. 할 일 앱 컨테이너가 아직 영구 볼륨 없이 실행 중이므로 `docker rm -f <id>`로 다시 한번 중지하고 제거합니다.

    3. 할 일 앱 컨테이너를 시작하되 볼륨 마운트를 지정하는 `--mount` 옵션을 추가합니다. `todo-db`라는 볼륨을 사용하고 컨테이너의 `/etc/todos`에 마운트합니다. 그러면 이 경로에 만들어지는 모든 파일이 저장됩니다.

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 --mount type=volume,src=todo-db,target=/etc/todos getting-started
        ```

        !!! note "Note"

            Git Bash를 사용한다면 이 명령에 다른 문법을 사용해야 합니다.

            ```console
            $ docker run -dp 127.0.0.1:3000:3000 --mount type=volume,src=todo-db,target=//etc/todos getting-started
            ```

            Git Bash의 문법 차이에 대한 자세한 내용은 [Git Bash 사용하기](https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/#docker-commands-failing-in-git-bash)를 참고하세요.

=== "Docker Desktop"

    볼륨을 만들려면 다음과 같이 합니다.

    1. Docker Desktop에서 **Volumes**를 선택합니다.
    2. **Volumes**에서 **Create**를 선택합니다.
    3. 볼륨 이름으로 `todo-db`를 지정한 다음 **Create**를 선택합니다.

    앱 컨테이너를 중지하고 제거하려면 다음과 같이 합니다.

    1. Docker Desktop에서 **Containers**를 선택합니다.
    2. 컨테이너의 **Actions** 열에서 **Delete**를 선택합니다.

    볼륨을 마운트해 할 일 앱 컨테이너를 시작하려면 다음과 같이 합니다.

    1. Docker Desktop 위쪽의 검색 상자를 선택합니다.
    2. 검색 창에서 **Images** 탭을 선택합니다.
    3. 검색 상자에 이미지 이름 `getting-started`를 지정합니다.

        !!! tip "Tip"

            검색 필터를 사용해 이미지를 걸러 **Local images**만 표시합니다.

    4. 이미지를 선택한 다음 **Run**을 선택합니다.
    5. **Optional settings**를 선택합니다.
    6. **Host port**에 포트를 지정합니다(예: `3000`).
    7. **Host path**에 볼륨 이름 `todo-db`를 지정합니다.
    8. **Container path**에 `/etc/todos`를 지정합니다.
    9. **Run**을 선택합니다.

### 데이터가 유지되는지 확인하기

1. 컨테이너가 시작되면 앱을 열고 할 일 목록에 항목을 몇 개 추가합니다.

    ![할 일 목록에 추가된 항목](../../../../docker/get-started/workshop/images/items-added.webp)

2. 할 일 앱의 컨테이너를 중지하고 제거합니다. Docker Desktop을 사용하거나, `docker ps`로 ID를 확인한 다음 `docker rm -f <id>`로 제거합니다.

3. 앞의 단계에 따라 새 컨테이너를 시작합니다.

4. 앱을 엽니다. 항목이 여전히 목록에 있어야 합니다.

5. 목록 확인을 마치면 컨테이너를 제거합니다.

이제 데이터를 유지하는 방법을 배웠습니다.

## 볼륨 자세히 살펴보기

많은 사람이 "볼륨을 사용하면 Docker가 데이터를 어디에 저장하나요?"라고 자주 묻습니다. 알고 싶다면 `docker volume inspect` 명령을 사용할 수 있습니다.

```console
$ docker volume inspect todo-db
```

다음과 같은 출력이 표시됩니다.

```console
[
    {
        "CreatedAt": "2019-09-26T02:18:36Z",
        "Driver": "local",
        "Labels": {},
        "Mountpoint": "/var/lib/docker/volumes/todo-db/_data",
        "Name": "todo-db",
        "Options": {},
        "Scope": "local"
    }
]
```

`Mountpoint`는 디스크에서 데이터가 실제로 있는 위치입니다. 대부분의 머신에서 호스트로부터 이 디렉터리에 접근하려면 root 권한이 필요합니다.

## 요약

이 절에서는 컨테이너 데이터를 유지하는 방법을 배웠습니다.

관련 정보:

- [docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)
- [볼륨](../../engine/storage/volumes.md)

## 다음 단계

다음으로 바인드 마운트를 사용해 앱을 더 효율적으로 개발하는 방법을 배웁니다.

[바인드 마운트 사용하기](06_bind_mounts.md)
