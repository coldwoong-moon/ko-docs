<!-- 원문: https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# PostgreSQL 서비스 컨테이너 만들기

워크플로에서 사용할 PostgreSQL 서비스 컨테이너를 만들 수 있습니다. 이 가이드에서는 컨테이너에서 실행되거나 러너 머신에서 직접 실행되는 작업에 대해 PostgreSQL 서비스를 만드는 예를 보여 줍니다.

## 소개

이 가이드에서는 Docker Hub `postgres` 이미지를 사용해 서비스 컨테이너를 구성하는 워크플로 예를 보여 줍니다. 이 워크플로는 PostgreSQL 서비스에 연결하고, 테이블을 만들고, 테이블에 데이터를 채우는 스크립트를 실행합니다. 워크플로가 PostgreSQL 테이블을 만들고 채우는지 테스트하기 위해 스크립트는 테이블의 데이터를 콘솔에 출력합니다.

!!! note "Note"

    워크플로에서 Docker 컨테이너 액션, 작업 컨테이너 또는 서비스 컨테이너를 사용하는 경우 다음과 같이 Linux 러너를 사용해야 합니다.

    - GitHub 호스팅 러너를 사용하는 경우 Ubuntu 러너를 사용해야 합니다.
    - 자체 호스팅 러너를 사용하는 경우 Linux 머신을 러너로 사용해야 하며 Docker가 설치되어 있어야 합니다.

## 사전 요구 사항

서비스 컨테이너가 GitHub Actions에서 작동하는 방식과 작업을 러너에서 직접 실행하는 경우와 컨테이너에서 실행하는 경우의 네트워킹 차이를 잘 알고 있어야 합니다. 자세한 내용은 [Docker 서비스 컨테이너와 통신하기](use-docker-service-containers.md)를 참고하세요.

YAML, GitHub Actions 구문, PostgreSQL을 기본적으로 이해하고 있으면 도움이 될 수도 있습니다. 자세한 내용은 다음을 참고하세요.

- [워크플로 작성하기](../../how-tos/write-workflows/index.md)
- PostgreSQL 문서의 [PostgreSQL tutorial](https://www.postgresqltutorial.com/)

## 컨테이너에서 작업 실행하기

작업이 컨테이너에서 실행되도록 구성하면 작업과 서비스 컨테이너 간의 네트워킹 구성이 간소화됩니다. 같은 사용자 정의 브리지 네트워크에 있는 Docker 컨테이너는 서로에게 모든 포트를 노출하므로 서비스 컨테이너 포트를 Docker 호스트에 매핑할 필요가 없습니다. 워크플로에서 구성한 레이블을 사용해 작업 컨테이너에서 서비스 컨테이너에 접근할 수 있습니다.

이 워크플로 파일을 리포지토리의 `.github/workflows` 디렉터리에 복사하고 필요에 따라 수정할 수 있습니다.

```yaml
name: PostgreSQL service example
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
      postgres:
        # Docker Hub image
        image: postgres
        # Provide the password for postgres
        env:
          POSTGRES_PASSWORD: postgres
        # Set health checks to wait until postgres has started
        options: >-
          --health-cmd pg_isready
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

      - name: Connect to PostgreSQL
        # Runs a script that creates a PostgreSQL table, populates
        # the table with data, and then retrieves the data.
        run: node client.js
        # Environment variables used by the `client.js` script to create a new PostgreSQL table.
        env:
          # The hostname used to communicate with the PostgreSQL service container
          POSTGRES_HOST: postgres
          # The default PostgreSQL port
          POSTGRES_PORT: 5432
```

### 컨테이너의 작업에 대한 러너 작업 구성하기

이 워크플로는 `node:20-bookworm-slim` 컨테이너에서 실행되는 작업을 구성하고 `ubuntu-latest` GitHub 호스팅 러너를 컨테이너의 Docker 호스트로 사용합니다. `node:20-bookworm-slim` 컨테이너에 대한 자세한 내용은 Docker Hub의 [node 이미지](https://hub.docker.com/_/node)를 참고하세요.

이 워크플로는 `postgres` 레이블이 있는 서비스 컨테이너를 구성합니다. 모든 서비스는 컨테이너에서 실행되어야 하므로 각 서비스에는 컨테이너 `image`를 지정해야 합니다. 이 예에서는 `postgres` 컨테이너 이미지를 사용하고, 기본 PostgreSQL 비밀번호를 제공하며, 서비스가 실행 중인지 확인하기 위한 상태 확인 옵션을 포함합니다. 자세한 내용은 Docker Hub의 [postgres 이미지](https://hub.docker.com/_/postgres)를 참고하세요.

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
      postgres:
        # Docker Hub image
        image: postgres
        # Provide the password for postgres
        env:
          POSTGRES_PASSWORD: postgres
        # Set health checks to wait until postgres has started
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
```

### 컨테이너의 작업에 대한 단계 구성하기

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

  - name: Connect to PostgreSQL
    # Runs a script that creates a PostgreSQL table, populates
    # the table with data, and then retrieves the data.
    run: node client.js
    # Environment variable used by the `client.js` script to create
    # a new PostgreSQL client.
    env:
      # The hostname used to communicate with the PostgreSQL service container
      POSTGRES_HOST: postgres
      # The default PostgreSQL port
      POSTGRES_PORT: 5432
```

*client.js* 스크립트는 `POSTGRES_HOST`와 `POSTGRES_PORT` 환경 변수를 찾아 클라이언트를 만듭니다. 워크플로는 "Connect to PostgreSQL" 단계의 일부로 이 두 환경 변수를 설정해 *client.js* 스크립트에서 사용할 수 있게 합니다. 스크립트에 대한 자세한 내용은 [PostgreSQL 서비스 컨테이너 테스트하기](#testing-the-postgresql-service-container)를 참고하세요.

PostgreSQL 서비스의 호스트 이름은 워크플로에서 구성한 레이블이며, 이 경우 `postgres`입니다. 같은 사용자 정의 브리지 네트워크에 있는 Docker 컨테이너는 기본적으로 모든 포트를 열기 때문에 기본 PostgreSQL 포트 5432에서 서비스 컨테이너에 접근할 수 있습니다.

## 러너 머신에서 직접 작업 실행하기

러너 머신에서 직접 작업을 실행하는 경우 서비스 컨테이너의 포트를 Docker 호스트의 포트에 매핑해야 합니다. `localhost`와 Docker 호스트 포트 번호를 사용해 Docker 호스트에서 서비스 컨테이너에 접근할 수 있습니다.

이 워크플로 파일을 리포지토리의 `.github/workflows` 디렉터리에 복사하고 필요에 따라 수정할 수 있습니다.

```yaml
name: PostgreSQL Service Example
on: push

jobs:
  # Label of the runner job
  runner-job:
    # You must use a Linux environment when using service containers or container jobs
    runs-on: ubuntu-latest

    # Service containers to run with `runner-job`
    services:
      # Label used to access the service container
      postgres:
        # Docker Hub image
        image: postgres
        # Provide the password for postgres
        env:
          POSTGRES_PASSWORD: postgres
        # Set health checks to wait until postgres has started
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          # Maps tcp port 5432 on service container to the host
          - 5432:5432

    steps:
      # Downloads a copy of the code in your repository before running CI tests
      - name: Check out repository code
        uses: actions/checkout@v6

      # Performs a clean installation of all dependencies in the `package.json` file
      # For more information, see https://docs.npmjs.com/cli/ci.html
      - name: Install dependencies
        run: npm ci

      - name: Connect to PostgreSQL
        # Runs a script that creates a PostgreSQL table, populates
        # the table with data, and then retrieves the data
        run: node client.js
        # Environment variables used by the `client.js` script to create
        # a new PostgreSQL table.
        env:
          # The hostname used to communicate with the PostgreSQL service container
          POSTGRES_HOST: localhost
          # The default PostgreSQL port
          POSTGRES_PORT: 5432
```

### 러너 머신에서 직접 실행되는 작업에 대한 러너 작업 구성하기

이 예에서는 `ubuntu-latest` GitHub 호스팅 러너를 Docker 호스트로 사용합니다.

이 워크플로는 `postgres` 레이블이 있는 서비스 컨테이너를 구성합니다. 모든 서비스는 컨테이너에서 실행되어야 하므로 각 서비스에는 컨테이너 `image`를 지정해야 합니다. 이 예에서는 `postgres` 컨테이너 이미지를 사용하고, 기본 PostgreSQL 비밀번호를 제공하며, 서비스가 실행 중인지 확인하기 위한 상태 확인 옵션을 포함합니다. 자세한 내용은 Docker Hub의 [postgres 이미지](https://hub.docker.com/_/postgres)를 참고하세요.

이 워크플로는 PostgreSQL 서비스 컨테이너의 포트 5432를 Docker 호스트에 매핑합니다. `ports` 키워드에 대한 자세한 내용은 [Docker 서비스 컨테이너와 통신하기](use-docker-service-containers.md#mapping-docker-host-and-service-container-ports)를 참고하세요.

```yaml
jobs:
  # Label of the runner job
  runner-job:
    # You must use a Linux environment when using service containers or container jobs
    runs-on: ubuntu-latest

    # Service containers to run with `runner-job`
    services:
      # Label used to access the service container
      postgres:
        # Docker Hub image
        image: postgres
        # Provide the password for postgres
        env:
          POSTGRES_PASSWORD: postgres
        # Set health checks to wait until postgres has started
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          # Maps tcp port 5432 on service container to the host
          - 5432:5432
```

### 러너 머신에서 직접 실행되는 작업에 대한 단계 구성하기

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

  - name: Connect to PostgreSQL
    # Runs a script that creates a PostgreSQL table, populates
    # the table with data, and then retrieves the data
    run: node client.js
    # Environment variables used by the `client.js` script to create
    # a new PostgreSQL table.
    env:
      # The hostname used to communicate with the PostgreSQL service container
      POSTGRES_HOST: localhost
      # The default PostgreSQL port
      POSTGRES_PORT: 5432
```

*client.js* 스크립트는 `POSTGRES_HOST`와 `POSTGRES_PORT` 환경 변수를 찾아 클라이언트를 만듭니다. 워크플로는 "Connect to PostgreSQL" 단계의 일부로 이 두 환경 변수를 설정해 *client.js* 스크립트에서 사용할 수 있게 합니다. 스크립트에 대한 자세한 내용은 [PostgreSQL 서비스 컨테이너 테스트하기](#testing-the-postgresql-service-container)를 참고하세요.

호스트 이름은 `localhost` 또는 `127.0.0.1`입니다.

## PostgreSQL 서비스 컨테이너 테스트하기

PostgreSQL 서비스에 연결하고 자리 표시자 데이터가 포함된 새 테이블을 추가하는 다음 스크립트를 사용해 워크플로를 테스트할 수 있습니다. 그런 다음 스크립트는 PostgreSQL 테이블에 저장된 값을 터미널에 출력합니다. 원하는 언어를 스크립트에 사용할 수 있지만 이 예에서는 Node.js와 `pg` npm 모듈을 사용합니다. 자세한 내용은 [npm pg 모듈](https://www.npmjs.com/package/pg)을 참고하세요.

*client.js*를 수정해 워크플로에 필요한 모든 PostgreSQL 작업을 포함할 수 있습니다. 이 예에서 스크립트는 PostgreSQL 서비스에 연결하고, `postgres` 데이터베이스에 테이블을 추가하고, 자리 표시자 데이터를 삽입한 다음 데이터를 검색합니다.

다음 코드로 *client.js*라는 새 파일을 리포지토리에 추가하세요.

```javascript
const { Client } = require('pg');

const pgclient = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: 'postgres',
    password: 'postgres',
    database: 'postgres'
});

pgclient.connect();

const table = 'CREATE TABLE student(id SERIAL PRIMARY KEY, firstName VARCHAR(40) NOT NULL, lastName VARCHAR(40) NOT NULL, age INT, address VARCHAR(80), email VARCHAR(40))'
const text = 'INSERT INTO student(firstname, lastname, age, address, email) VALUES($1, $2, $3, $4, $5) RETURNING *'
const values = ['Mona the', 'Octocat', 9, '88 Colin P Kelly Jr St, San Francisco, CA 94107, United States', 'octocat@github.com']

pgclient.query(table, (err, res) => {
    if (err) throw err
});

pgclient.query(text, values, (err, res) => {
    if (err) throw err
});

pgclient.query('SELECT * FROM student', (err, res) => {
    if (err) throw err
    console.log(err, res.rows) // Print the data in student table
    pgclient.end()
});
```

이 스크립트는 PostgreSQL 서비스에 대한 새 연결을 만들고 `POSTGRES_HOST`와 `POSTGRES_PORT` 환경 변수를 사용해 PostgreSQL 서비스 IP 주소와 포트를 지정합니다. `host`와 `port`가 정의되지 않은 경우 기본 호스트는 `localhost`이고 기본 포트는 5432입니다.

이 스크립트는 테이블을 만들고 자리 표시자 데이터로 채웁니다. `postgres` 데이터베이스에 데이터가 포함되어 있는지 테스트하기 위해 스크립트는 테이블의 내용을 콘솔 로그에 출력합니다.

이 워크플로를 실행하면 "Connect to PostgreSQL" 단계에서 PostgreSQL 테이블을 성공적으로 만들고 데이터를 추가했음을 확인하는 다음 출력을 볼 수 있습니다.

```text
null [ { id: 1,
    firstname: 'Mona the',
    lastname: 'Octocat',
    age: 9,
    address:
     '88 Colin P Kelly Jr St, San Francisco, CA 94107, United States',
    email: 'octocat@github.com' } ]
```
