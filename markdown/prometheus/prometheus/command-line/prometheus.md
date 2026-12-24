<!-- 원문: https://prometheus.io/docs/prometheus/latest/command-line/prometheus/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# prometheus

Prometheus 모니터링 서버

## 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">-h</code>, <code class="text-nowrap">--help</code> | 상황에 맞는 도움말을 표시합니다(--help-long과 --help-man도 사용해 보세요). |  |
| <code class="text-nowrap">--version</code> | 애플리케이션 버전을 표시합니다. |  |
| <code class="text-nowrap">--config.file</code> | Prometheus 설정 파일 경로입니다. | `prometheus.yml` |
| <code class="text-nowrap">--config.auto-reload</code> | 설정 파일의 자동 다시 로드를 활성화합니다. --config.auto-reload-interval도 참고하세요. | `false` |
| <code class="text-nowrap">--config.auto-reload-interval</code> | 변경을 감지했을 때 Prometheus 설정 파일을 확인하고 자동으로 다시 로드하는 간격을 지정합니다. --config.auto-reload가 설정된 경우에만 사용됩니다. | `30s` |
| <code class="text-nowrap">--web.listen-address</code> <code class="text-nowrap">...</code> | UI, API, 텔레메트리를 위해 수신 대기할 주소입니다. 반복할 수 있습니다. | `0.0.0.0:9090` |
| <code class="text-nowrap">--auto-gomaxprocs</code> | GOMAXPROCS를 Linux 컨테이너 CPU 할당량에 맞게 자동으로 설정합니다. | `true` |
| <code class="text-nowrap">--auto-gomemlimit</code> | GOMEMLIMIT를 Linux 컨테이너 또는 시스템 메모리 제한에 맞게 자동으로 설정합니다. | `true` |
| <code class="text-nowrap">--auto-gomemlimit.ratio</code> | 감지된 최대 컨테이너 또는 시스템 메모리에 대한 예약된 GOMEMLIMIT 메모리의 비율입니다. | `0.9` |
| <code class="text-nowrap">--auto-gomemlimit.refresh-interval</code> | 컨테이너 또는 시스템 메모리 제한을 다시 감지하고 그에 따라 GOMEMLIMIT를 업데이트하는 간격입니다. Vertical Pod Autoscaler를 사용할 때처럼 런타임에 제한이 바뀔 수 있는 경우에 유용합니다. 0으로 설정하면 시작할 때 한 번만 제한을 감지합니다. 제한이 낮아지면 가비지 컬렉션 활동이 일시적으로 늘어날 수 있다는 점에 유의하세요. --auto-gomemlimit가 설정된 경우에만 사용됩니다. | `0s` |
| <code class="text-nowrap">--web.config.file</code> | [실험적] TLS 또는 인증을 활성화할 수 있는 설정 파일의 경로입니다. |  |
| <code class="text-nowrap">--web.read-timeout</code> | 요청 읽기를 타임아웃하고 유휴 연결을 닫기까지의 최대 기간입니다. | `5m` |
| <code class="text-nowrap">--web.max-connections</code> | 모든 리스너에 걸친 최대 동시 연결 수입니다. | `512` |
| <code class="text-nowrap">--web.max-notifications-subscribers</code> | 실시간 알림을 동시에 받을 수 있는 최대 구독자 수를 제한합니다. 제한에 도달하면 기존 연결이 닫힐 때까지 새 구독 요청이 거부됩니다. | `16` |
| <code class="text-nowrap">--web.external-url</code> | Prometheus에 외부에서 접근할 수 있는 URL입니다(예: Prometheus가 리버스 프록시를 통해 제공되는 경우). Prometheus 자체로 돌아가는 상대 링크와 절대 링크를 생성하는 데 사용됩니다. URL에 경로 부분이 있으면 Prometheus가 제공하는 모든 HTTP 엔드포인트의 접두사로 사용됩니다. 생략하면 관련 URL 구성 요소가 자동으로 도출됩니다. |  |
| <code class="text-nowrap">--web.route-prefix</code> | 웹 엔드포인트의 내부 경로에 대한 접두사입니다. 기본값은 --web.external-url의 경로입니다. |  |
| <code class="text-nowrap">--web.user-assets</code> | /user에서 사용할 수 있는 정적 자산 디렉터리의 경로입니다. |  |
| <code class="text-nowrap">--web.enable-lifecycle</code> | HTTP 요청을 통한 종료와 다시 로드를 활성화합니다. | `false` |
| <code class="text-nowrap">--web.enable-admin-api</code> | 관리자 제어 작업을 위한 API 엔드포인트를 활성화합니다. | `false` |
| <code class="text-nowrap">--web.enable-remote-write-receiver</code> | 원격 쓰기 요청을 받는 API 엔드포인트를 활성화합니다. | `false` |
| <code class="text-nowrap">--web.remote-write-receiver.accepted-protobuf-messages</code> | 원격 쓰기를 받을 때 허용할 원격 쓰기 protobuf 메시지의 목록입니다. 지원되는 값: prometheus.WriteRequest, io.prometheus.write.v2.Request | `prometheus.WriteRequest` |
| <code class="text-nowrap">--web.enable-otlp-receiver</code> | OTLP 쓰기 요청을 받는 API 엔드포인트를 활성화합니다. | `false` |
| <code class="text-nowrap">--web.console.templates</code> | /consoles에서 사용할 수 있는 콘솔 템플릿 디렉터리의 경로입니다. | `consoles` |
| <code class="text-nowrap">--web.console.libraries</code> | 콘솔 라이브러리 디렉터리의 경로입니다. | `console_libraries` |
| <code class="text-nowrap">--web.page-title</code> | Prometheus 인스턴스의 문서 제목입니다. | `Prometheus Time Series Collection and Processing Server` |
| <code class="text-nowrap">--web.cors.origin</code> | CORS 출처에 대한 정규식입니다. 양끝이 완전히 고정됩니다. 예: 'https?://(domain1\|domain2)\.com' | `.*` |
| <code class="text-nowrap">--storage.tsdb.path</code> | 메트릭 저장소의 기본 경로입니다. 서버 모드에서만 사용합니다. | `data/` |
| <code class="text-nowrap">--storage.tsdb.retention.time</code> | [사용 중단됨] 저장소에 샘플을 보관하는 기간입니다. 이 플래그와 "storage.tsdb.retention.size"가 모두 설정되지 않으면 보존 시간의 기본값은 15d입니다. 지원되는 단위: y, w, d, h, m, s, ms. 이 플래그는 사용 중단되었으므로 대신 설정 파일의 storage.tsdb.retention.time 필드를 사용하세요. 서버 모드에서만 사용합니다. |  |
| <code class="text-nowrap">--storage.tsdb.retention.size</code> | [사용 중단됨] 블록에 저장할 수 있는 최대 바이트 수입니다. 단위가 필요하며, 지원되는 단위는 B, KB, MB, GB, TB, PB, EB입니다. 예: "512MB". 2의 거듭제곱을 기준으로 하므로 1KB는 1024B입니다. 이 플래그는 사용 중단되었으므로 대신 설정 파일의 storage.tsdb.retention.size 필드를 사용하세요. 서버 모드에서만 사용합니다. |  |
| <code class="text-nowrap">--storage.tsdb.no-lockfile</code> | 데이터 디렉터리에 잠금 파일을 만들지 않습니다. 서버 모드에서만 사용합니다. | `false` |
| <code class="text-nowrap">--storage.tsdb.head-chunks-write-queue-size</code> | 헤드 청크를 mmap할 수 있도록 디스크에 쓸 때 거치는 큐의 크기이며, 0은 큐를 완전히 비활성화합니다. 실험적입니다. 서버 모드에서만 사용합니다. | `0` |
| <code class="text-nowrap">--storage.tsdb.delay-compact-file.path</code> | 업로드된 TSDB 블록이 있는 JSON 파일(예: Thanos shipper 메타 파일)의 경로입니다. 설정하면 TSDB는 그 파일에 업로드된 것으로 표시된 레벨 1 블록만 컴팩션하여 Thanos 사이드카 같은 외부 저장소 통합을 개선합니다. 레벨 1을 넘는 컴팩션은 지연되지 않습니다. 서버 모드에서만 사용합니다. |  |
| <code class="text-nowrap">--storage.agent.path</code> | 메트릭 저장소의 기본 경로입니다. 에이전트 모드에서만 사용합니다. | `data-agent/` |
| <code class="text-nowrap">--storage.agent.wal-compression</code> | 에이전트 WAL을 압축합니다. false이면 --storage.agent.wal-compression-type 플래그가 무시됩니다. 에이전트 모드에서만 사용합니다. | `true` |
| <code class="text-nowrap">--storage.agent.retention.min-time</code> | WAL이 잘릴 때 삭제 대상으로 고려되기 전까지 샘플이 가질 수 있는 최소 나이입니다. 에이전트 모드에서만 사용합니다. | `5m` |
| <code class="text-nowrap">--storage.agent.retention.max-time</code> | WAL이 잘릴 때 강제로 삭제되기 전까지 샘플이 가질 수 있는 최대 나이입니다. 에이전트 모드에서만 사용합니다. | `4h` |
| <code class="text-nowrap">--storage.agent.checkpoint-from-in-memory-series</code> | 체크포인트를 만들 때 메모리 내 시계열 데이터만 사용합니다. 에이전트 모드에서만 사용합니다. | `false` |
| <code class="text-nowrap">--storage.agent.checkpoint-batch-size</code> | 플러시할 단일 WAL 로그 항목 청크의 크기입니다. --storage.agent.checkpoint-from-in-memory-series 플래그가 없으면 효과가 없습니다. 에이전트 모드에서만 사용합니다. | `1000` |
| <code class="text-nowrap">--storage.agent.no-lockfile</code> | 데이터 디렉터리에 잠금 파일을 만들지 않습니다. 에이전트 모드에서만 사용합니다. | `false` |
| <code class="text-nowrap">--storage.remote.flush-deadline</code> | 종료하거나 설정을 다시 로드할 때 샘플 플러시를 기다리는 시간입니다. | `1m` |
| <code class="text-nowrap">--storage.remote.read-sample-limit</code> | 단일 쿼리에서 원격 읽기 인터페이스를 통해 반환할 전체 샘플의 최대 개수입니다. 0은 제한 없음을 뜻합니다. 스트리밍 응답 타입에는 이 제한이 무시됩니다. 서버 모드에서만 사용합니다. | `5e7` |
| <code class="text-nowrap">--storage.remote.read-concurrent-limit</code> | 동시 원격 읽기 호출의 최대 개수입니다. 0은 제한 없음을 뜻합니다. 서버 모드에서만 사용합니다. | `10` |
| <code class="text-nowrap">--storage.remote.read-max-bytes-in-frame</code> | 스트리밍 원격 읽기 응답 타입에서 마샬링 전 단일 프레임의 최대 바이트 수입니다. 클라이언트에도 프레임 크기 제한이 있을 수 있다는 점에 유의하세요. 기본값은 protobuf가 권장하는 1MB입니다. 서버 모드에서만 사용합니다. | `1048576` |
| <code class="text-nowrap">--web.search.max-limit</code> | 실험적 검색 API(--enable-feature=search-api)가 받아들이는 "limit" 쿼리 매개변수의 엄격한 상한입니다. 더 높은 제한을 지정한 요청은 HTTP 400으로 거부됩니다. 0은 상한을 비활성화합니다. 서버 모드에서만 사용합니다. | `10000` |
| <code class="text-nowrap">--web.metadata.default-time-range</code> | 요청에서 start나 end를 생략했을 때 시계열, 레이블 이름, 레이블 값, 검색 API 엔드포인트에 적용되는 시간 범위입니다. 범위는 주어진 end 또는 현재 시간에서 끝납니다. --enable-feature=metadata-default-time-range와 함께 사용합니다. 서버 모드에서만 사용합니다. | `1h` |
| <code class="text-nowrap">--rules.alert.for-outage-tolerance</code> | 경보의 "for" 상태를 복원하기 위해 허용하는 Prometheus 중단의 최대 시간입니다. 서버 모드에서만 사용합니다. | `1h` |
| <code class="text-nowrap">--rules.alert.for-grace-period</code> | 경보와 복원된 "for" 상태 사이의 최소 기간입니다. 설정된 "for" 시간이 유예 기간보다 긴 경보에 대해서만 유지됩니다. 서버 모드에서만 사용합니다. | `10m` |
| <code class="text-nowrap">--rules.alert.resend-delay</code> | Alertmanager에 경보를 다시 보내기 전에 기다리는 최소 시간입니다. 서버 모드에서만 사용합니다. | `1m` |
| <code class="text-nowrap">--rules.max-concurrent-evals</code> | 동시에 실행할 수 있는 독립적인 규칙의 전역 동시성 제한입니다. 설정하면 "query.max-concurrency"를 그에 맞게 조정해야 할 수 있습니다. 서버 모드에서만 사용합니다. | `4` |
| <code class="text-nowrap">--alertmanager.notification-queue-capacity</code> | 대기 중인 Alertmanager 알림을 위한 큐의 용량입니다. 서버 모드에서만 사용합니다. | `10000` |
| <code class="text-nowrap">--alertmanager.notification-batch-size</code> | Alertmanager에 보내는 배치당 최대 알림 수입니다. 서버 모드에서만 사용합니다. | `256` |
| <code class="text-nowrap">--alertmanager.drain-notification-queue-on-shutdown</code> | 종료할 때 아직 처리되지 않은 Alertmanager 알림을 보냅니다. false이면 종료할 때 처리되지 않은 Alertmanager 알림이 버려집니다. 서버 모드에서만 사용합니다. | `true` |
| <code class="text-nowrap">--query.lookback-delta</code> | 표현식 평가와 페더레이션 중 메트릭을 가져올 때의 최대 룩백 기간입니다. 서버 모드에서만 사용합니다. | `5m` |
| <code class="text-nowrap">--query.timeout</code> | 쿼리가 중단되기 전까지 걸릴 수 있는 최대 시간입니다. 서버 모드에서만 사용합니다. | `2m` |
| <code class="text-nowrap">--query.max-concurrency</code> | 동시에 실행되는 쿼리의 최대 개수입니다. 서버 모드에서만 사용합니다. | `20` |
| <code class="text-nowrap">--query.max-samples</code> | 단일 쿼리가 메모리에 로드할 수 있는 최대 샘플 수입니다. 이보다 많은 샘플을 메모리에 로드하려고 하면 쿼리가 실패하므로, 쿼리가 반환할 수 있는 샘플 수도 제한된다는 점에 유의하세요. 서버 모드에서만 사용합니다. | `50000000` |
| <code class="text-nowrap">--enable-feature</code> <code class="text-nowrap">...</code> | 활성화할 기능 이름을 쉼표로 구분한 것입니다. 유효한 옵션: auto-recording-metadata, concurrent-rule-eval, created-timestamp-zero-ingestion, delayed-compaction, exemplar-storage, extra-scrape-metrics, histograms-st-encoding, memory-snapshot-on-shutdown, metadata-default-time-range, metadata-relabeling, metadata-wal-records, old-ui, openmetrics2, otlp-deltatocumulative, otlp-native-delta-ingestion, promql-binop-fill-modifiers, promql-delayed-name-removal, promql-experimental-functions, promql-native-histograms-as-classic, promql-per-step-stats, promql-unquoted-utf8-names, query-cost, search-api, st-storage, st-synthesis, type-and-unit-labels, use-start-timestamps, use-uncached-io, xor2-encoding, zstd-scrape. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/feature_flags/ 를 참고하세요. |  |
| <code class="text-nowrap">--agent</code> | Prometheus를 '에이전트 모드'로 실행합니다. |  |
| <code class="text-nowrap">--log.level</code> | 주어진 심각도 이상의 메시지만 로그로 남깁니다. 다음 중 하나: [debug, info, warn, error] 사용 중단됨: 대신 설정 파일에서 runtime.log_level을 설정하세요. | `info` |
| <code class="text-nowrap">--log.format</code> | 로그 메시지의 출력 형식입니다. 다음 중 하나: [logfmt, json] | `logfmt` |
