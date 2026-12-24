<!-- 원문: https://docs.github.com/en/actions/tutorials/use-containerized-services/use-docker-service-containers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Docker 서비스 컨테이너와 통신하기

Docker 서비스 컨테이너를 사용해 데이터베이스, 웹 서비스, 메모리 캐시 및 기타 도구를 워크플로에 연결하는 방법을 알아보세요.

## Docker 서비스 컨테이너와 통신하기

서비스 컨테이너는 워크플로에서 애플리케이션을 테스트하거나 운영하는 데 필요할 수 있는 서비스를 간단하고 이식 가능한 방식으로 호스팅할 수 있게 해 주는 Docker 컨테이너입니다. 예를 들어 워크플로에서 데이터베이스와 메모리 캐시에 접근해야 하는 통합 테스트를 실행해야 할 수 있습니다.

워크플로의 각 작업에 대해 서비스 컨테이너를 구성할 수 있습니다. GitHub는 워크플로에 구성된 각 서비스에 대해 새 Docker 컨테이너를 만들고, 작업이 완료되면 서비스 컨테이너를 삭제합니다. 작업의 단계는 같은 작업에 속한 모든 서비스 컨테이너와 통신할 수 있습니다. 하지만 복합 액션 내에서는 서비스 컨테이너를 만들고 사용할 수 없습니다.

!!! note "Note"

    워크플로에서 Docker 컨테이너 액션, 작업 컨테이너 또는 서비스 컨테이너를 사용하는 경우 다음과 같이 Linux 러너를 사용해야 합니다.

    - GitHub 호스팅 러너를 사용하는 경우 Ubuntu 러너를 사용해야 합니다.
    - 자체 호스팅 러너를 사용하는 경우 Linux 머신을 러너로 사용해야 하며 Docker가 설치되어 있어야 합니다.

워크플로의 작업이 러너 머신에서 직접 실행되거나 Docker 컨테이너에서 실행되도록 구성할 수 있습니다. 작업과 서비스 컨테이너 간의 통신은 작업이 러너 머신에서 직접 실행되는지 컨테이너에서 실행되는지에 따라 다릅니다.

### 컨테이너에서 작업 실행하기

컨테이너에서 작업을 실행하면 GitHub는 Docker의 사용자 정의 브리지 네트워크를 사용해 서비스 컨테이너를 작업에 연결합니다. 자세한 내용은 Docker 문서의 [Bridge network driver](https://docs.docker.com/engine/network/drivers/bridge/)를 참고하세요.

작업과 서비스를 컨테이너에서 실행하면 네트워크 접근이 간소화됩니다. 워크플로에서 구성한 레이블을 사용해 서비스 컨테이너에 접근할 수 있습니다. 서비스 컨테이너의 호스트 이름은 자동으로 레이블 이름에 매핑됩니다. 예를 들어 `redis` 레이블로 서비스 컨테이너를 만들면 서비스 컨테이너의 호스트 이름은 `redis`입니다.

서비스 컨테이너에 대해 포트를 구성할 필요는 없습니다. 기본적으로 같은 Docker 네트워크에 속한 모든 컨테이너는 서로에게 모든 포트를 노출하며, Docker 네트워크 외부에는 포트가 노출되지 않습니다.

### 러너 머신에서 작업 실행하기

러너 머신에서 직접 작업을 실행할 때는 `localhost:<port>` 또는 `127.0.0.1:<port>`를 사용해 서비스 컨테이너에 접근할 수 있습니다. GitHub는 서비스 컨테이너에서 Docker 호스트로 통신할 수 있도록 컨테이너 네트워크를 구성합니다.

작업이 러너 머신에서 직접 실행되는 경우 Docker 컨테이너에서 실행되는 서비스는 기본적으로 러너의 작업에 포트를 노출하지 않습니다. 서비스 컨테이너의 포트를 Docker 호스트에 매핑해야 합니다. 자세한 내용은 [Docker 서비스 컨테이너와 통신하기](#mapping-docker-host-and-service-container-ports)를 참고하세요.

## 서비스 컨테이너 만들기

`services` 키워드를 사용해 워크플로의 작업에 속하는 서비스 컨테이너를 만들 수 있습니다. 자세한 내용은 [`jobs.<job_id>.services`](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idservices)를 참고하세요.

이 예는 `container-job`이라는 작업에 `redis`라는 서비스를 만듭니다. 이 예의 Docker 호스트는 `node:16-bullseye` 컨테이너입니다.

```yaml
name: Redis container example
on: push

jobs:
  # Label of the container job
  container-job:
    # Containers must run in Linux based operating systems
    runs-on: ubuntu-latest
    # Docker Hub image that `container-job` executes in
    container: node:16-bullseye

    # Service containers to run with `container-job`
    services:
      # Label used to access the service container
      redis:
        # Docker Hub image
        image: redis
```

## Docker 호스트와 서비스 컨테이너 포트 매핑하기

작업이 Docker 컨테이너에서 실행되는 경우 호스트나 서비스 컨테이너의 포트를 매핑할 필요가 없습니다. 작업이 러너 머신에서 직접 실행되는 경우 필요한 서비스 컨테이너 포트를 호스트 러너 머신의 포트에 매핑해야 합니다.

`ports` 키워드를 사용해 서비스 컨테이너 포트를 Docker 호스트에 매핑할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.services`](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idservices)를 참고하세요.

| `ports` 값 |	설명 |
|------------------|--------------|
| `8080:80` |	컨테이너의 TCP 포트 80을 Docker 호스트의 포트 8080에 매핑합니다. |
| `8080:80/udp` |	컨테이너의 UDP 포트 80을 Docker 호스트의 포트 8080에 매핑합니다. |
| `8080/udp`	| Docker 호스트에서 임의로 선택된 포트를 컨테이너의 UDP 포트 8080에 매핑합니다. |

`ports` 키워드를 사용해 포트를 매핑하면 GitHub는 `--publish` 명령을 사용해 컨테이너의 포트를 Docker 호스트에 게시합니다. 자세한 내용은 Docker 문서의 [Docker container networking](https://docs.docker.com/config/containers/container-networking/)을 참고하세요.

컨테이너 포트를 지정하고 Docker 호스트 포트를 지정하지 않으면 컨테이너 포트가 사용 가능한 포트에 임의로 할당됩니다. GitHub는 서비스 컨테이너 컨텍스트에 할당된 컨테이너 포트를 설정합니다. 예를 들어 `redis` 서비스 컨테이너의 경우 Docker 호스트 포트 5432를 구성했다면 `job.services.redis.ports[5432]` 컨텍스트를 사용해 해당 컨테이너 포트에 접근할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md#job-context)를 참고하세요.

### Redis 포트를 매핑하는 예

이 예는 서비스 컨테이너 `redis` 포트 6379를 Docker 호스트 포트 6379에 매핑합니다.

```yaml
name: Redis Service Example
on: push

jobs:
  # Label of the container job
  runner-job:
    # You must use a Linux environment when using service containers or container jobs
    runs-on: ubuntu-latest

    # Service containers to run with `runner-job`
    services:
      # Label used to access the service container
      redis:
        # Docker Hub image
        image: redis
        #
        ports:
          # Opens tcp port 6379 on the host and service container
          - 6379:6379
```

## 이미지 레지스트리에 인증하기

이미지 레지스트리에 인증해야 하는 경우 서비스 컨테이너에 대한 자격 증명을 지정할 수 있습니다. 이를 통해 비공개 레지스트리의 이미지를 사용하거나 [DockerHub 속도 제한을 늘릴](https://www.docker.com/increase-rate-limits/) 수 있습니다.

다음은 Docker Hub와 GitHub Container registry에 인증하는 예입니다.

```yaml
jobs:
  build:
    services:
      redis:
        # Docker Hub image
        image: redis
        ports:
          - 6379:6379
        credentials:
          username: ${{ secrets.dockerhub_username }}
          password: ${{ secrets.dockerhub_password }}
      db:
        # Private registry image
        image: ghcr.io/octocat/testdb:latest
        credentials:
          username: ${{ github.repository_owner }}
          password: ${{ secrets.ghcr_password }}
```

## 서비스 컨테이너의 진입점과 명령 사용자 지정하기

기본적으로 서비스 컨테이너는 Docker 이미지에 정의된 진입점과 명령으로 실행됩니다. `entrypoint`와 `command` 키를 사용해 이를 재정의할 수 있습니다. 이는 사용자 지정 래퍼 이미지를 빌드하지 않고 서비스(예: 데이터베이스)에 플래그를 전달하거나 이미지 진입점을 완전히 교체해야 하는 경우에 유용합니다.

`command` 키는 이미지의 기본 명령(`CMD`)을 재정의합니다. 대부분의 시나리오에서는 `command`만 필요합니다. 이미지에 이미 올바른 진입점이 있으므로 플래그만 전달하면 됩니다.

```yaml
services:
  mysql:
    image: mysql:8
    command: --sql_mode=STRICT_TRANS_TABLES --max_allowed_packet=512M
    env:
      MYSQL_ROOT_PASSWORD: test
    ports:
      - 3306:3306
```

`entrypoint` 키는 이미지의 `ENTRYPOINT`를 재정의합니다. 이를 `command`와 결합해 사용자 지정 진입점에 인수를 전달할 수 있습니다.

```yaml
services:
  etcd:
    image: quay.io/coreos/etcd:v3.5.17
    entrypoint: etcd
    command: >-
      --listen-client-urls http://0.0.0.0:2379
      --advertise-client-urls http://0.0.0.0:2379
    ports:
      - 2379:2379
```

이름과 동작은 Docker Compose와 일치합니다. 자세한 내용은 [`jobs.<job_id>.services.<service_id>.command`](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idservicesservice_idcommand)와 [`jobs.<job_id>.services.<service_id>.entrypoint`](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idservicesservice_identrypoint)를 참고하세요.

## 더 읽을거리

- [Redis 서비스 컨테이너 만들기](create-redis-service-containers.md)
- [PostgreSQL 서비스 컨테이너 만들기](create-postgresql-service-containers.md)
