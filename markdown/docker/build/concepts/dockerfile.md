<!-- 원문: https://docs.docker.com/build/concepts/dockerfile/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Dockerfile 개요

## Dockerfile

모든 것은 Dockerfile에서 시작합니다.

Docker는 Dockerfile의 지시어를 읽어 이미지를 빌드합니다. Dockerfile은 소스 코드를 빌드하기 위한 지시어가 담긴 텍스트 파일입니다. Dockerfile 지시어 문법은 [Dockerfile 레퍼런스](../../reference/dockerfile.md)의 명세에 정의되어 있습니다.

가장 흔히 쓰이는 지시어 유형은 다음과 같습니다.

| 지시어 | 설명 |
| --- | --- |
| [`FROM <image>`](../../reference/dockerfile.md#from) | 이미지의 베이스를 정의합니다. |
| [`RUN <command>`](../../reference/dockerfile.md#run) | 현재 이미지 위의 새 레이어에서 명령을 실행하고 결과를 커밋합니다. `RUN`에는 명령을 실행하기 위한 셸 형식도 있습니다. |
| [`WORKDIR <directory>`](../../reference/dockerfile.md#workdir) | Dockerfile에서 뒤따르는 모든 `RUN`, `CMD`, `ENTRYPOINT`, `COPY`, `ADD` 지시어의 작업 디렉터리를 설정합니다. |
| [`COPY <src> <dest>`](../../reference/dockerfile.md#copy) | `<src>`에서 새 파일이나 디렉터리를 복사해 컨테이너 파일 시스템의 `<dest>` 경로에 추가합니다. |
| [`CMD <command>`](../../reference/dockerfile.md#cmd) | 이 이미지를 기반으로 컨테이너를 시작했을 때 실행할 기본 프로그램을 정의합니다. Dockerfile마다 `CMD`는 하나만 유효하며, 여러 개가 있으면 마지막 `CMD`만 적용됩니다. |

Dockerfile은 이미지 빌드의 핵심 입력이며, 고유한 구성에 따라 자동화된 다중 레이어 이미지 빌드를 할 수 있게 해 줍니다. Dockerfile은 단순하게 시작해, 필요에 따라 더 복잡한 시나리오를 지원하도록 키워 나갈 수 있습니다.

### 파일 이름

Dockerfile에 사용하는 기본 파일 이름은 확장자가 없는 `Dockerfile`입니다. 기본 이름을 사용하면 추가 명령 플래그를 지정하지 않고 `docker build` 명령을 실행할 수 있습니다.

일부 프로젝트에서는 특정 목적을 위한 별도의 Dockerfile이 필요할 수 있습니다. 흔한 관례는 이런 파일의 이름을 `<something>.Dockerfile`로 짓는 것입니다. `docker build` 명령의 `--file` 플래그로 Dockerfile 파일 이름을 지정할 수 있습니다. `--file` 플래그에 대해서는 [`docker build` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/build/#file)를 참고하세요.

!!! note "Note"

    프로젝트의 기본 Dockerfile에는 기본값(`Dockerfile`)을 사용하기를 권장합니다.

## Docker 이미지

Docker 이미지는 레이어로 구성됩니다. 각 레이어는 Dockerfile에 있는 빌드 지시어의 결과입니다. 레이어는 순서대로 쌓이며, 각각은 이전 레이어에 적용된 변경 사항을 나타내는 델타입니다.

### 예

Docker로 애플리케이션을 빌드하는 일반적인 워크플로는 다음과 같습니다.

다음 예제 코드는 Flask 프레임워크를 사용해 Python으로 작성한 작은 "Hello World" 애플리케이션입니다.

```python
from flask import Flask
app = Flask(__name__)

@app.route("/")
def hello():
    return "Hello World!"
```

Docker Build 없이 이 애플리케이션을 배송하고 배포하려면 다음을 확인해야 합니다.

- 필요한 런타임 의존성이 서버에 설치되어 있는지
- Python 코드가 서버의 파일 시스템에 업로드되는지
- 서버가 필요한 매개변수를 사용해 애플리케이션을 시작하는지

다음 Dockerfile은 모든 의존성이 설치되어 있고 애플리케이션을 자동으로 시작하는 컨테이너 이미지를 만듭니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:22.04

# install app dependencies
RUN apt-get update && apt-get install -y python3 python3-pip
RUN pip install flask==3.0.*

# install app
COPY hello.py /

# final configuration
ENV FLASK_APP=hello
EXPOSE 8000
CMD ["flask", "run", "--host", "0.0.0.0", "--port", "8000"]
```

이 Dockerfile이 하는 일을 나누어 살펴보면 다음과 같습니다.

- [Dockerfile 문법](#dockerfile-syntax)
- [베이스 이미지](#base-image)
- [환경 설정](#environment-setup)
- [주석](#comments)
- [의존성 설치](#installing-dependencies)
- [파일 복사](#copying-files)
- [환경 변수 설정](#setting-environment-variables)
- [노출된 포트](#exposed-ports)
- [애플리케이션 시작](#starting-the-application)

### Dockerfile 문법

Dockerfile에 가장 먼저 추가할 줄은 [`# syntax` 파서 지시자](../../reference/dockerfile.md#syntax)입니다. 선택 사항이지만, 이 지시자는 Dockerfile을 파싱할 때 어떤 문법을 사용할지 Docker 빌더에 알려 주며, [BuildKit이 활성화된](../buildkit/index.md#getting-started) 이전 버전의 Docker가 빌드를 시작하기 전에 특정 [Dockerfile 프런트엔드](../buildkit/frontend.md)를 사용할 수 있게 합니다. [파서 지시자](../../reference/dockerfile.md#parser-directives)는 Dockerfile의 다른 주석, 공백, Dockerfile 지시어보다 앞에 나와야 하며, Dockerfile의 첫 줄이어야 합니다.

```dockerfile
# syntax=docker/dockerfile:1
```

!!! tip "Tip"

    항상 버전 1 문법의 최신 릴리스를 가리키는 `docker/dockerfile:1`을 사용하기를 권장합니다. BuildKit은 빌드하기 전에 문법 업데이트를 자동으로 확인해 가장 최신 버전을 사용하게 합니다.

### 베이스 이미지

syntax 지시자 다음 줄은 사용할 베이스 이미지를 정의합니다.

```dockerfile
FROM ubuntu:22.04
```

[`FROM` 지시어](../../reference/dockerfile.md#from)는 베이스 이미지를 Ubuntu 22.04 릴리스로 설정합니다. 뒤따르는 모든 지시어는 이 베이스 이미지, 즉 Ubuntu 환경에서 실행됩니다. `ubuntu:22.04`라는 표기는 Docker 이미지에 이름을 붙이는 `name:tag` 표준을 따릅니다. 이미지를 빌드할 때 이 표기로 이미지 이름을 지정합니다. Dockerfile의 `FROM` 지시어로 빌드 단계에 가져와 프로젝트에서 활용할 수 있는 공개 이미지가 많이 있습니다.

[Docker Hub](https://hub.docker.com/search?badges=official)에는 이 용도로 사용할 수 있는 공식 이미지가 많이 있습니다.

### 환경 설정

다음 줄은 베이스 이미지 안에서 빌드 명령을 실행합니다.

```dockerfile
# install app dependencies
RUN apt-get update && apt-get install -y python3 python3-pip
```

이 [`RUN` 지시어](../../reference/dockerfile.md#run)는 Ubuntu에서 셸을 실행해 APT 패키지 색인을 업데이트하고 컨테이너에 Python 도구를 설치합니다.

### 주석

`# install app dependencies` 줄을 눈여겨보세요. 이것은 주석입니다. Dockerfile의 주석은 `#` 기호로 시작합니다. Dockerfile이 발전함에 따라, 주석은 미래의 자신을 포함해 앞으로 이 파일을 읽고 편집할 사람에게 Dockerfile의 동작 방식을 알려 주는 데 큰 도움이 됩니다.

!!! note "Note"

    주석이 파일 첫 줄의 [syntax 지시자](#dockerfile-syntax)와 같은 기호로 표시된다는 점을 알아차렸을 수도 있습니다. 이 기호는 패턴이 지시자와 일치하고 Dockerfile의 맨 앞에 나올 때만 지시자로 해석됩니다. 그 외에는 주석으로 취급됩니다.

### 의존성 설치

두 번째 `RUN` 지시어는 Python 애플리케이션에 필요한 `flask` 의존성을 설치합니다.

```dockerfile
RUN pip install flask==3.0.*
```

이 지시어를 실행하려면 먼저 빌드 컨테이너에 `pip`가 설치되어 있어야 합니다. 첫 번째 `RUN` 명령이 `pip`를 설치하므로 이 명령으로 flask 웹 프레임워크를 설치할 수 있습니다.

### 파일 복사

다음 지시어는 [`COPY` 지시어](../../reference/dockerfile.md#copy)를 사용해 `hello.py` 파일을 로컬 빌드 컨텍스트에서 이미지의 루트 디렉터리로 복사합니다.

```dockerfile
COPY hello.py /
```

[빌드 컨텍스트](context.md)는 `COPY`와 `ADD` 같은 Dockerfile 지시어에서 접근할 수 있는 파일의 집합입니다.

`COPY` 지시어가 끝나면 `hello.py` 파일이 빌드 컨테이너의 파일 시스템에 추가됩니다.

### 환경 변수 설정하기

애플리케이션이 환경 변수를 사용한다면 [`ENV` 지시어](../../reference/dockerfile.md#env)로 Docker 빌드에서 환경 변수를 설정할 수 있습니다.

```dockerfile
ENV FLASK_APP=hello
```

이 줄은 나중에 필요한 Linux 환경 변수를 설정합니다. 이 예제에서 사용하는 프레임워크인 Flask는 이 변수로 애플리케이션을 시작합니다. 이 변수가 없으면 flask는 실행할 애플리케이션을 어디에서 찾아야 하는지 알 수 없습니다.

### 노출된 포트

[`EXPOSE` 지시어](../../reference/dockerfile.md#expose)는 최종 이미지에 `8000` 포트에서 수신 대기하는 서비스가 있음을 표시합니다.

```dockerfile
EXPOSE 8000
```

이 지시어는 필수는 아니지만 좋은 관행이며, 도구와 팀 구성원이 이 애플리케이션이 무엇을 하는지 이해하는 데 도움이 됩니다.

### 애플리케이션 시작

마지막으로 [`CMD` 지시어](../../reference/dockerfile.md#cmd)는 사용자가 이 이미지를 기반으로 컨테이너를 시작할 때 실행할 명령을 설정합니다.

```dockerfile
CMD ["flask", "run", "--host", "0.0.0.0", "--port", "8000"]
```

이 명령은 모든 주소의 `8000` 포트에서 수신 대기하는 flask 개발 서버를 시작합니다. 이 예제는 `CMD`의 "exec 형식"을 사용합니다. "셸 형식"을 사용할 수도 있습니다.

```dockerfile
CMD flask run --host 0.0.0.0 --port 8000
```

두 형식 사이에는 미묘한 차이가 있습니다. 예를 들면 `SIGTERM`과 `SIGKILL` 같은 시그널을 처리하는 방식이 다릅니다. 이 차이에 대한 자세한 내용은 [셸 형식과 exec 형식](../../reference/dockerfile.md#shell-and-exec-form)을 참고하세요.

## 빌드

[이전 절](#example)의 Dockerfile 예제로 컨테이너 이미지를 빌드하려면 `docker build` 명령을 사용합니다.

```console
$ docker build -t test:latest .
```

`-t test:latest` 옵션은 이미지의 이름과 태그를 지정합니다.

명령 끝의 점 하나(`.`)는 [빌드 컨텍스트](context.md)를 현재 디렉터리로 설정합니다. 즉 빌드는 명령을 호출한 디렉터리에 Dockerfile과 `hello.py` 파일이 있을 것으로 기대합니다. 파일이 거기에 없으면 빌드가 실패합니다.

이미지를 빌드한 뒤에는 `docker run`에 이미지 이름을 지정해 애플리케이션을 컨테이너로 실행할 수 있습니다.

```console
$ docker run -p 127.0.0.1:8000:8000 test:latest
```

이렇게 하면 컨테이너의 8000 포트가 Docker 호스트의 `http://localhost:8000`에 게시됩니다.

!!! tip "Tip"

    Visual Studio Code에서 Dockerfile의 린팅, 코드 탐색, 취약점 스캔을 개선하려면 [Docker DX](https://marketplace.visualstudio.com/items?itemName=docker.docker) 확장을 참고하세요.
