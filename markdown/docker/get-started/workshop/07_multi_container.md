<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/07_multi_container.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다중 컨테이너 앱

지금까지는 단일 컨테이너 앱을 다뤘습니다. 이제 애플리케이션 스택에 MySQL을 추가합니다. 이때 "MySQL은 어디에서 실행할까? 같은 컨테이너에 설치할까, 아니면 따로 실행할까?"라는 질문이 자주 나옵니다. 일반적으로 각 컨테이너는 한 가지 일만 잘해야 합니다. 컨테이너를 따로 실행하는 이유 몇 가지는 다음과 같습니다.

- API와 프런트엔드는 데이터베이스와 다르게 확장해야 할 가능성이 큽니다.
- 컨테이너를 분리하면 서로 격리된 상태에서 버전을 관리하고 업데이트할 수 있습니다.
- 로컬에서는 데이터베이스에 컨테이너를 사용하더라도 프로덕션에서는 데이터베이스용 관리형 서비스를 사용하고 싶을 수 있습니다. 그러면 앱과 함께 데이터베이스 엔진을 배포하고 싶지는 않을 것입니다.
- 여러 프로세스를 실행하려면 프로세스 관리자가 필요하며(컨테이너는 프로세스 하나만 시작합니다), 그러면 컨테이너의 시작과 종료가 복잡해집니다.

이유는 더 있습니다. 그러므로 다음 다이어그램처럼 앱을 여러 컨테이너에서 실행하는 것이 가장 좋습니다.

![MySQL 컨테이너에 연결된 할 일 앱](../../../../docker/get-started/workshop/images/multi-container.webp)

## 컨테이너 네트워킹

컨테이너는 기본적으로 격리된 상태로 실행되며 같은 머신의 다른 프로세스나 컨테이너에 대해 아무것도 모른다는 점을 기억하세요. 그렇다면 한 컨테이너가 다른 컨테이너와 통신하게 하려면 어떻게 해야 할까요? 답은 네트워킹입니다. 두 컨테이너를 같은 네트워크에 두면 서로 통신할 수 있습니다.

## MySQL 시작하기

컨테이너를 네트워크에 두는 방법은 두 가지입니다.

- 컨테이너를 시작할 때 네트워크를 지정합니다.
- 이미 실행 중인 컨테이너를 네트워크에 연결합니다.

다음 단계에서는 먼저 네트워크를 만든 다음 시작할 때 MySQL 컨테이너를 연결합니다.

1. 네트워크를 만듭니다.

    ```console
    $ docker network create todo-app
    ```

2. MySQL 컨테이너를 시작하고 네트워크에 연결합니다. 데이터베이스를 초기화하는 데 사용할 환경 변수 몇 개도 정의합니다. MySQL 환경 변수에 대해 더 알아보려면 [MySQL Docker Hub 목록](https://hub.docker.com/_/mysql/)의 "Environment Variables" 절을 참고하세요.

    === "Mac / Linux / Git Bash"

        ```console
        $ docker run -d \
            --network todo-app --network-alias mysql \
            -v todo-mysql-data:/var/lib/mysql \
            -e MYSQL_ROOT_PASSWORD=secret \
            -e MYSQL_DATABASE=todos \
            mysql:8.0
        ```

    === "PowerShell"

        ```powershell
        $ docker run -d `
            --network todo-app --network-alias mysql `
            -v todo-mysql-data:/var/lib/mysql `
            -e MYSQL_ROOT_PASSWORD=secret `
            -e MYSQL_DATABASE=todos `
            mysql:8.0
        ```

    === "Command Prompt"

        ```console
        $ docker run -d ^
            --network todo-app --network-alias mysql ^
            -v todo-mysql-data:/var/lib/mysql ^
            -e MYSQL_ROOT_PASSWORD=secret ^
            -e MYSQL_DATABASE=todos ^
            mysql:8.0
        ```

    앞의 명령에서 `--network-alias` 플래그를 볼 수 있습니다. 이 플래그는 뒤의 절에서 더 자세히 배웁니다.

    !!! tip "Tip"

        위 명령에 MySQL이 데이터를 저장하는 `/var/lib/mysql`에 마운트된 `todo-mysql-data`라는 볼륨이 있습니다. 하지만 `docker volume create` 명령을 실행한 적은 없습니다. Docker는 이름 있는 볼륨을 사용하려 한다는 것을 인식하고 자동으로 만들어 줍니다.

3. 데이터베이스가 실행 중인지 확인하려면 데이터베이스에 연결해 연결이 되는지 확인합니다.

    ```console
    $ docker exec -it <mysql-container-id> mysql -u root -p
    ```

    비밀번호 프롬프트가 나타나면 `secret`을 입력합니다. MySQL 셸에서 데이터베이스를 나열하고 `todos` 데이터베이스가 보이는지 확인합니다.

    ```console
    mysql> SHOW DATABASES;
    ```

    다음과 같은 출력이 표시됩니다.

    ```plaintext
    +--------------------+
    | Database           |
    +--------------------+
    | information_schema |
    | mysql              |
    | performance_schema |
    | sys                |
    | todos              |
    +--------------------+
    5 rows in set (0.00 sec)
    ```

4. MySQL 셸을 종료해 머신의 셸로 돌아갑니다.

    ```console
    mysql> exit
    ```

    이제 바로 사용할 수 있는 `todos` 데이터베이스가 있습니다.

## MySQL에 연결하기

MySQL이 실행 중이라는 것을 확인했으니 사용할 수 있습니다. 그런데 어떻게 사용할까요? 같은 네트워크에서 다른 컨테이너를 실행하면 MySQL 컨테이너를 어떻게 찾을까요? 각 컨테이너에는 자체 IP 주소가 있다는 점을 기억하세요.

위 질문에 답하고 컨테이너 네트워킹을 더 잘 이해하기 위해, 네트워킹 문제를 해결하거나 디버깅하는 데 유용한 도구가 많이 들어 있는 [nicolaka/netshoot](https://github.com/nicolaka/netshoot) 컨테이너를 사용합니다.

1. nicolaka/netshoot 이미지로 새 컨테이너를 시작합니다. 같은 네트워크에 연결해야 합니다.

    ```console
    $ docker run -it --network todo-app nicolaka/netshoot
    ```

2. 컨테이너 안에서 유용한 DNS 도구인 `dig` 명령을 사용합니다. 호스트 이름 `mysql`의 IP 주소를 조회합니다.

    ```console
    $ dig mysql
    ```

    다음과 같은 출력이 표시됩니다.

    ```text
    ; <<>> DiG 9.18.8 <<>> mysql
    ;; global options: +cmd
    ;; Got answer:
    ;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 32162
    ;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 0

    ;; QUESTION SECTION:
    ;mysql.				IN	A

    ;; ANSWER SECTION:
    mysql.			600	IN	A	172.23.0.2

    ;; Query time: 0 msec
    ;; SERVER: 127.0.0.11#53(127.0.0.11)
    ;; WHEN: Tue Oct 01 23:47:24 UTC 2019
    ;; MSG SIZE  rcvd: 44
    ```

    "ANSWER SECTION"에서 `mysql`의 `A` 레코드가 `172.23.0.2`로 풀이되는 것을 볼 수 있습니다(IP 주소는 다른 값일 가능성이 큽니다). `mysql`은 보통 유효한 호스트 이름이 아니지만, Docker는 그 네트워크 별칭을 가진 컨테이너의 IP 주소로 풀이할 수 있었습니다. 앞에서 `--network-alias`를 사용했다는 것을 기억하세요.

    즉 앱은 `mysql`이라는 호스트에 연결하기만 하면 데이터베이스와 통신할 수 있습니다.

## MySQL로 앱 실행하기

할 일 앱은 MySQL 연결 설정을 지정하는 몇 가지 환경 변수를 지원합니다. 다음과 같습니다.

- `MYSQL_HOST` - 실행 중인 MySQL 서버의 호스트 이름
- `MYSQL_USER` - 연결에 사용할 사용자 이름
- `MYSQL_PASSWORD` - 연결에 사용할 비밀번호
- `MYSQL_DB` - 연결된 뒤 사용할 데이터베이스

!!! note "Note"

    환경 변수로 연결 설정을 지정하는 것은 개발에서는 일반적으로 받아들여지지만, 프로덕션에서 애플리케이션을 실행할 때는 강력히 권장하지 않습니다. Docker의 전 보안 책임자인 Diogo Monica가 그 이유를 설명하는 [훌륭한 블로그 글을 썼습니다](https://blog.diogomonica.com/2017/03/27/why-you-shouldnt-use-env-variables-for-secret-data/).

    더 안전한 방법은 컨테이너 오케스트레이션 프레임워크가 제공하는 시크릿 지원을 사용하는 것입니다. 대부분의 경우 이러한 시크릿은 실행 중인 컨테이너에 파일로 마운트됩니다. (MySQL 이미지와 할 일 앱을 포함한) 많은 앱이 변수가 담긴 파일을 가리키는 `_FILE` 접미사가 붙은 환경 변수도 지원합니다.

    예를 들어 `MYSQL_PASSWORD_FILE` 변수를 설정하면 앱은 참조된 파일의 내용을 연결 비밀번호로 사용합니다. Docker는 이러한 환경 변수를 지원하기 위해 아무것도 하지 않습니다. 앱이 직접 변수를 찾아 파일 내용을 가져와야 합니다.

이제 개발용 컨테이너를 시작할 수 있습니다.

1. 앞의 각 환경 변수를 지정하고 컨테이너를 앱 네트워크에 연결합니다. 이 명령을 실행할 때 현재 위치가 `getting-started-app` 디렉터리인지 확인합니다.

    === "Mac / Linux"

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 \
          -w /app -v ".:/app" \
          --network todo-app \
          -e MYSQL_HOST=mysql \
          -e MYSQL_USER=root \
          -e MYSQL_PASSWORD=secret \
          -e MYSQL_DB=todos \
          node:24-alpine \
          sh -c "npm install && npm run dev"
        ```

    === "PowerShell"

        Windows에서는 PowerShell에서 이 명령을 실행합니다.

        ```powershell
        $ docker run -dp 127.0.0.1:3000:3000 `
          -w /app -v ".:/app" `
          --network todo-app `
          -e MYSQL_HOST=mysql `
          -e MYSQL_USER=root `
          -e MYSQL_PASSWORD=secret `
          -e MYSQL_DB=todos `
          node:24-alpine `
          sh -c "npm install && npm run dev"
        ```

    === "Command Prompt"

        Windows에서는 명령 프롬프트에서 이 명령을 실행합니다.

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 ^
          -w /app -v "%cd%:/app" ^
          --network todo-app ^
          -e MYSQL_HOST=mysql ^
          -e MYSQL_USER=root ^
          -e MYSQL_PASSWORD=secret ^
          -e MYSQL_DB=todos ^
          node:24-alpine ^
          sh -c "npm install && npm run dev"
        ```

    === "Git Bash"

        ```console
        $ docker run -dp 127.0.0.1:3000:3000 \
          -w //app -v "/.:/app" \
          --network todo-app \
          -e MYSQL_HOST=mysql \
          -e MYSQL_USER=root \
          -e MYSQL_PASSWORD=secret \
          -e MYSQL_DB=todos \
          node:24-alpine \
          sh -c "npm install && npm run dev"
        ```

2. 컨테이너의 로그(`docker logs -f <container-id>`)를 보면 mysql 데이터베이스를 사용한다는 것을 나타내는 다음과 비슷한 메시지가 표시됩니다.

    ```console
    [nodemon] 3.1.11
    [nodemon] to restart at any time, enter `rs`
    [nodemon] watching path(s): *.*
    [nodemon] watching extensions: js,mjs,cjs,json
    [nodemon] starting `node src/index.js`
    Waiting for mysql:3306.
    Connected!
    Connected to mysql db at host mysql
    Listening on port 3000
    ```

3. 브라우저에서 앱을 열고 할 일 목록에 항목을 몇 개 추가합니다.

4. mysql 데이터베이스에 연결해 항목이 데이터베이스에 기록되는지 확인합니다. 비밀번호는 `secret`입니다.

    ```console
    $ docker exec -it <mysql-container-id> mysql -p todos
    ```

    그리고 mysql 셸에서 다음을 실행합니다.

    ```console
    mysql> select * from todo_items;
    +--------------------------------------+--------------------+-----------+
    | id                                   | name               | completed |
    +--------------------------------------+--------------------+-----------+
    | c906ff08-60e6-44e6-8f49-ed56a0853e85 | Do amazing things! |         0 |
    | 2912a79e-8486-4bc3-a4c5-460793a575ab | Be awesome!        |         0 |
    +--------------------------------------+--------------------+-----------+
    ```

    테이블에는 직접 추가한 항목이 있으므로 다르게 보입니다. 하지만 항목이 저장된 것은 볼 수 있어야 합니다.

## 요약

이제 별도의 컨테이너에서 실행되는 외부 데이터베이스에 데이터를 저장하는 애플리케이션이 완성되었습니다. 컨테이너 네트워킹과 DNS를 사용한 서비스 발견에 대해서도 조금 배웠습니다.

관련 정보:

- [docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)
- [네트워킹 개요](../../engine/network/index.md)

## 다음 단계

이 애플리케이션을 시작하는 데 필요한 모든 일이 조금 버겁게 느껴지기 시작했을 수 있습니다. 네트워크를 만들고, 컨테이너를 시작하고, 모든 환경 변수를 지정하고, 포트를 노출하는 등의 작업을 해야 합니다. 기억할 것이 많고 다른 사람에게 전달하기도 분명히 더 어려워집니다.

다음 절에서는 Docker Compose를 배웁니다. Docker Compose를 사용하면 애플리케이션 스택을 훨씬 쉽게 공유하고, 다른 사람이 간단한 명령 하나로 띄울 수 있게 할 수 있습니다.

[Docker Compose 사용하기](08_using_compose.md)
