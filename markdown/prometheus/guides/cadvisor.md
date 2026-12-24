<!-- 원문: https://prometheus.io/docs/guides/cadvisor/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# cAdvisor를 사용한 Docker 컨테이너 메트릭 모니터링

[cAdvisor](https://github.com/google/cadvisor)(**c**ontainer **Advisor**의 줄임말)는 실행 중인 컨테이너의 리소스 사용량과 성능 데이터를 분석하고 노출합니다. cAdvisor는 별도 설정 없이 Prometheus 메트릭을 노출합니다. 이 가이드에서는 다음을 수행합니다.

* Prometheus, cAdvisor, [Redis](https://redis.io/) 서버를 각각 실행하는 컨테이너가 포함된 로컬 다중 컨테이너 [Docker Compose](https://docs.docker.com/compose/) 설치 만들기
* Redis 컨테이너가 생성하고 cAdvisor가 수집하며 Prometheus가 스크레이프하는 몇 가지 컨테이너 메트릭 살펴보기

## Prometheus 설정

먼저 cAdvisor에서 메트릭을 스크레이프하도록 [Prometheus를 설정](../prometheus/configuration/configuration.md)해야 합니다. `prometheus.yml` 파일을 만들고 다음 설정으로 채웁니다.

```yaml
scrape_configs:
- job_name: cadvisor
  scrape_interval: 5s
  static_configs:
  - targets:
    - cadvisor:8080
```

## Docker Compose 설정

이제 설치에 포함되는 컨테이너와 각 컨테이너가 노출하는 포트, 사용하는 볼륨 등을 지정하는 Docker Compose [설정](https://docs.docker.com/compose/compose-file/)을 만들어야 합니다.

[`prometheus.yml`](#prometheus-configuration) 파일을 만든 폴더에 `docker-compose.yml` 파일을 만들고 다음 Docker Compose 설정으로 채웁니다.

### 바인드 마운트 사용

```yaml
version: '3.2'
services:
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
    - 9090:9090
    command:
    - --config.file=/etc/prometheus/prometheus.yml
    volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    depends_on:
    - cadvisor
  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    container_name: cadvisor
    ports:
    - 8080:8080
    volumes:
    - /:/rootfs:ro
    - /var/run:/var/run:rw
    - /sys:/sys:ro
    - /var/lib/docker/:/var/lib/docker:ro
    depends_on:
    - redis
  redis:
    image: redis:latest
    container_name: redis
    ports:
    - 6379:6379
```

이 설정은 각각 [Docker](https://docker.com) 컨테이너에 해당하는 세 개의 서비스를 실행하도록 Docker Compose에 지시합니다.

1. `prometheus` 서비스는 로컬 `prometheus.yml` 설정 파일을 사용합니다(`volumes` 매개변수로 컨테이너에 가져옴).
1. `cadvisor` 서비스는 포트 8080(cAdvisor 메트릭의 기본 포트)을 노출하고 다양한 로컬 볼륨(`/`, `/var/run` 등)에 의존합니다.
1. `redis` 서비스는 표준 Redis 서버입니다. cAdvisor는 추가 설정 없이 이 컨테이너에서 자동으로 컨테이너 메트릭을 수집합니다.

설치를 실행하려면 다음과 같이 합니다.

```bash
docker-compose up
```

Docker Compose가 세 컨테이너를 모두 성공적으로 시작하면 다음과 같은 출력이 표시됩니다.

```
prometheus  | level=info ts=2018-07-12T22:02:40.5195272Z caller=main.go:500 msg="Server is ready to receive web requests."
```

[`ps`](https://docs.docker.com/compose/reference/ps/) 명령으로 세 컨테이너가 모두 실행 중인지 확인할 수 있습니다.

```bash
docker-compose ps
```

출력은 다음과 비슷합니다.

```
   Name                 Command               State           Ports
----------------------------------------------------------------------------
cadvisor     /usr/bin/cadvisor -logtostderr   Up      8080/tcp
prometheus   /bin/prometheus --config.f ...   Up      0.0.0.0:9090->9090/tcp
redis        docker-entrypoint.sh redis ...   Up      0.0.0.0:6379->6379/tcp
```
### 대안: 인라인 Docker 설정 사용(원격 배포)

원격 Docker 호스트를 관리하고 있고 모든 설정을 docker-compose.yml 파일 안에 유지하고 싶다면(호스트에서 별도의 설정 파일을 관리할 필요를 없앰) Docker의 configs 기능을 사용할 수 있습니다.

```yaml
version: '3.8'

configs:
  prometheus_config:
    content: |
      scrape_configs:
        - job_name: 'cadvisor'
          scrape_interval: 5s
          static_configs:
            - targets: ['cadvisor:8080']

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - 9090:9090
    command:
      - --config.file=/etc/prometheus/prometheus.yml
    configs:
      - source: prometheus_config
        target: /etc/prometheus/prometheus.yml
        uid: "65534"    # Required: numeric UID for 'nobody' user
        gid: "65534"    # Required: numeric GID for 'nobody' group
        mode: 0400      # Required: read-only permissions
    depends_on:
      - cadvisor

  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    container_name: cadvisor
    ports:
      - 8080:8080
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:rw
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    depends_on:
      - redis

  redis:
    image: redis:latest
    container_name: redis
    ports:
      - 6379:6379
```

#### 중요 참고 사항

⚠️ **필수 필드**: Docker `configs`를 사용할 때는 `uid`, `gid`, `mode`를 **반드시** 숫자 값으로 명시적으로 지정해야 합니다.

- `uid: "65534"` - 숫자 사용자 ID(65534 = Prometheus 이미지의 `nobody` 사용자)
- `gid: "65534"` - 숫자 그룹 ID(65534 = `nobody` 그룹)
- `mode: 0400` - 파일 권한(소유자에게 읽기 전용)

이 필드를 생략하거나 `"nobody"` 같은 문자열 값을 사용하면 다음 오류가 발생합니다.

```
strconv.Atoi: parsing "nobody": invalid syntax
```

## cAdvisor 웹 UI 살펴보기

`http://localhost:8080`에서 cAdvisor [웹 UI](https://github.com/google/cadvisor/blob/master/docs/web.md)에 접근할 수 있습니다. 설치에 포함된 특정 Docker 컨테이너의 통계와 그래프는 `http://localhost:8080/docker/<container>`에서 살펴볼 수 있습니다. 예를 들어 Redis 컨테이너의 메트릭은 `http://localhost:8080/docker/redis`에서, Prometheus는 `http://localhost:8080/docker/prometheus`에서 접근할 수 있습니다.

## 표현식 브라우저에서 메트릭 살펴보기

cAdvisor의 웹 UI는 cAdvisor가 모니터링하는 것들을 살펴보는 데 유용한 인터페이스이지만, 컨테이너 *메트릭*을 살펴보는 인터페이스는 제공하지 않습니다. 이를 위해서는 `http://localhost:9090/graph`에서 사용할 수 있는 Prometheus [표현식 브라우저](../visualization/browser.md)가 필요합니다. 다음과 같은 표현식 입력란에 Prometheus 표현식을 입력할 수 있습니다.

![Prometheus 표현식 입력란](../../../prometheus/img/prometheus-expression-bar.png.webp)

컨테이너의 시작 시간(초)을 기록하는 `container_start_time_seconds` 메트릭부터 살펴보겠습니다. `name="<container_name>"` 표현식을 사용해 이름으로 특정 컨테이너를 선택할 수 있습니다. 컨테이너 이름은 Docker Compose 설정의 `container_name` 매개변수에 해당합니다. 예를 들어 [`container_start_time_seconds{name="redis"}`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=container_start_time_seconds%7Bname%3D%22redis%22%7D&g0.tab=1) 표현식은 `redis` 컨테이너의 시작 시간을 보여 줍니다.

!!! note

    Prometheus에 노출되는, cAdvisor가 수집한 컨테이너 메트릭의 전체 목록은 [cAdvisor 문서](https://github.com/google/cadvisor/blob/master/docs/storage/prometheus.md)에서 볼 수 있습니다.

## 다른 표현식

아래 표는 다른 예제 표현식을 나열합니다.

표현식 | 설명 | 대상
:----------|:------------|:---
[`rate(container_cpu_usage_seconds_total{name="redis"}[1m])`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=rate(container_cpu_usage_seconds_total%7Bname%3D%22redis%22%7D%5B1m%5D)&g0.tab=1) | 최근 1분 동안 [cgroup](https://en.wikipedia.org/wiki/Cgroups)의 CPU 사용량 | `redis` 컨테이너
[`container_memory_usage_bytes{name="redis"}`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=container_memory_usage_bytes%7Bname%3D%22redis%22%7D&g0.tab=1) | cgroup의 총 메모리 사용량(바이트) | `redis` 컨테이너
[`rate(container_network_transmit_bytes_total[1m])`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=rate(container_network_transmit_bytes_total%5B1m%5D)&g0.tab=1) | 최근 1분 동안 컨테이너가 네트워크로 전송한 초당 바이트 수 | 모든 컨테이너
[`rate(container_network_receive_bytes_total[1m])`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=rate(container_network_receive_bytes_total%5B1m%5D)&g0.tab=1) | 최근 1분 동안 컨테이너가 네트워크로 수신한 초당 바이트 수 | 모든 컨테이너

## 요약

이 가이드에서는 Docker Compose를 사용해 단일 설치에서 별도의 컨테이너 세 개를 실행했습니다. Prometheus 컨테이너가 cAdvisor 컨테이너에서 메트릭을 스크레이프했고, cAdvisor 컨테이너는 다시 Redis 컨테이너가 생성한 메트릭을 수집했습니다. 그런 다음 Prometheus 표현식 브라우저를 사용해 몇 가지 cAdvisor 컨테이너 메트릭을 살펴보았습니다.
