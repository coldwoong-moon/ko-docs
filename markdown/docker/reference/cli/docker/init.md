<!-- 원문: https://docs.docker.com/reference/cli/docker/init/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker init

| 설명 | 프로젝트에 Docker 관련 시작 파일 생성 |
| - | - |
| **사용법** | `docker init [OPTIONS]` |

## 설명

컨테이너에서 프로젝트를 실행하는 데 필요한 파일로 프로젝트를 초기화합니다.

Docker Desktop은 `docker init` CLI 명령을 제공합니다. 프로젝트 디렉터리에서 `docker init`을 실행하면 프로젝트에 적합한 기본값으로 다음 파일을 만드는 과정이 단계별로 안내됩니다.

* .dockerignore
* Dockerfile
* compose.yaml
* README.Docker.md

파일 중 하나라도 이미 존재하면 프롬프트가 나타나 경고를 표시하고 모든 파일을 덮어쓸 수 있는 선택지를 제공합니다. `compose.yaml` 대신 `docker-compose.yaml`이 이미 있는 경우 `docker
init`은 Compose 파일의 이름으로 `docker-compose.yaml`을 사용해 이를 덮어쓸 수 있습니다.

!!! warning "Warning"

    덮어쓴 파일은 복구할 수 없습니다. 덮어쓰기를 선택하기 전에 기존 파일을 백업하려면 파일의 이름을 바꾸거나 다른 디렉터리로 복사합니다.

`docker init`을 실행한 후 다음 템플릿 중 하나를 선택할 수 있습니다.

* ASP.NET Core: ASP.NET Core 애플리케이션에 적합합니다.
* Go: Go 서버 애플리케이션에 적합합니다.
* Java: Maven을 사용하고 uber jar로 패키징하는 Java 애플리케이션에 적합합니다.
* Node: Node 서버 애플리케이션에 적합합니다.
* PHP with Apache: PHP 웹 애플리케이션에 적합합니다.
* Python: Python 서버 애플리케이션에 적합합니다.
* Rust: Rust 서버 애플리케이션에 적합합니다.
* Other: 애플리케이션 컨테이너화를 위한 범용 시작점입니다.

`docker init`이 완료된 후 생성된 파일을 수정해 프로젝트에 맞게 조정해야 할 수 있습니다. 파일에 대해 자세히 알아보려면 다음 주제를 참고하세요.

* [.dockerignore](../../dockerfile.md#dockerignore-file)
* [Dockerfile](../../dockerfile.md)
* [compose.yaml](../../../compose/intro/compose-application-model.md)

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--version` |  | init 플러그인의 버전 표시 |

## 예제

### `docker init` 실행 예

다음 예제는 `docker init`을 실행한 후의 초기 메뉴를 보여 줍니다. 각 언어나 프레임워크의 옵션을 보려면 추가 예제를 참고하세요.

```console
$ docker init

Welcome to the Docker Init CLI!

This utility will walk you through creating the following files with sensible defaults for your project:
  - .dockerignore
  - Dockerfile
  - compose.yaml
  - README.Docker.md

Let's get started!

? What application platform does your project use?  [Use arrows to move, type to filter]
> PHP with Apache - (detected) suitable for a PHP web application
  Go - suitable for a Go server application
  Java - suitable for a Java application that uses Maven and packages as an uber jar
  Python - suitable for a Python server application
  Node - suitable for a Node server application
  Rust - suitable for a Rust server application
  ASP.NET Core - suitable for an ASP.NET Core application
  Other - general purpose starting point for containerizing your application
  Don't see something you need? Let us know!
  Quit
```

### Go 선택 예

다음 예제는 `Go`를 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다.

```console
? What application platform does your project use? Go
? What version of Go do you want to use? 1.20
? What's the relative directory (with a leading .) of your main package? .
? What port does your server listen on? 3333

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:3333

Consult README.Docker.md for more information about using the generated files.
```

### Node 선택 예

다음 예제는 `Node`를 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다.

```console
? What application platform does your project use? Node
? What version of Node do you want to use? 18
? Which package manager do you want to use? yarn
? Do you want to run "yarn run build" before starting your server? Yes
? What directory is your build output to? (comma-separate if multiple) output
? What command do you want to use to start the app? node index.js
? What port does your server listen on? 8000

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:8000

Consult README.Docker.md for more information about using the generated files.
```

### Python 선택 예

다음 예제는 `Python`을 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다.

```console
? What application platform does your project use? Python
? What version of Python do you want to use? 3.8
? What port do you want your app to listen on? 8000
? What is the command to run your app (e.g., gunicorn 'myapp.example:app' --bind=0.0.0.0:8000)? python ./app.py

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:8000

Consult README.Docker.md for more information about using the generated files.
```

### Rust 선택 예

다음 예제는 `Rust`를 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다.

```console
? What application platform does your project use? Rust
? What version of Rust do you want to use? 1.70.0
? What port does your server listen on? 8000

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:8000

Consult README.Docker.md for more information about using the generated files.
```

### ASP.NET Core 선택 예

다음 예제는 `ASP.NET Core`를 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다.

```console
? What application platform does your project use? ASP.NET Core
? What's the name of your solution's main project? myapp
? What version of .NET do you want to use? 6.0
? What local port do you want to use to access your server? 8000

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:8000

Consult README.Docker.md for more information about using the generated files.
```

### PHP with Apache 선택 예

다음 예제는 `PHP with Apache`를 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다. PHP with Apache 템플릿은 순수 PHP 애플리케이션과 Composer를 의존성 관리자로 사용하는 애플리케이션에 모두 적합합니다. `docker init`을 실행한 후에는 애플리케이션에 필요한 PHP 확장을 Dockerfile에 수동으로 추가해야 합니다.

```console
? What application platform does your project use? PHP with Apache
? What version of PHP do you want to use? 8.2
? What's the relative directory (with a leading .) for your app? ./src
? What local port do you want to use to access your server? 9000

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

If your application requires specific PHP extensions, you can follow the instructions in the Dockerfile to add them.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:9000

Consult README.Docker.md for more information about using the generated files.
```

### Java 선택 예

다음 예제는 `Java`를 선택한 후 나타나는 프롬프트와 입력 예를 보여 줍니다.

```console
? What application platform does your project use? Java
? What version of Java do you want to use? 17
? What's the relative directory (with a leading .) for your app? ./src
? What port does your server listen on? 9000

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Your application will be available at http://localhost:9000

Consult README.Docker.md for more information about using the generated files.
```

### Other 선택 예

다음 예제는 `Other`를 선택한 후의 출력을 보여 줍니다.

```console
? What application platform does your project use? Other

CREATED: .dockerignore
CREATED: Dockerfile
CREATED: compose.yaml
CREATED: README.Docker.md

✔ Your Docker files are ready!

Take a moment to review them and tailor them to your application.

When you're ready, start your application by running: docker compose up --build

Consult README.Docker.md for more information about using the generated files.
```
