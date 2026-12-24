<!-- 원문: https://prometheus.io/docs/guides/dockerswarm/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Swarm

Prometheus는 v2.20.0부터 [Docker Swarm][swarm] 클러스터에서 타깃을 발견할 수 있습니다. 이 가이드는 그 서비스 디스커버리 메커니즘을 사용하는 방법을 보여 줍니다.

## Docker Swarm 서비스 디스커버리 아키텍처

[Docker Swarm 서비스 디스커버리][swarmsd]에는 노드, 서비스, 태스크라는 3가지 역할이 있습니다.

첫 번째 역할인 **노드**는 Swarm에 속한 호스트를 나타냅니다. Swarm 호스트에서 실행되는 Docker 데몬이나 Node Exporter를 자동으로 모니터링하는 데 사용할 수 있습니다.

두 번째 역할인 **태스크**는 Swarm에 배포된 개별 컨테이너를 나타냅니다. 각 태스크는 연결된 서비스의 레이블을 받습니다. 하나의 서비스는 하나 이상의 태스크로 뒷받침될 수 있습니다.

세 번째 역할인 **서비스**는 Swarm에 배포된 서비스를 발견합니다. 서비스가 노출하는 포트를 발견합니다. 보통은 이 역할 대신 태스크 역할을 사용하게 됩니다.

Prometheus는 포트를 노출하는 태스크와 서비스만 발견합니다.

!!! note

    이 글의 나머지 부분에서는 Swarm이 실행 중이라고 가정합니다.

## Prometheus 설정하기

이 가이드를 위해서는 [Prometheus를 설정][setup]해야 합니다. Prometheus가 Docker Swarm 관리자 노드에서 실행되며 `/var/run/docker.sock`의 Docker 소켓에 접근할 수 있다고 가정합니다.

## Docker 데몬 모니터링

서비스 디스커버리 자체를 살펴보겠습니다.

Docker 자체는 데몬으로서 Prometheus 서버가 수집할 수 있는 [메트릭][dockermetrics]을 노출합니다.

`/etc/docker/daemon.json`을 편집하고 다음 프로퍼티를 설정하여 활성화할 수 있습니다.

```json
{
  "metrics-addr" : "0.0.0.0:9323",
  "experimental" : true
}
```

`0.0.0.0` 대신 Docker Swarm 노드의 IP를 설정할 수 있습니다.

새 설정을 적용하려면 데몬을 재시작해야 합니다.

이에 대한 더 많은 정보는 [Docker 문서][dockermetrics]에 있습니다.

그런 다음 다음 `prometheus.yml` 파일을 제공하여 Prometheus가 Docker 데몬을 스크레이프하도록 설정할 수 있습니다.

```yaml
scrape_configs:
  # Make Prometheus scrape itself for metrics.
  - job_name: 'prometheus'
    static_configs:
    - targets: ['localhost:9090']

  # Create a job for Docker daemons.
  - job_name: 'docker'
    dockerswarm_sd_configs:
      - host: unix:///var/run/docker.sock
        role: nodes
    relabel_configs:
      # Fetch metrics on port 9323.
      - source_labels: [__meta_dockerswarm_node_address]
        target_label: __address__
        replacement: $1:9323
      # Set hostname as instance label
      - source_labels: [__meta_dockerswarm_node_hostname]
        target_label: instance
```

노드 역할에는 `dockerswarm_sd_configs`의 `port` 매개변수를 사용할 수도 있습니다. 그러나 `relabel_configs`를 사용하면 Prometheus가 동일한 Docker Swarm 설정 전체에서 같은 API 호출을 재사용할 수 있으므로 이 방법을 권장합니다.

## 컨테이너 모니터링

이제 Swarm에 서비스를 배포해 보겠습니다. 컨테이너 리소스 메트릭을 노출하는 [cadvisor][cad]를 배포합니다.

```shell
docker service create --name cadvisor -l prometheus-job=cadvisor \
    --mode=global --publish target=8080,mode=host \
    --mount type=bind,src=/var/run/docker.sock,dst=/var/run/docker.sock,ro \
    --mount type=bind,src=/,dst=/rootfs,ro \
    --mount type=bind,src=/var/run,dst=/var/run \
    --mount type=bind,src=/sys,dst=/sys,ro \
    --mount type=bind,src=/var/lib/docker,dst=/var/lib/docker,ro \
    google/cadvisor -docker_only
```

다음은 이를 모니터링하기 위한 최소한의 `prometheus.yml` 파일입니다.

```yaml
scrape_configs:
  # Make Prometheus scrape itself for metrics.
  - job_name: 'prometheus'
    static_configs:
    - targets: ['localhost:9090']

  # Create a job for Docker Swarm containers.
  - job_name: 'dockerswarm'
    dockerswarm_sd_configs:
      - host: unix:///var/run/docker.sock
        role: tasks
    relabel_configs:
      # Only keep containers that should be running.
      - source_labels: [__meta_dockerswarm_task_desired_state]
        regex: running
        action: keep
      # Only keep containers that have a `prometheus-job` label.
      - source_labels: [__meta_dockerswarm_service_label_prometheus_job]
        regex: .+
        action: keep
      # Use the prometheus-job Swarm label as Prometheus job label.
      - source_labels: [__meta_dockerswarm_service_label_prometheus_job]
        target_label: job
```

[레이블 재지정 설정][rela]의 각 부분을 분석해 보겠습니다.

```yaml
- source_labels: [__meta_dockerswarm_task_desired_state]
  regex: running
  action: keep
```

Docker Swarm은 API를 통해 원하는 [태스크의 상태][state]를 노출합니다. 이 예제에서는 실행 중이어야 하는 타깃만 **유지(keep)** 합니다. 이렇게 하면 종료되어야 하는 태스크를 모니터링하는 것을 막을 수 있습니다.

```yaml
- source_labels: [__meta_dockerswarm_service_label_prometheus_job]
  regex: .+
  action: keep
```

cadvisor를 배포할 때 `prometheus-job=cadvisor` 레이블을 추가했습니다. Prometheus가 태스크 레이블을 가져오므로, `prometheus-job` 레이블이 있는 타깃**만** 유지하도록 지시할 수 있습니다.

```yaml
- source_labels: [__meta_dockerswarm_service_label_prometheus_job]
  target_label: job
```

마지막 부분은 태스크의 `prometheus-job` 레이블을 가져와 타깃 레이블로 바꾸며, 스크레이프 설정에서 온 기본 `dockerswarm` job 레이블을 덮어씁니다.

## 발견된 레이블

[Prometheus 문서][swarmsd]에 전체 레이블 목록이 있지만, 유용할 수 있는 다른 레이블 재지정 설정은 다음과 같습니다.

### 특정 네트워크를 통해서만 메트릭 스크레이프하기

```yaml
- source_labels: [__meta_dockerswarm_network_name]
  regex: ingress
  action: keep
```

### 전역 태스크만 스크레이프하기

전역 태스크는 모든 데몬에서 실행됩니다.

```yaml
- source_labels: [__meta_dockerswarm_service_mode]
  regex: global
  action: keep
- source_labels: [__meta_dockerswarm_task_port_publish_mode]
  regex: host
  action: keep
```

### 타깃에 docker_node 레이블 추가하기

```yaml
- source_labels: [__meta_dockerswarm_node_hostname]
  target_label: docker_node
```

## Docker Swarm에 연결하기

위의 `dockerswarm_sd_configs` 항목에는 host 필드가 있습니다.

```yaml
host: unix:///var/run/docker.sock
```

이는 Docker 소켓을 사용합니다. Unix 소켓보다 HTTP와 HTTPS를 선호한다면, Prometheus는 이를 사용해 Swarm에 연결하는 [추가 설정 옵션][swarmsd]을 제공합니다.

## 결론

어떤 타깃을 어떻게 모니터링할지 더 잘 결정하기 위해 활용할 수 있는 디스커버리 레이블이 많이 있으며, 태스크에는 25개가 넘는 레이블이 있습니다. 발견된 모든 레이블을 보려면 Prometheus 서버의 "Service Discovery" 페이지("Status" 메뉴 아래)를 살펴보세요.

서비스 디스커버리는 Swarm 스택에 대해 어떤 가정도 하지 않으므로, 적절히 설정하면 기존의 어떤 스택에도 연결할 수 있습니다.

[state]: https://docs.docker.com/engine/swarm/how-swarm-mode-works/swarm-task-states/
[rela]: ../prometheus/configuration/configuration.md#relabel_config
[swarm]: https://docs.docker.com/engine/swarm/
[swarmsd]: ../prometheus/configuration/configuration.md#dockerswarm_sd_config
[dockermetrics]: https://docs.docker.com/config/daemon/prometheus/
[cad]: https://github.com/google/cadvisor
[setup]: ../prometheus/getting_started.md
