<!-- 원문: https://docs.docker.com/engine/swarm/stack-deploy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm에 스택 배포하기

Docker Engine을 Swarm 모드로 실행할 때 `docker stack deploy`를 사용해 완전한 애플리케이션 스택을 Swarm에 배포할 수 있습니다. `deploy` 명령은 [Compose 파일](../../reference/compose-file/legacy-versions.md) 형식의 스택 설명을 받습니다.

!!! note "Note"

    `docker stack deploy` 명령은 Compose V1에서 사용하던 레거시 [Compose 파일 버전 3](../../reference/compose-file/legacy-versions.md) 형식을 사용합니다. [Compose 사양](../../reference/compose-file/index.md)에서 정의하는 최신 형식은 `docker stack deploy` 명령과 호환되지 않습니다.

    Compose의 발전 과정에 대한 자세한 내용은 [Compose의 역사](../../compose/intro/history.md)를 참고하세요.

이 튜토리얼을 진행하려면 다음이 필요합니다.

1. [Swarm 모드](swarm-mode.md)로 실행 중인 Docker Engine. Swarm 모드에 익숙하지 않다면 [Swarm 모드 핵심 개념](key-concepts.md)과 [서비스의 동작 방식](how-swarm-mode-works/services.md)을 읽어 보는 것이 좋습니다.

    !!! note "Note"

        로컬 개발 환경에서 시험해 보고 있다면 `docker swarm init`으로 엔진을 Swarm 모드로 전환할 수 있습니다.

        이미 다중 노드 Swarm을 실행하고 있다면 모든 `docker stack`과 `docker service` 명령은 매니저 노드에서 실행해야 한다는 점을 염두에 두세요.

2. 현재 버전의 [Docker Compose](../../compose/install/index.md).

## Docker 레지스트리 설정하기

Swarm은 여러 Docker Engine으로 구성되므로 모든 엔진에 이미지를 배포하려면 레지스트리가 필요합니다. [Docker Hub](https://hub.docker.com)를 사용하거나 직접 레지스트리를 운영할 수 있습니다. 다음은 나중에 폐기할 수 있는 임시 레지스트리를 만드는 방법입니다.

1. Swarm에서 레지스트리를 서비스로 시작합니다.

    ```console
    $ docker service create --name registry --publish published=5000,target=5000 registry:2
    ```

2. `docker service ls`로 상태를 확인합니다.

    ```console
    $ docker service ls

    ID            NAME      REPLICAS  IMAGE                                                                               COMMAND
    l7791tpuwkco  registry  1/1       registry:2@sha256:1152291c7f93a4ea2ddc95e46d142c31e743b6dd70e194af9e6ebe530f782c17
    ```

    `REPLICAS`에 `1/1`이 표시되면 실행 중인 것입니다. `0/1`이 표시되면 아마 아직 이미지를 가져오고 있을 것입니다.

3. `curl`로 동작하는지 확인합니다.

    ```console
    $ curl http://127.0.0.1:5000/v2/

    {}
    ```

## 예제 애플리케이션 만들기

이 가이드에서 사용하는 앱은 [Docker Compose 시작하기](../../compose/gettingstarted.md) 가이드의 방문 횟수 카운터 앱을 기반으로 합니다. 이 앱은 Redis 인스턴스에 카운터를 유지하고 방문할 때마다 카운터를 증가시키는 Python 앱으로 구성됩니다.

1. 프로젝트의 디렉터리를 만듭니다.

    ```console
    $ mkdir stackdemo
    $ cd stackdemo
    ```

2. 프로젝트 디렉터리에 `app.py` 파일을 만들고 다음 내용을 붙여 넣습니다.

    ```python
    from flask import Flask
    from redis import Redis

    app = Flask(__name__)
    redis = Redis(host='redis', port=6379)

    @app.route('/')
    def hello():
        count = redis.incr('hits')
        return 'Hello World! I have been seen {} times.\n'.format(count)

    if __name__ == "__main__":
        app.run(host="0.0.0.0", port=8000, debug=True)
    ```

3. `requirements.txt` 파일을 만들고 다음 두 줄을 붙여 넣습니다.

    ```text
    flask
    redis
    ```

4. `Dockerfile` 파일을 만들고 다음 내용을 붙여 넣습니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM python:3.4-alpine
    ADD . /code
    WORKDIR /code
    RUN pip install -r requirements.txt
    CMD ["python", "app.py"]
    ```

5. `compose.yaml` 파일을 만들고 다음 내용을 붙여 넣습니다.

    ```yaml
      services:
        web:
          image: 127.0.0.1:5000/stackdemo
          build: .
          ports:
            - "8000:8000"
        redis:
          image: redis:alpine
    ```

    웹 앱의 이미지는 위에서 정의한 Dockerfile을 사용해 빌드합니다. 또한 앞서 만든 레지스트리의 주소인 `127.0.0.1:5000`으로 태그를 지정합니다. 이는 앱을 Swarm에 배포할 때 중요합니다.

## Compose로 앱 테스트하기

1. `docker compose up`으로 앱을 시작합니다. 이 명령은 웹 앱 이미지를 빌드하고, Redis 이미지가 아직 없으면 가져온 다음 컨테이너 두 개를 만듭니다.

    엔진이 Swarm 모드에 있다는 경고가 표시됩니다. Compose는 Swarm 모드를 활용하지 않고 모든 것을 단일 노드에 배포하기 때문입니다. 이 경고는 무시해도 됩니다.

    ```console
    $ docker compose up -d

    WARNING: The Docker Engine you're using is running in swarm mode.

    Compose does not use swarm mode to deploy services to multiple nodes in
    a swarm. All containers are scheduled on the current node.

    To deploy your application across the swarm, use `docker stack deploy`.

    Creating network "stackdemo_default" with the default driver
    Building web
    ...(build output)...
    Creating stackdemo_redis_1
    Creating stackdemo_web_1
    ```

2. `docker compose ps`로 앱이 실행 중인지 확인합니다.

    ```console
    $ docker compose ps

          Name                     Command               State           Ports
    -----------------------------------------------------------------------------------
    stackdemo_redis_1   docker-entrypoint.sh redis ...   Up      6379/tcp
    stackdemo_web_1     python app.py                    Up      0.0.0.0:8000->8000/tcp
    ```

    `curl`로 앱을 테스트할 수 있습니다.

    ```console
    $ curl http://localhost:8000
    Hello World! I have been seen 1 times.

    $ curl http://localhost:8000
    Hello World! I have been seen 2 times.

    $ curl http://localhost:8000
    Hello World! I have been seen 3 times.
    ```

3. 앱을 종료합니다.

    ```console
    $ docker compose down --volumes

    Stopping stackdemo_web_1 ... done
    Stopping stackdemo_redis_1 ... done
    Removing stackdemo_web_1 ... done
    Removing stackdemo_redis_1 ... done
    Removing network stackdemo_default
    ```

## 생성된 이미지를 레지스트리에 푸시하기

웹 앱의 이미지를 Swarm 전체에 배포하려면 앞서 설정한 레지스트리에 푸시해야 합니다. Compose를 사용하면 매우 간단합니다.

```console
$ docker compose push

Pushing web (127.0.0.1:5000/stackdemo:latest)...
The push refers to a repository [127.0.0.1:5000/stackdemo]
5b5a49501a76: Pushed
be44185ce609: Pushed
bd7330a79bcf: Pushed
c9fc143a069a: Pushed
011b303988d2: Pushed
latest: digest: sha256:a81840ebf5ac24b42c1c676cbda3b2cb144580ee347c07e1bc80e35e5ca76507 size: 1372
```

이제 스택을 배포할 준비가 되었습니다.

## 스택을 Swarm에 배포하기

1. `docker stack deploy`로 스택을 만듭니다.

    ```console
    $ docker stack deploy --compose-file compose.yaml stackdemo

    Ignoring unsupported options: build

    Creating network stackdemo_default
    Creating service stackdemo_web
    Creating service stackdemo_redis
    ```

    마지막 인수는 스택의 이름입니다. 각 네트워크, 볼륨, 서비스 이름에는 스택 이름이 접두사로 붙습니다.

2. `docker stack services stackdemo`로 실행 중인지 확인합니다.

    ```console
    $ docker stack services stackdemo

    ID            NAME             MODE        REPLICAS  IMAGE
    orvjk2263y1p  stackdemo_redis  replicated  1/1       redis:3.2-alpine@sha256:f1ed3708f538b537eb9c2a7dd50dc90a706f7debd7e1196c9264edeea521a86d
    s1nf0xy8t1un  stackdemo_web    replicated  1/1       127.0.0.1:5000/stackdemo@sha256:adb070e0805d04ba2f92c724298370b7a4eb19860222120d43e0f6351ddbc26f
    ```

    실행되면 두 서비스 모두 `REPLICAS`에 `1/1`이 표시되어야 합니다. 다중 노드 Swarm이라면 이미지를 가져와야 하므로 시간이 걸릴 수 있습니다.

    이전과 마찬가지로 `curl`로 앱을 테스트할 수 있습니다.

    ```console
    $ curl http://localhost:8000
    Hello World! I have been seen 1 times.

    $ curl http://localhost:8000
    Hello World! I have been seen 2 times.

    $ curl http://localhost:8000
    Hello World! I have been seen 3 times.
    ```

    Docker에 내장된 라우팅 메시를 사용하면 Swarm의 어떤 노드든 `8000`번 포트로 접근해 앱으로 라우팅될 수 있습니다.

    ```console
    $ curl http://address-of-other-node:8000
    Hello World! I have been seen 4 times.
    ```

3. `docker stack rm`으로 스택을 종료합니다.

    ```console
    $ docker stack rm stackdemo

    Removing service stackdemo_web
    Removing service stackdemo_redis
    Removing network stackdemo_default
    ```

4. `docker service rm`으로 레지스트리를 종료합니다.

    ```console
    $ docker service rm registry
    ```

5. 로컬 머신에서 시험해 보는 중이고 Docker Engine을 Swarm 모드에서 빼내려면 `docker swarm leave`를 사용합니다.

    ```console
    $ docker swarm leave --force

    Node left the swarm.
    ```
