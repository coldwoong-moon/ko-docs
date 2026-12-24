<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/docker/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Docker에서 Redis Open Source 실행하기

Docker를 사용하여 Redis Open Source를 실행하는 방법

## Docker 설치하기

운영 체제에 맞는 Docker 설치 지침을 따르세요.

- [Linux](https://docs.docker.com/desktop/setup/install/linux/)
- [macOS](https://docs.docker.com/docker-for-mac/install/)
- [Windows](https://store.docker.com/editions/community/docker-ce-desktop-windows)

!!! note "참고"

    Windows에서는 Docker가 Linux 기반 컨테이너를 실행하도록 구성되어 있는지 확인하세요.

## Docker에서 Redis Open Source 실행하기

`redis:<version>` 이미지를 사용하여 Redis Open Source 서버를 시작하려면 터미널에서 다음 명령을 실행하세요.

```bash
docker run -d --name redis -p 6379:6379 redis:<version>
```

## redis-cli로 연결하기

그런 다음 다른 Redis 인스턴스에 연결할 때와 마찬가지로 `redis-cli`를 사용하여 서버에 연결할 수 있습니다.

`redis-cli`가 로컬에 설치되어 있지 않으면 Docker 컨테이너에서 실행할 수 있습니다.

```bash
$ docker exec -it redis redis-cli
```

`redis-cli`를 로컬에 설치하려면 [redis-cli 설치](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/install-redis-cli/)를 참고하세요.

`redis-cli`가 이미 로컬에 설치되어 있으면 터미널에서 실행할 수 있습니다.

```bash
$ redis-cli -h 127.0.0.1 -p 6379
```

## 로컬 구성 파일 사용하기

기본적으로 Redis Docker 컨테이너는 Redis의 내부 구성 파일을 사용합니다. 로컬 구성 파일로 Redis를 시작하려면 다음 중 하나를 수행하세요.

다음과 같이 컨텍스트의 `redis.conf`를 `/data/`에 추가하는 자체 Dockerfile을 만들 수 있습니다.

```
FROM redis
COPY redis.conf /usr/local/etc/redis/redis.conf
CMD [ "redis-server", "/usr/local/etc/redis/redis.conf" ]
```

또는 docker run 옵션으로 비슷하게 지정할 수 있습니다.

```bash
$ docker run -v /myredis/conf:/usr/local/etc/redis --name myredis redis redis-server /usr/local/etc/redis/redis.conf
```

여기서 `/myredis/conf/`는 `redis.conf` 파일이 들어 있는 로컬 디렉터리입니다. 이 방법을 사용하면 redis 컨테이너용 Dockerfile이 필요하지 않습니다.

구성과 작동 모드에 따라 Redis가 추가 구성 파일을 만들거나 기존 파일을 다시 써야 할 수 있으므로, 매핑된 디렉터리는 쓰기 가능해야 합니다.

## 데이터 영속성을 위해 로컬 저장소 사용하기

디렉터리나 파일을 Docker 컨테이너에 마운트하려면 -v를 지정하여 로컬 볼륨을 구성하세요. 이 명령은 모든 데이터를 로컬 디렉터리 local-data에 저장합니다.

```bash
$ docker run -v /local-data/:/data --name redis -p 6379:6379 redis:<version>
```

자세한 옵션은 [Docker Hub의 공식 Redis 페이지](https://hub.docker.com/_/redis)를 참고하세요.
