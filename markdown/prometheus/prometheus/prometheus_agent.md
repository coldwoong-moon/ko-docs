<!-- 원문: https://prometheus.io/docs/prometheus/latest/prometheus_agent/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus 에이전트 모드

## Prometheus 에이전트 모드

Prometheus 에이전트는 같은 스크레이프 API, 의미 체계, 설정, 디스커버리 메커니즘을 갖춘, Prometheus 바이너리에 내장된 운영 모드입니다. 이 에이전트 모드는 Prometheus의 일반적인 기능 중 일부(TSDB, 경보, 규칙 평가)를 비활성화하고, 스크레이프와 원격 위치로의 원격 쓰기에 맞게 바이너리를 최적화합니다.

Prometheus 원격 쓰기 프로토콜은 Prometheus가 수집한 메트릭의 전체 또는 일부를 원격 위치로 전달(스트리밍)합니다. 원격 쓰기 API를 지원하는 하나 이상의 위치로 일부 메트릭을 (원한다면 모든 메타데이터와 예시까지 함께!) 전달하도록 Prometheus를 설정할 수 있습니다.

원격 쓰기를 사용할 때도 Prometheus는 여전히 풀 모델로 애플리케이션에서 메트릭을 수집하므로 여러 장애 모드를 파악할 수 있습니다. 그런 다음 샘플과 시계열을 배치로 묶어 원격 쓰기 엔드포인트로 내보내고 복제(푸시)하여, 중앙 지점이 갖는 모니터링의 불확실한 부분을 줄입니다.
이러한 스크레이퍼에서 데이터를 스트리밍하면 메트릭 데이터를 중앙 위치에 저장할 수 있어 전역 뷰(Global View) 사용 사례가 가능해집니다. 이는 관심사의 분리를 가능하게 하며, 애플리케이션을 관리하는 팀과 관측 가능성 또는 모니터링 파이프라인을 관리하는 팀이 서로 다를 때 유용합니다.

에이전트 모드는 원격 쓰기 사용 사례에 맞게 Prometheus를 최적화합니다. 쿼리, 경보, 로컬 스토리지를 비활성화하고 이를 맞춤형 TSDB WAL로 대체합니다. 스크레이프 로직, 서비스 디스커버리, 관련 설정 등 나머지는 모두 그대로입니다. 데이터를 원격 Prometheus 서버나 원격 쓰기와 호환되는 다른 프로젝트로 전달하기만 하려는 경우 Prometheus를 그대로 대체하는 용도로 사용할 수 있습니다.

본질적으로 다음과 같은 모습입니다.
![Prometheus 에이전트 원격 쓰기](../../../prometheus/img/prometheus_agent.png.webp)

### 에이전트 모드의 장점

- 향상된 효율성. 맞춤형 에이전트 TSDB WAL은 쓰기가 성공한 직후 데이터를 제거합니다. 원격 엔드포인트에 도달할 수 없으면 원격 엔드포인트가 다시 온라인이 될 때까지 데이터를 디스크에 일시적으로 보존합니다. 이는 현재 에이전트가 아닌 Prometheus와 비슷하게 두 시간 버퍼로만 제한됩니다. 즉, 메모리에 데이터 청크를 만들거나 쿼리를 위해 전체 인덱스를 유지할 필요가 없습니다. 본질적으로 에이전트 모드는 비슷한 상황에서 일반 Prometheus 서버가 사용할 리소스의 일부만 사용합니다.
- 에이전트 모드는 [수집의 수평 확장성](https://prometheus.io/blog/2021/11/16/agent/#the-dream-auto-scalable-metric-ingestion)을 더 쉽게 해 줍니다.

### 에이전트 모드의 단점

- 로컬 쿼리를 할 수 없습니다. 로컬 Prometheus 인스턴스를 쿼리할 수 없습니다.
- 기록 규칙을 사용할 수 없습니다. 원격 쓰기로 보내기 위해 데이터를 미리 요약할 수 없습니다. 규칙은 원격에서 처리해야 합니다.
- 경보를 사용할 수 없습니다. 모든 경보는 원격 시스템에서 처리해야 합니다.

### 에이전트 모드를 사용하는 자세한 방법

Prometheus의 도움말 출력(--help 플래그)을 표시하면 대략 다음과 같은 내용이 보여야 합니다.

```
usage: prometheus [<flags>]

The Prometheus monitoring server

Flags:
  -h, --help                     Show context-sensitive help (also try --help-long and --help-man).
      (... other flags)
      --storage.tsdb.path="data/"
                                 Base path for metrics storage. Use with server mode only.
      --storage.agent.path="data-agent/"
                                 Base path for metrics storage. Use with agent mode only.
      (... other flags)
      --[no-]agent               Run Prometheus in 'Agent mode'.
```

에이전트 모드로 Prometheus를 실행하려면 `--agent` 플래그를 사용합니다. 나머지 플래그는 서버와 에이전트 모두에 해당하거나 특정 모드에만 해당합니다. 플래그 도움말 문자열의 마지막 문장을 보면 어떤 플래그가 어떤 모드용인지 알 수 있습니다. "Use with server mode only"는 서버 모드 전용이라는 뜻입니다. 이런 언급이 없으면 공통 플래그라는 뜻입니다.

에이전트 모드는 같은 디스커버리 옵션과 원격 쓰기 옵션을 가진 같은 스크레이프 설정을 받아들입니다. 또한 9095 포트에 웹 UI를 노출하며, 쿼리 기능은 비활성화되어 있지만 일반 Prometheus 서버와 마찬가지로 빌드 정보, 설정, 타깃, 서비스 디스커버리 정보를 보여 줍니다.
