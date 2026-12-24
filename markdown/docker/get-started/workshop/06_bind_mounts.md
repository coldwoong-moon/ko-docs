<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/06_bind_mounts.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 바인드 마운트 사용하기

[4부](05_persisting_data.md)에서는 볼륨 마운트를 사용해 데이터베이스의 데이터를 유지했습니다. 애플리케이션 데이터를 영구적으로 저장할 곳이 필요할 때는 볼륨 마운트가 좋은 선택입니다.

바인드 마운트는 호스트 파일 시스템의 디렉터리를 컨테이너와 공유할 수 있는 또 다른 유형의 마운트입니다. 애플리케이션을 개발할 때 바인드 마운트를 사용해 소스 코드를 컨테이너에 마운트할 수 있습니다. 파일을 저장하는 즉시 컨테이너가 코드 변경 사항을 볼 수 있습니다. 즉 파일 시스템 변경을 감시하고 그에 반응하는 프로세스를 컨테이너에서 실행할 수 있습니다.

이 장에서는 바인드 마운트와 [nodemon](https://npmjs.com/package/nodemon)이라는 도구를 사용해 파일 변경을 감시하고 애플리케이션을 자동으로 다시 시작하는 방법을 알아봅니다. 대부분의 다른 언어와 프레임워크에도 비슷한 도구가 있습니다.

## 볼륨 유형 간단 비교

다음은 `--mount`를 사용한 이름 있는 볼륨과 바인드 마운트의 예입니다.

- 이름 있는 볼륨: `type=volume,src=my-volume,target=/usr/local/data`
- 바인드 마운트: `type=bind,src=/path/to/data,target=/usr/local/data`

다음 표는 볼륨 마운트와 바인드 마운트의 주요 차이점을 정리한 것입니다.

|                                              | 이름 있는 볼륨                                      | 바인드 마운트                                          |
| -------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| 호스트 위치                                | Docker가 선택                                     | 직접 결정                                           |
| 새 볼륨을 컨테이너 내용으로 채움 | 예                                                | 아니요                                                   |
| 볼륨 드라이버 지원                      | 예                                                | 아니요                                                   |

## 바인드 마운트 시험해 보기

애플리케이션 개발에 바인드 마운트를 사용하는 방법을 살펴보기 전에, 바인드 마운트가 어떻게 동작하는지 실제로 이해하기 위해 간단한 실험을 해 볼 수 있습니다.

1. `getting-started-app` 디렉터리가 Docker Desktop의 파일 공유 설정에 정의된 디렉터리 안에 있는지 확인합니다. 이 설정은 파일 시스템에서 컨테이너와 공유할 수 있는 부분을 정의합니다. 설정에 접근하는 방법은 [파일 공유](https://docs.docker.com/desktop/settings-and-maintenance/settings/#file-sharing)를 참고하세요.

    !!! note "Note"

        **File sharing** 탭은 Hyper-V 모드에서만 사용할 수 있습니다. WSL 2 모드와 Windows 컨테이너 모드에서는 파일이 자동으로 공유되기 때문입니다.

2. 터미널을 열고 `getting-started-app` 디렉터리로 이동합니다.

3. 다음 명령을 실행해 바인드 마운트가 있는 `ubuntu` 컨테이너에서 `bash`를 시작합니다.

    === "Mac / Linux"

        ```console
        $ docker run -it --mount type=bind,src=.,target=/src ubuntu bash
        ```

    === "Command Prompt"

        ```console
        $ docker run -it --mount "type=bind,src=%cd%,target=/src" ubuntu bash
        ```

    === "Git Bash"

        ```console
        $ docker run -it --mount type=bind,src="./",target=/src ubuntu bash
        ```

    === "PowerShell"

        ```console
        $ docker run -it --mount "type=bind,src=.,target=/src" ubuntu bash
        ```

    `--mount type=bind` 옵션은 Docker가 바인드 마운트를 만들게 합니다. `src`는 호스트 머신의 현재 작업 디렉터리(`getting-started-app`)이고, `target`은 그 디렉터리가 컨테이너 안에 나타날 위치(`/src`)입니다.

4. 명령을 실행하면 Docker가 컨테이너 파일 시스템의 루트 디렉터리에서 대화형 `bash` 세션을 시작합니다.

    ```console
    root@ac1237fad8db:/# pwd
    /
    root@ac1237fad8db:/# ls
    bin   dev  home  media  opt   root  sbin  srv  tmp  var
    boot  etc  lib   mnt    proc  run   src   sys  usr
    ```

5. `src` 디렉터리로 이동합니다.

    컨테이너를 시작할 때 마운트한 디렉터리입니다. 이 디렉터리의 내용을 나열하면 호스트 머신의 `getting-started-app` 디렉터리와 같은 파일이 표시됩니다.

    ```console
    root@ac1237fad8db:/# cd src
    root@ac1237fad8db:/src# ls
    Dockerfile  node_modules  package.json  package-lock.json  spec  src  
    ```

6. `myfile.txt`라는 새 파일을 만듭니다.

    ```console
    root@ac1237fad8db:/src# touch myfile.txt
    root@ac1237fad8db:/src# ls
    Dockerfile  myfile.txt  node_modules  package.json  package-lock.json  spec  src  
    ```

7. 호스트에서 `getting-started-app` 디렉터리를 열고 `myfile.txt` 파일이 디렉터리에 있는지 확인합니다.

    ```text
    ├── getting-started-app/
    │ ├── Dockerfile
    │ ├── myfile.txt
    │ ├── node_modules/
    │ ├── package.json
    │ ├── package-lock.json
    │ ├── spec/
    │ └── src/
    ```

8. 호스트에서 `myfile.txt` 파일을 삭제합니다.
9. 컨테이너에서 `app` 디렉터리의 내용을 다시 한번 나열합니다. 파일이 사라진 것을 확인합니다.

    ```console
    root@ac1237fad8db:/src# ls
    Dockerfile  node_modules  package.json  package-lock.json spec  src  
    ```

10. `Ctrl` + `D`로 대화형 컨테이너 세션을 중지합니다.

바인드 마운트에 대한 짧은 소개는 여기까지입니다. 이 절차에서는 호스트와 컨테이너 간에 파일이 어떻게 공유되고 변경 사항이 양쪽에 어떻게 즉시 반영되는지 보여 주었습니다. 이제 바인드 마운트를 사용해 소프트웨어를 개발할 수 있습니다.

## 개발 컨테이너

바인드 마운트는 로컬 개발 설정에서 흔히 사용됩니다. 개발 머신에 모든 빌드 도구와 환경을 설치하지 않아도 된다는 장점이 있습니다. docker run 명령 하나로 Docker가 의존성과 도구를 가져옵니다.

### 개발 컨테이너에서 앱 실행하기

다음 단계에서는 바인드 마운트로 다음과 같은 일을 하는 개발 컨테이너를 실행하는 방법을 설명합니다.

- 소스 코드를 컨테이너에 마운트합니다.
- 모든 의존성을 설치합니다.
- `nodemon`을 시작해 파일 시스템 변경을 감시합니다.

CLI나 Docker Desktop을 사용해 바인드 마운트가 있는 컨테이너를 실행할 수 있습니다.

=== "Mac / Linux CLI"

    1. 현재 실행 중인 `getting-started` 컨테이너가 없는지 확인합니다.

    2. `getting-started-app` 디렉터리에서 다음 명령을 실행합니다.

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 \
            -w /app --mount type=bind,src=.,target=/app \
            node:24-alpine \
            sh -c "npm install && npm run dev"
        ```

        명령을 나누어 설명하면 다음과 같습니다.

        - `-dp 127.0.0.1:3000:3000` - 이전과 같습니다. 분리(백그라운드) 모드로 실행하고 포트 매핑을 만듭니다.
        - `-w /app` - 명령이 실행될 현재 디렉터리, 즉 "작업 디렉터리"를 설정합니다.
        - `--mount type=bind,src=.,target=/app` - 호스트의 현재 디렉터리를 컨테이너의 `/app` 디렉터리에 바인드 마운트합니다.
        - `node:24-alpine` - 사용할 이미지입니다. Dockerfile에 있는 앱의 베이스 이미지입니다.
        - `sh -c "npm install && npm run dev"` - 명령입니다. `sh`로 셸을 시작하고(alpine에는 `bash`가 없습니다) `npm install`을 실행해 패키지를 설치한 다음 `npm run dev`를 실행해 개발 서버를 시작합니다. `package.json`을 보면 `dev` 스크립트가 `nodemon`을 시작하는 것을 볼 수 있습니다.

    3. `docker logs <container-id>`로 로그를 볼 수 있습니다. 다음 내용이 보이면 준비가 된 것입니다.

        ```console
        $ docker logs -f <container-id>
        nodemon -L src/index.js
        [nodemon] 2.0.20
        [nodemon] to restart at any time, enter `rs`
        [nodemon] watching path(s): *.*
        [nodemon] watching extensions: js,mjs,json
        [nodemon] starting `node src/index.js`
        Using sqlite database at /etc/todos/todo.db
        Listening on port 3000
        ```

        로그를 다 보았으면 `Ctrl`+`C`를 눌러 종료합니다.

=== "PowerShell CLI"

    1. 현재 실행 중인 `getting-started` 컨테이너가 없는지 확인합니다.

    2. `getting-started-app` 디렉터리에서 다음 명령을 실행합니다.

        ```powershell
        $ docker run -dp 127.0.0.1:3000:3000 `
            -w /app --mount "type=bind,src=.,target=/app" `
            node:24-alpine `
            sh -c "npm install && npm run dev"
        ```

        명령을 나누어 설명하면 다음과 같습니다.

        - `-dp 127.0.0.1:3000:3000` - 이전과 같습니다. 분리(백그라운드) 모드로 실행하고 포트 매핑을 만듭니다.
        - `-w /app` - 명령이 실행될 현재 디렉터리, 즉 "작업 디렉터리"를 설정합니다.
        - `--mount "type=bind,src=.,target=/app"` - 호스트의 현재 디렉터리를 컨테이너의 `/app` 디렉터리에 바인드 마운트합니다.
        - `node:24-alpine` - 사용할 이미지입니다. Dockerfile에 있는 앱의 베이스 이미지입니다.
        - `sh -c "npm install && npm run dev"` - 명령입니다. `sh`로 셸을 시작하고(alpine에는 `bash`가 없습니다) `npm install`을 실행해 패키지를 설치한 다음 `npm run dev`를 실행해 개발 서버를 시작합니다. `package.json`을 보면 `dev` 스크립트가 `nodemon`을 시작하는 것을 볼 수 있습니다.

    3. `docker logs <container-id>`로 로그를 볼 수 있습니다. 다음 내용이 보이면 준비가 된 것입니다.

        ```console
        $ docker logs -f <container-id>
        nodemon -L src/index.js
        [nodemon] 2.0.20
        [nodemon] to restart at any time, enter `rs`
        [nodemon] watching path(s): *.*
        [nodemon] watching extensions: js,mjs,json
        [nodemon] starting `node src/index.js`
        Using sqlite database at /etc/todos/todo.db
        Listening on port 3000
        ```

        로그를 다 보았으면 `Ctrl`+`C`를 눌러 종료합니다.

=== "Command Prompt CLI"

    1. 현재 실행 중인 `getting-started` 컨테이너가 없는지 확인합니다.

    2. `getting-started-app` 디렉터리에서 다음 명령을 실행합니다.

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 ^
            -w /app --mount "type=bind,src=%cd%,target=/app" ^
            node:24-alpine ^
            sh -c "npm install && npm run dev"
        ```

        명령을 나누어 설명하면 다음과 같습니다.

        - `-dp 127.0.0.1:3000:3000` - 이전과 같습니다. 분리(백그라운드) 모드로 실행하고 포트 매핑을 만듭니다.
        - `-w /app` - 명령이 실행될 현재 디렉터리, 즉 "작업 디렉터리"를 설정합니다.
        - `--mount "type=bind,src=%cd%,target=/app"` - 호스트의 현재 디렉터리를 컨테이너의 `/app` 디렉터리에 바인드 마운트합니다.
        - `node:24-alpine` - 사용할 이미지입니다. Dockerfile에 있는 앱의 베이스 이미지입니다.
        - `sh -c "npm install && npm run dev"` - 명령입니다. `sh`로 셸을 시작하고(alpine에는 `bash`가 없습니다) `npm install`을 실행해 패키지를 설치한 다음 `npm run dev`를 실행해 개발 서버를 시작합니다. `package.json`을 보면 `dev` 스크립트가 `nodemon`을 시작하는 것을 볼 수 있습니다.

    3. `docker logs <container-id>`로 로그를 볼 수 있습니다. 다음 내용이 보이면 준비가 된 것입니다.

        ```console
        $ docker logs -f <container-id>
        nodemon -L src/index.js
        [nodemon] 2.0.20
        [nodemon] to restart at any time, enter `rs`
        [nodemon] watching path(s): *.*
        [nodemon] watching extensions: js,mjs,json
        [nodemon] starting `node src/index.js`
        Using sqlite database at /etc/todos/todo.db
        Listening on port 3000
        ```

        로그를 다 보았으면 `Ctrl`+`C`를 눌러 종료합니다.

=== "Git Bash CLI"

    1. 현재 실행 중인 `getting-started` 컨테이너가 없는지 확인합니다.

    2. `getting-started-app` 디렉터리에서 다음 명령을 실행합니다.

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 \
            -w //app --mount type=bind,src="./",target=/app \
            node:24-alpine \
            sh -c "npm install && npm run dev"
        ```

        명령을 나누어 설명하면 다음과 같습니다.

        - `-dp 127.0.0.1:3000:3000` - 이전과 같습니다. 분리(백그라운드) 모드로 실행하고 포트 매핑을 만듭니다.
        - `-w //app` - 명령이 실행될 현재 디렉터리, 즉 "작업 디렉터리"를 설정합니다.
        - `--mount type=bind,src="/.",target=/app` - 호스트의 현재 디렉터리를 컨테이너의 `/app` 디렉터리에 바인드 마운트합니다.
        - `node:24-alpine` - 사용할 이미지입니다. Dockerfile에 있는 앱의 베이스 이미지입니다.
        - `sh -c "npm install && npm run dev"` - 명령입니다. `sh`로 셸을 시작하고(alpine에는 `bash`가 없습니다) `npm install`을 실행해 패키지를 설치한 다음 `npm run dev`를 실행해 개발 서버를 시작합니다. `package.json`을 보면 `dev` 스크립트가 `nodemon`을 시작하는 것을 볼 수 있습니다.

    3. `docker logs <container-id>`로 로그를 볼 수 있습니다. 다음 내용이 보이면 준비가 된 것입니다.

        ```console
        $ docker logs -f <container-id>
        nodemon -L src/index.js
        [nodemon] 2.0.20
        [nodemon] to restart at any time, enter `rs`
        [nodemon] watching path(s): *.*
        [nodemon] watching extensions: js,mjs,json
        [nodemon] starting `node src/index.js`
        Using sqlite database at /etc/todos/todo.db
        Listening on port 3000
        ```

        로그를 다 보았으면 `Ctrl`+`C`를 눌러 종료합니다.

=== "Docker Desktop"

    현재 실행 중인 `getting-started` 컨테이너가 없는지 확인합니다.

    바인드 마운트로 이미지를 실행합니다.

    1. Docker Desktop 위쪽의 검색 상자를 선택합니다.
    2. 검색 창에서 **Images** 탭을 선택합니다.
    3. 검색 상자에 컨테이너 이름 `getting-started`를 지정합니다.

        !!! tip "Tip"

            검색 필터를 사용해 이미지를 걸러 **Local images**만 표시합니다.

    4. 이미지를 선택한 다음 **Run**을 선택합니다.
    5. **Optional settings**를 선택합니다.
    6. **Host path**에 호스트 머신의 `getting-started-app` 디렉터리 경로를 지정합니다.
    7. **Container path**에 `/app`을 지정합니다.
    8. **Run**을 선택합니다.

    Docker Desktop을 사용해 컨테이너 로그를 볼 수 있습니다.

    1. Docker Desktop에서 **Containers**를 선택합니다.
    2. 컨테이너 이름을 선택합니다.

    다음 내용이 보이면 준비가 된 것입니다.

    ```console
    nodemon -L src/index.js
    [nodemon] 2.0.20
    [nodemon] to restart at any time, enter `rs`
    [nodemon] watching path(s): *.*
    [nodemon] watching extensions: js,mjs,json
    [nodemon] starting `node src/index.js`
    Using sqlite database at /etc/todos/todo.db
    Listening on port 3000
    ```

### 개발 컨테이너로 앱 개발하기

호스트 머신에서 앱을 업데이트하고 변경 사항이 컨테이너에 반영되는지 확인합니다.

1. `src/static/js/app.js` 파일의 109번째 줄에서 "Add Item" 버튼이 간단히 "Add"로 표시되도록 바꿉니다.

    ```diff
    - {submitting ? 'Adding...' : 'Add Item'}
    + {submitting ? 'Adding...' : 'Add'}
    ```

    파일을 저장합니다.

2. 웹 브라우저에서 페이지를 새로 고치면 바인드 마운트 덕분에 변경 사항이 거의 즉시 반영됩니다. Nodemon이 변경을 감지하고 서버를 다시 시작합니다. Node 서버가 다시 시작되는 데 몇 초가 걸릴 수 있습니다. 오류가 나타나면 몇 초 뒤에 다시 새로 고쳐 보세요.

    ![Add 버튼의 업데이트된 레이블 스크린샷](../../../../docker/get-started/workshop/images/updated-add-button.webp)

3. 원하는 대로 다른 부분도 변경해 보세요. 파일을 변경하고 저장할 때마다 바인드 마운트 덕분에 변경 사항이 컨테이너에 반영됩니다. Nodemon이 변경을 감지하면 컨테이너 안의 앱을 자동으로 다시 시작합니다. 작업을 마치면 컨테이너를 중지하고 다음 명령으로 새 이미지를 빌드합니다.

    ```console
    $ docker build -t getting-started .
    ```

## 요약

이제 데이터베이스를 유지할 수 있고, 이미지를 다시 빌드하지 않고도 개발하면서 앱의 변경 사항을 확인할 수 있습니다.

Docker는 볼륨 마운트와 바인드 마운트 외에도 더 복잡하고 특수한 사용 사례를 처리하기 위한 다른 마운트 유형과 스토리지 드라이버를 지원합니다.

관련 정보:

- [docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)
- [Docker에서 데이터 관리하기](../../engine/storage/index.md)

## 다음 단계

앱을 프로덕션에 맞게 준비하려면 데이터베이스를 SQLite에서 조금 더 잘 확장되는 것으로 옮겨야 합니다. 단순하게 하기 위해 관계형 데이터베이스를 계속 사용하면서 애플리케이션이 MySQL을 사용하도록 바꿉니다. 그런데 MySQL은 어떻게 실행해야 할까요? 컨테이너가 서로 통신하게 하려면 어떻게 해야 할까요? 다음 절에서 배웁니다.

[다중 컨테이너 앱](07_multi_container.md)
