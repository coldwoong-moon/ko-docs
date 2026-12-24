<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/08_using_compose.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 사용하기

[Docker Compose](../../compose/index.md)는 다중 컨테이너 애플리케이션을 정의하고 공유하는 데 도움이 되는 도구입니다. Compose를 사용하면 서비스를 정의하는 YAML 파일을 만들고, 명령 하나로 모든 것을 띄우거나 해체할 수 있습니다.

Compose의 큰 장점은 애플리케이션 스택을 파일 하나에 정의해 프로젝트 저장소의 루트에 두고(이제 버전 관리됩니다) 다른 사람이 프로젝트에 쉽게 기여할 수 있게 한다는 것입니다. 저장소를 복제하고 Compose로 앱을 시작하기만 하면 됩니다. 실제로 GitHub나 GitLab에서 바로 이렇게 하는 프로젝트를 꽤 많이 볼 수 있습니다.

## Compose 파일 만들기

`getting-started-app` 디렉터리에 `compose.yaml`이라는 파일을 만듭니다.

```text
├── getting-started-app/
│ ├── Dockerfile
│ ├── compose.yaml
│ ├── node_modules/
│ ├── package.json
│ ├── package-lock.json
│ ├── spec/
│ └── src/
```

## app 서비스 정의하기

[6부](07_multi_container.md)에서는 다음 명령으로 애플리케이션 서비스를 시작했습니다.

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

이제 `compose.yaml` 파일에 이 서비스를 정의합니다.

1. 텍스트 편집기나 코드 편집기로 `compose.yaml`을 열고, 애플리케이션의 일부로 실행하려는 첫 번째 서비스(또는 컨테이너)의 이름과 이미지를 정의하는 것으로 시작합니다. 이 이름은 자동으로 네트워크 별칭이 되며, MySQL 서비스를 정의할 때 유용합니다.

    ```yaml
    services:
      app:
        image: node:24-alpine
    ```

2. 순서에 대한 요구 사항은 없지만 보통 `command`를 `image` 정의 가까이에 둡니다. `compose.yaml` 파일에 `command`를 추가합니다.

    ```yaml
    services:
      app:
        image: node:24-alpine
        command: sh -c "npm install && npm run dev"
    ```

3. 이제 서비스의 `ports`를 정의해 명령의 `-p 127.0.0.1:3000:3000` 부분을 옮깁니다.

    ```yaml
    services:
      app:
        image: node:24-alpine
        command: sh -c "npm install && npm run dev"
        ports:
          - 127.0.0.1:3000:3000
    ```

4. 다음으로 `working_dir`과 `volumes` 정의를 사용해 작업 디렉터리(`-w /app`)와 볼륨 매핑(`-v ".:/app"`)을 옮깁니다.

    Docker Compose 볼륨 정의의 장점 중 하나는 현재 디렉터리에서 시작하는 상대 경로를 사용할 수 있다는 것입니다.

    ```yaml
    services:
      app:
        image: node:24-alpine
        command: sh -c "npm install && npm run dev"
        ports:
          - 127.0.0.1:3000:3000
        working_dir: /app
        volumes:
          - ./:/app
    ```

5. 마지막으로 `environment` 키를 사용해 환경 변수 정의를 옮겨야 합니다.

    ```yaml
    services:
      app:
        image: node:24-alpine
        command: sh -c "npm install && npm run dev"
        ports:
          - 127.0.0.1:3000:3000
        working_dir: /app
        volumes:
          - ./:/app
        environment:
          MYSQL_HOST: mysql
          MYSQL_USER: root
          MYSQL_PASSWORD: secret
          MYSQL_DB: todos
    ```

### MySQL 서비스 정의하기

이제 MySQL 서비스를 정의할 차례입니다. 그 컨테이너에 사용한 명령은 다음과 같습니다.

```console
$ docker run -d \
  --network todo-app --network-alias mysql \
  -v todo-mysql-data:/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=todos \
  mysql:8.0
```

1. 먼저 새 서비스를 정의하고 이름을 `mysql`로 지정해 네트워크 별칭을 자동으로 얻게 합니다. 사용할 이미지도 지정합니다.

    ```yaml

    services:
      app:
        # The app service definition
      mysql:
        image: mysql:8.0
    ```

2. 다음으로 볼륨 매핑을 정의합니다. `docker run`으로 컨테이너를 실행했을 때는 Docker가 이름 있는 볼륨을 자동으로 만들었습니다. 하지만 Compose로 실행할 때는 그렇지 않습니다. 최상위 `volumes:` 섹션에 볼륨을 정의한 다음 서비스 구성에 마운트 지점을 지정해야 합니다. 볼륨 이름만 제공하면 기본 옵션이 사용됩니다.

    ```yaml
    services:
      app:
        # The app service definition
      mysql:
        image: mysql:8.0
        volumes:
          - todo-mysql-data:/var/lib/mysql

    volumes:
      todo-mysql-data:
    ```

3. 마지막으로 환경 변수를 지정해야 합니다.

    ```yaml
    services:
      app:
        # The app service definition
      mysql:
        image: mysql:8.0
        volumes:
          - todo-mysql-data:/var/lib/mysql
        environment:
          MYSQL_ROOT_PASSWORD: secret
          MYSQL_DATABASE: todos

    volumes:
      todo-mysql-data:
    ```

이제 완성된 `compose.yaml`은 다음과 같은 모습이어야 합니다.

```yaml
services:
  app:
    image: node:24-alpine
    command: sh -c "npm install && npm run dev"
    ports:
      - 127.0.0.1:3000:3000
    working_dir: /app
    volumes:
      - ./:/app
    environment:
      MYSQL_HOST: mysql
      MYSQL_USER: root
      MYSQL_PASSWORD: secret
      MYSQL_DB: todos

  mysql:
    image: mysql:8.0
    volumes:
      - todo-mysql-data:/var/lib/mysql
    environment:
      MYSQL_ROOT_PASSWORD: secret
      MYSQL_DATABASE: todos

volumes:
  todo-mysql-data:
```

## 애플리케이션 스택 실행하기

이제 `compose.yaml` 파일이 있으니 애플리케이션을 시작할 수 있습니다.

1. 먼저 컨테이너의 다른 사본이 실행 중이지 않은지 확인합니다. `docker ps`로 컨테이너를 나열하고 `docker rm -f <ids>`로 제거합니다.

2. `docker compose up` 명령으로 애플리케이션 스택을 시작합니다. 모든 것을 백그라운드에서 실행하려면 `-d` 플래그를 추가합니다.

    ```console
    $ docker compose up -d
    ```

    앞의 명령을 실행하면 다음과 같은 출력이 표시됩니다.

    ```plaintext
    Creating network "app_default" with the default driver
    Creating volume "app_todo-mysql-data" with default driver
    Creating app_app_1   ... done
    Creating app_mysql_1 ... done
    ```

    Docker Compose가 볼륨과 함께 네트워크도 만든 것을 볼 수 있습니다. 기본적으로 Docker Compose는 애플리케이션 스택 전용 네트워크를 자동으로 만듭니다(그래서 Compose 파일에 네트워크를 정의하지 않았습니다).

3. `docker compose logs -f` 명령으로 로그를 확인합니다. 각 서비스의 로그가 하나의 스트림에 섞여 표시됩니다. 타이밍과 관련된 문제를 관찰할 때 매우 유용합니다. `-f` 플래그는 로그를 따라가므로 생성되는 출력을 실시간으로 보여 줍니다.

    명령을 이미 실행했다면 다음과 같은 출력이 표시됩니다.

    ```plaintext
    mysql_1  | 2019-10-03T03:07:16.083639Z 0 [Note] mysqld: ready for connections.
    mysql_1  | Version: '8.0.31'  socket: '/var/run/mysqld/mysqld.sock'  port: 3306  MySQL Community Server (GPL)
    app_1    | Connected to mysql db at host mysql
    app_1    | Listening on port 3000
    ```

    메시지를 구분할 수 있도록 줄 맨 앞에 서비스 이름이 표시됩니다(대개 색상이 적용됩니다). 특정 서비스의 로그를 보려면 logs 명령 끝에 서비스 이름을 추가합니다(예: `docker compose logs -f app`).

4. 이제 브라우저에서 [http://localhost:3000](http://localhost:3000)으로 앱을 열어 실행 중인 것을 확인할 수 있습니다.

## Docker Desktop Dashboard에서 앱 스택 보기

Docker Desktop Dashboard를 보면 **getting-started-app**이라는 그룹이 있습니다. 이것은 Docker Compose의 프로젝트 이름으로, 컨테이너를 묶는 데 사용됩니다. 기본적으로 프로젝트 이름은 `compose.yaml`이 있는 디렉터리의 이름입니다.

스택을 펼치면 Compose 파일에 정의한 두 컨테이너가 보입니다. 이름도 `<service-name>-<replica-number>` 패턴을 따르므로 조금 더 설명적입니다. 그래서 어떤 컨테이너가 앱이고 어떤 컨테이너가 mysql 데이터베이스인지 한눈에 쉽게 알 수 있습니다.

## 모두 해체하기

모두 해체할 준비가 되면 `docker compose down`을 실행하거나 Docker Desktop Dashboard에서 전체 앱의 휴지통을 누릅니다. 컨테이너가 중지되고 네트워크가 제거됩니다.

!!! warning "Warning"

    기본적으로 `docker compose down`을 실행해도 compose 파일의 이름 있는 볼륨은 제거되지 않습니다. 볼륨을 제거하려면 `--volumes` 플래그를 추가해야 합니다.

    Docker Desktop Dashboard는 앱 스택을 삭제할 때 볼륨을 제거하지 않습니다.

## 요약

이 절에서는 Docker Compose와, 다중 서비스 애플리케이션을 정의하고 공유하는 방법을 단순화하는 데 Docker Compose가 어떻게 도움이 되는지 배웠습니다.

관련 정보:

- [Compose 개요](../../compose/index.md)
- [Compose 파일 레퍼런스](../../reference/compose-file/index.md)
- [Compose CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/compose/)

## 다음 단계

다음으로 Dockerfile을 개선하는 데 사용할 수 있는 몇 가지 모범 사례를 배웁니다.

[이미지 빌드 모범 사례](09_image_best.md)
