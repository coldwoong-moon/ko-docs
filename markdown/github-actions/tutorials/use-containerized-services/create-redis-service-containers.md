<!-- 원문: https://docs.github.com/en/actions/tutorials/use-containerized-services/create-redis-service-containers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Redis 서비스 컨테이너 만들기

서비스 컨테이너를 사용해 워크플로에 Redis 클라이언트를 만들 수 있습니다. 이 가이드에서는 컨테이너에서 실행되거나 러너 머신에서 직접 실행되는 작업에 대해 Redis 서비스를 만드는 예를 보여 줍니다.

## 소개

이 가이드에서는 Docker Hub `redis` 이미지를 사용해 서비스 컨테이너를 구성하는 워크플로 예를 보여 줍니다. 이 워크플로는 Redis 클라이언트를 만들고 클라이언트에 데이터를 채우는 스크립트를 실행합니다. 워크플로가 Redis 클라이언트를 만들고 채우는지 테스트하기 위해 스크립트는 클라이언트의 데이터를 콘솔에 출력합니다.

!!! note "Note"

    워크플로에서 Docker 컨테이너 액션, 작업 컨테이너 또는 서비스 컨테이너를 사용하는 경우 다음과 같이 Linux 러너를 사용해야 합니다.

    - GitHub 호스팅 러너를 사용하는 경우 Ubuntu 러너를 사용해야 합니다.
    - 자체 호스팅 러너를 사용하는 경우 Linux 머신을 러너로 사용해야 하며 Docker가 설치되어 있어야 합니다.

## 사전 요구 사항

서비스 컨테이너가 GitHub Actions에서 작동하는 방식과 작업을 러너에서 직접 실행하는 경우와 컨테이너에서 실행하는 경우의 네트워킹 차이를 잘 알고 있어야 합니다. 자세한 내용은 [Docker 서비스 컨테이너와 통신하기](use-docker-service-containers.md)를 참고하세요.

YAML, GitHub Actions 구문, Redis를 기본적으로 이해하고 있으면 도움이 될 수도 있습니다. 자세한 내용은 다음을 참고하세요.

- [워크플로 작성하기](../../how-tos/write-workflows/index.md)
- Redis 문서의 [Getting Started with Redis](https://redis.io/learn/howtos/quick-start)

## 컨테이너에서 작업 실행하기

작업이 컨테이너에서 실행되도록 구성하면 작업과 서비스 컨테이너 간의 네트워킹 구성이 간소화됩니다. 같은 사용자 정의 브리지 네트워크에 있는 Docker 컨테이너는 서로에게 모든 포트를 노출하므로 서비스 컨테이너 포트를 Docker 호스트에 매핑할 필요가 없습니다. 워크플로에서 구성한 레이블을 사용해 작업 컨테이너에서 서비스 컨테이너에 접근할 수 있습니다.

이 워크플로 파일을 리포지토리의 `.github/workflows` 디렉터리에 복사하고 필요에 따라 수정할 수 있습니다.

```yaml
name: Redis container example
on: push

jobs:
  # Label of the container job
  container-job:
    # Containers must run in Linux based operating systems
    runs-on: ubuntu-latest
    # Docker Hub image that `container-job` executes in
    container: node:20-bookworm-slim

    # Service containers to run with `container-job`
    services:
      # Label used to access the service container
      redis:
        # Docker Hub image
        image: redis
        # Set health checks to wait until redis has started
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      # Downloads a copy of the code in your repository before running CI tests
      - name: Check out repository code
        uses: actions/checkout@v6

      # Performs a clean installation of all dependencies in the `package.json` file
      # For more information, see https://docs.npmjs.com/cli/ci.html
      - name: Install dependencies
        run: npm ci

      - name: Connect to Redis
        # Runs a script that creates a Redis client, populates
        # the client with data, and retrieves data
        run: node client.js
        # Environment variable used by the `client.js` script to create a new Redis client.
        env:
          # The hostname used to communicate with the Redis service container
          REDIS_HOST: redis
          # The default Redis port
          REDIS_PORT: 6379
```

### 컨테이너 작업 구성하기

이 워크플로는 `node:20-bookworm-slim` 컨테이너에서 실행되는 작업을 구성하고 `ubuntu-latest` GitHub 호스팅 러너를 컨테이너의 Docker 호스트로 사용합니다. `node:20-bookworm-slim` 컨테이너에 대한 자세한 내용은 Docker Hub의 [node 이미지](https://hub.docker.com/_/node)를 참고하세요.

이 워크플로는 `redis` 레이블이 있는 서비스 컨테이너를 구성합니다. 모든 서비스는 컨테이너에서 실행되어야 하므로 각 서비스에는 컨테이너 `image`를 지정해야 합니다. 이 예에서는 `redis` 컨테이너 이미지를 사용하고, 서비스가 실행 중인지 확인하기 위한 상태 확인 옵션을 포함합니다. 버전을 지정하려면 이미지 이름에 태그를 추가하세요(예: `redis:6`). 자세한 내용은 Docker Hub의 [redis 이미지](https://hub.docker.com/_/redis)를 참고하세요.

```yaml
jobs:
  # Label of the container job
  container-job:
    # Containers must run in Linux based operating systems
    runs-on: ubuntu-latest
    # Docker Hub image that `container-job` executes in
    container: node:20-bookworm-slim

    # Service containers to run with `container-job`
    services:
      # Label used to access the service container
      redis:
        # Docker Hub image
        image: redis
        # Set health checks to wait until redis has started
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
```

### 컨테이너 작업의 단계 구성하기

이 워크플로는 다음 단계를 수행합니다.

1. 러너에서 리포지토리를 체크아웃합니다.
1. 종속성을 설치합니다.
1. 스크립트를 실행해 클라이언트를 만듭니다.

```yaml
steps:
  # Downloads a copy of the code in your repository before running CI tests
  - name: Check out repository code
    uses: actions/checkout@v6

  # Performs a clean installation of all dependencies in the `package.json` file
  # For more information, see https://docs.npmjs.com/cli/ci.html
  - name: Install dependencies
    run: npm ci

  - name: Connect to Redis
    # Runs a script that creates a Redis client, populates
    # the client with data, and retrieves data
    run: node client.js
    # Environment variable used by the `client.js` script to create a new Redis client.
    env:
      # The hostname used to communicate with the Redis service container
      REDIS_HOST: redis
      # The default Redis port
      REDIS_PORT: 6379
```

*client.js* 스크립트는 `REDIS_HOST`와 `REDIS_PORT` 환경 변수를 찾아 클라이언트를 만듭니다. 워크플로는 "Connect to Redis" 단계의 일부로 이 두 환경 변수를 설정해 *client.js* 스크립트에서 사용할 수 있게 합니다. 스크립트에 대한 자세한 내용은 [Redis 서비스 컨테이너 테스트하기](#testing-the-redis-service-container)를 참고하세요.

Redis 서비스의 호스트 이름은 워크플로에서 구성한 레이블이며, 이 경우 `redis`입니다. 같은 사용자 정의 브리지 네트워크에 있는 Docker 컨테이너는 기본적으로 모든 포트를 열기 때문에 기본 Redis 포트 6379에서 서비스 컨테이너에 접근할 수 있습니다.

## 러너 머신에서 직접 작업 실행하기

러너 머신에서 직접 작업을 실행하는 경우 서비스 컨테이너의 포트를 Docker 호스트의 포트에 매핑해야 합니다. `localhost`와 Docker 호스트 포트 번호를 사용해 Docker 호스트에서 서비스 컨테이너에 접근할 수 있습니다.

이 워크플로 파일을 리포지토리의 `.github/workflows` 디렉터리에 복사하고 필요에 따라 수정할 수 있습니다.

```yaml
name: Redis runner example
on: push

jobs:
  # Label of the runner job
  runner-job:
    # You must use a Linux environment when using service containers or container jobs
    runs-on: ubuntu-latest

    # Service containers to run with `runner-job`
    services:
      # Label used to access the service container
      redis:
        # Docker Hub image
        image: redis
        # Set health checks to wait until redis has started
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          # Maps port 6379 on service container to the host
          - 6379:6379

    steps:
      # Downloads a copy of the code in your repository before running CI tests
      - name: Check out repository code
        uses: actions/checkout@v6

      # Performs a clean installation of all dependencies in the `package.json` file
      # For more information, see https://docs.npmjs.com/cli/ci.html
      - name: Install dependencies
        run: npm ci

      - name: Connect to Redis
        # Runs a script that creates a Redis client, populates
        # the client with data, and retrieves data
        run: node client.js
        # Environment variable used by the `client.js` script to create
        # a new Redis client.
        env:
          # The hostname used to communicate with the Redis service container
          REDIS_HOST: localhost
          # The default Redis port
          REDIS_PORT: 6379
```

### 러너 작업 구성하기

이 예에서는 `ubuntu-latest` GitHub 호스팅 러너를 Docker 호스트로 사용합니다.

이 워크플로는 `redis` 레이블이 있는 서비스 컨테이너를 구성합니다. 모든 서비스는 컨테이너에서 실행되어야 하므로 각 서비스에는 컨테이너 `image`를 지정해야 합니다. 이 예에서는 `redis` 컨테이너 이미지를 사용하고, 서비스가 실행 중인지 확인하기 위한 상태 확인 옵션을 포함합니다. 버전을 지정하려면 이미지 이름에 태그를 추가하세요(예: `redis:6`). 자세한 내용은 Docker Hub의 [redis 이미지](https://hub.docker.com/_/redis)를 참고하세요.

이 워크플로는 Redis 서비스 컨테이너의 포트 6379를 Docker 호스트에 매핑합니다. `ports` 키워드에 대한 자세한 내용은 [Docker 서비스 컨테이너와 통신하기](use-docker-service-containers.md#mapping-docker-host-and-service-container-ports)를 참고하세요.

```yaml
jobs:
  # Label of the runner job
  runner-job:
    # You must use a Linux environment when using service containers or container jobs
    runs-on: ubuntu-latest

    # Service containers to run with `runner-job`
    services:
      # Label used to access the service container
      redis:
        # Docker Hub image
        image: redis
        # Set health checks to wait until redis has started
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          # Maps port 6379 on service container to the host
          - 6379:6379
```

### 러너 작업의 단계 구성하기

이 워크플로는 다음 단계를 수행합니다.

1. 러너에서 리포지토리를 체크아웃합니다.
1. 종속성을 설치합니다.
1. 스크립트를 실행해 클라이언트를 만듭니다.

```yaml
steps:
  # Downloads a copy of the code in your repository before running CI tests
  - name: Check out repository code
    uses: actions/checkout@v6

  # Performs a clean installation of all dependencies in the `package.json` file
  # For more information, see https://docs.npmjs.com/cli/ci.html
  - name: Install dependencies
    run: npm ci

  - name: Connect to Redis
    # Runs a script that creates a Redis client, populates
    # the client with data, and retrieves data
    run: node client.js
    # Environment variable used by the `client.js` script to create
    # a new Redis client.
    env:
      # The hostname used to communicate with the Redis service container
      REDIS_HOST: localhost
      # The default Redis port
      REDIS_PORT: 6379
```

*client.js* 스크립트는 `REDIS_HOST`와 `REDIS_PORT` 환경 변수를 찾아 클라이언트를 만듭니다. 워크플로는 "Connect to Redis" 단계의 일부로 이 두 환경 변수를 설정해 *client.js* 스크립트에서 사용할 수 있게 합니다. 스크립트에 대한 자세한 내용은 [Redis 서비스 컨테이너 테스트하기](#testing-the-redis-service-container)를 참고하세요.

호스트 이름은 `localhost` 또는 `127.0.0.1`입니다.

## Redis 서비스 컨테이너 테스트하기

Redis 클라이언트를 만들고 클라이언트에 자리 표시자 데이터를 채우는 다음 스크립트를 사용해 워크플로를 테스트할 수 있습니다. 그런 다음 스크립트는 Redis 클라이언트에 저장된 값을 터미널에 출력합니다. 원하는 언어를 스크립트에 사용할 수 있지만 이 예에서는 Node.js와 `redis` npm 모듈을 사용합니다. 자세한 내용은 [npm redis 모듈](https://www.npmjs.com/package/redis)을 참고하세요.

*client.js*를 수정해 워크플로에 필요한 모든 Redis 작업을 포함할 수 있습니다. 이 예에서 스크립트는 Redis 클라이언트 인스턴스를 만들고, 자리 표시자 데이터를 추가한 다음, 데이터를 검색합니다.

다음 코드로 *client.js*라는 새 파일을 리포지토리에 추가하세요.

```javascript
const redis = require("redis");

// Creates a new Redis client
// If REDIS_HOST is not set, the default host is localhost
// If REDIS_PORT is not set, the default port is 6379
const redisClient = redis.createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
});

redisClient.on("error", (err) => console.log("Error", err));

(async () => {
  await redisClient.connect();

  // Sets the key "octocat" to a value of "Mona the octocat"
  const setKeyReply = await redisClient.set("octocat", "Mona the Octocat");
  console.log("Reply: " + setKeyReply);
  // Sets a key to "species", field to "octocat", and "value" to "Cat and Octopus"
  const SetFieldOctocatReply = await redisClient.hSet("species", "octocat", "Cat and Octopus");
  console.log("Reply: " + SetFieldOctocatReply);
  // Sets a key to "species", field to "dinotocat", and "value" to "Dinosaur and Octopus"
  const SetFieldDinotocatReply = await redisClient.hSet("species", "dinotocat", "Dinosaur and Octopus");
  console.log("Reply: " + SetFieldDinotocatReply);
  // Sets a key to "species", field to "robotocat", and "value" to "Cat and Robot"
  const SetFieldRobotocatReply = await redisClient.hSet("species", "robotocat", "Cat and Robot");
  console.log("Reply: " + SetFieldRobotocatReply);

  try {
    // Gets all fields in "species" key
    const replies = await redisClient.hKeys("species");
    console.log(replies.length + " replies:");
    replies.forEach((reply, i) => {
        console.log("    " + i + ": " + reply);
    });
    await redisClient.quit();
  }
  catch (err) {
    // statements to handle any exceptions
  }
})();
```

이 스크립트는 `host`와 `port` 매개변수를 받는 `createClient` 메서드를 사용해 새 Redis 클라이언트를 만듭니다. 스크립트는 `REDIS_HOST`와 `REDIS_PORT` 환경 변수를 사용해 클라이언트의 IP 주소와 포트를 설정합니다. `host`와 `port`가 정의되지 않은 경우 기본 호스트는 `localhost`이고 기본 포트는 6379입니다.

이 스크립트는 `set`과 `hset` 메서드를 사용해 데이터베이스에 몇 가지 키, 필드, 값을 채웁니다. Redis 클라이언트에 데이터가 포함되어 있는지 확인하기 위해 스크립트는 데이터베이스의 내용을 콘솔 로그에 출력합니다.

이 워크플로를 실행하면 "Connect to Redis" 단계에서 Redis 클라이언트를 만들고 데이터를 추가했음을 확인하는 다음 출력을 볼 수 있습니다.

```shell
Reply: OK
Reply: 1
Reply: 1
Reply: 1
3 replies:
    0: octocat
    1: dinotocat
    2: robotocat
```
