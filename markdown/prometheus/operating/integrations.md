<!-- 원문: https://prometheus.io/docs/operating/integrations/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 통합

[클라이언트 라이브러리](../instrumenting/clientlibs.md)와 [익스포터 및 관련 라이브러리](../instrumenting/exporters.md) 외에도 Prometheus에는 수많은 범용 통합 지점이 있습니다. 이 페이지는 이와의 통합 중 일부를 나열합니다.

기능이 겹치거나 아직 개발 중이어서 모든 통합이 여기에 나열되어 있지는 않습니다. [익스포터 기본 포트](https://github.com/prometheus/prometheus/wiki/Default-port-allocations) 위키 페이지에도 이 범주에 맞는 익스포터가 아닌 통합이 몇 가지 포함되어 있습니다.

## 파일 서비스 디스커버리

Prometheus가 기본적으로 지원하지 않는 서비스 디스커버리 메커니즘의 경우, [파일 기반 서비스 디스커버리](../prometheus/configuration/configuration.md#file_sd_config)가 통합을 위한 인터페이스를 제공합니다.

* [ElastiCache](https://github.com/maxbrunet/prometheus-elasticache-sd)
* [Kuma](https://github.com/kumahq/kuma/tree/master/app/kuma-prometheus-sd)
* [Lightsail](https://github.com/n888/prometheus-lightsail-sd)
* [Netbox](https://github.com/FlxPeters/netbox-prometheus-sd)
* [Packet](https://github.com/packethost/prometheus-packet-sd)
* [Scaleway](https://github.com/scaleway/prometheus-scw-sd)

## HTTP 서비스 디스커버리

[HTTP 서비스 디스커버리](../prometheus/configuration/configuration.md#http_sd_config)를 사용하면 HTTP 엔드포인트에서 타깃을 가져올 수 있습니다.

* [fastly-exporter](https://github.com/fastly/fastly-exporter#service-discovery): Fastly 서비스 발견을 지원합니다.
* [ns1_exporter](https://github.com/tjhop/ns1_exporter#http-service-discovery): NS1 존 발견을 지원합니다.
* [플러그인을 통한 NetBox](https://github.com/FlxPeters/netbox-plugin-prometheus-sd): NetBox 객체를 Prometheus 타깃으로 노출하는 플러그인입니다.
* [내보내기 템플릿을 통한 NetBox](https://www.observability.blog/post/netbox_http_service_discovery/): HTTP 서비스 디스커버리에 NetBox 내보내기 템플릿을 사용하는 가이드입니다.

## 원격 엔드포인트와 스토리지

Prometheus의 [원격 쓰기](../prometheus/configuration/configuration.md#remote_write)와 [원격 읽기](../prometheus/configuration/configuration.md#remote_read) 기능을 사용하면 샘플을 투명하게 보내고 받을 수 있습니다. 이는 주로 장기 저장을 위한 것입니다. 이 분야의 솔루션이 데이터 볼륨을 처리할 수 있는지 확인하기 위해 신중하게 평가하는 것이 좋습니다.

* [AppOptics](https://github.com/solarwinds/prometheus2appoptics): 쓰기
* [AWS Timestream](https://github.com/dpattmann/prometheus-timestream-adapter): 읽기 및 쓰기
* [Azure Data Explorer](https://github.com/cosh/PrometheusToAdx): 읽기 및 쓰기
* [Azure Event Hubs](https://github.com/bryanklewis/prometheus-eventhubs-adapter): 쓰기
* [Chronix](https://github.com/ChronixDB/chronix.ingester): 쓰기
* [Cortex](https://github.com/cortexproject/cortex): 읽기 및 쓰기
* [CrateDB](https://github.com/crate/crate_adapter): 읽기 및 쓰기
* [Elasticsearch](https://www.elastic.co/guide/en/beats/metricbeat/master/metricbeat-metricset-prometheus-remote_write.html): 쓰기
* [Gnocchi](https://gnocchi.osci.io/prometheus.html): 쓰기
* [Google BigQuery](https://github.com/KohlsTechnology/prometheus_bigquery_remote_storage_adapter): 읽기 및 쓰기
* [Google Cloud Spanner](https://github.com/google/truestreet): 읽기 및 쓰기
* [Grafana Mimir](https://github.com/grafana/mimir): 읽기 및 쓰기
* [Graphite](https://github.com/prometheus/prometheus/tree/main/documentation/examples/remote_storage/remote_storage_adapter): 쓰기
* [GreptimeDB](https://github.com/GreptimeTeam/greptimedb): 읽기 및 쓰기
* [InfluxDB](https://docs.influxdata.com/influxdb/v1.8/supported_protocols/prometheus): 읽기 및 쓰기
* [Instana](https://www.instana.com/docs/ecosystem/prometheus/#remote-write): 쓰기
* [IRONdb](https://github.com/circonus-labs/irondb-prometheus-adapter): 읽기 및 쓰기
* [Kafka](https://github.com/Telefonica/prometheus-kafka-adapter): 쓰기
* [Last9](https://last9.io/docs/integrations/observability/prometheus/): 쓰기
* [M3DB](https://m3db.io/docs/integrations/prometheus/): 읽기 및 쓰기
* [Mezmo](https://docs.mezmo.com/telemetry-pipelines/prometheus-remote-write-source): 쓰기
* [New Relic](https://docs.newrelic.com/docs/set-or-remove-your-prometheus-remote-write-integration): 쓰기
* [Oodle](https://docs.oodle.ai/integrations/metrics/prometheus/): 쓰기
* [OpenObserve](https://openobserve.ai/docs/ingestion/metrics/prometheus/): 쓰기
* [OpenTSDB](https://github.com/prometheus/prometheus/tree/main/documentation/examples/remote_storage/remote_storage_adapter): 쓰기
* [QuasarDB](https://doc.quasardb.net/master/user-guide/integration/prometheus.html): 읽기 및 쓰기
* [SignalFx](https://github.com/signalfx/metricproxy#prometheus): 쓰기
* [Splunk](https://github.com/kebe7jun/ropee): 읽기 및 쓰기
* [Sysdig Monitor](https://docs.sysdig.com/en/docs/installation/prometheus-remote-write/): 쓰기
* [TiKV](https://github.com/bragfoo/TiPrometheus): 읽기 및 쓰기
* [Thanos](https://github.com/thanos-io/thanos): 읽기 및 쓰기
* [VictoriaMetrics](https://github.com/VictoriaMetrics/VictoriaMetrics): 쓰기
* [Wavefront](https://github.com/wavefrontHQ/prometheus-storage-adapter): 쓰기

[Prom-migrator](https://github.com/timescale/promscale/tree/master/migration-tool/cmd/prom-migrator)는 원격 스토리지 시스템 사이에서 데이터를 마이그레이션하는 도구입니다.

## Alertmanager 웹훅 수신자

Alertmanager가 기본적으로 지원하지 않는 알림 메커니즘의 경우 [웹훅 수신자](../alerting/configuration.md#webhook_config)로 통합할 수 있습니다.

* [Akmatori](https://akmatori.com/docs/integrations/alertmanager): LLM 에이전트로 경보를 조사하고 사람이 승인할 해결 조치를 제안
* [AlertINT](https://github.com/alertint/alertint-agent): 경보를 인시던트로 연관 짓고 알리기 전에 LLM 분류를 실행
* [alertmanager-webhook-logger](https://github.com/tomtom-international/alertmanager-webhook-logger): 경보를 로그로 남김
* [Alertsnitch](https://gitlab.com/yakshaving.art/alertsnitch): 경보를 MySQL 데이터베이스에 저장
* [All Quiet](https://allquiet.app/integrations/inbound/prometheus): 온콜 및 인시던트 관리
* [Asana](https://gitlab.com/lupudu/alertmanager-asana-bridge)
* [AWS SNS](https://github.com/DataReply/alertmanager-sns-forwarder)
* [Better Uptime](https://docs.betteruptime.com/integrations/prometheus)
* [CallHeim](https://callheim.com/integrations/prometheus/): 온콜 및 인시던트 관리
* [Canopsis](https://git.canopsis.net/canopsis-connectors/connector-prometheus2canopsis)
* [DingTalk](https://github.com/timonwong/prometheus-webhook-dingtalk)
* [Discord](https://github.com/benjojo/alertmanager-discord)
* [GitLab](https://docs.gitlab.com/operations/incident_management/integrations/#add-integration-credentials-to-alertmanager-prometheus-integrations-only)
* [Gotify](https://github.com/DRuggeri/alertmanager_gotify_bridge)
* [GELF](https://github.com/b-com-software-basis/alertmanager2gelf)
* [Grafana OnCall](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/configure/integrations/integration-reference/oncall/alertmanager)
* [HeyOnCall](https://heyoncall.com/guides/prometheus-integration)
* [Icinga2](https://github.com/vshn/signalilo)
* [iLert](https://docs.ilert.com/integrations/prometheus)
* [IRC 봇](https://github.com/multimfi/bot)
* [ITOC360](https://docs.itoc360.com/integrations/inbound-integrations/observability-and-apm/prometheus-integration): 온콜 및 인시던트 관리.
* [JIRAlert](https://github.com/free/jiralert)
* [Matrix](https://github.com/jaywink/matrix-alertmanager): Alertmanager 알림을 Matrix 방으로 전송
* [Matrix](https://github.com/matrix-org/matrix-hookshot): 풍부한 서식을 지원하며 웹훅을 Matrix로 연결
* [Notion](https://github.com/cthtuf/alertmanager-to-notion): Notion 데이터베이스에 레코드를 생성/업데이트
* [Parny](https://parny.io/integrations/prometheus): AI 네이티브 온콜 관리, 인시던트 대응, 가동 시간 모니터링, 실시간 인프라 가시성 플랫폼.
* [Phabricator / Maniphest](https://github.com/knyar/phalerts)
* [prom2teams](https://github.com/idealista/prom2teams): 알림을 Microsoft Teams로 전달
* [Rootly](https://docs.rootly.com/integrations/alertmanager): 온콜 및 인시던트 관리
* [Runframe](https://runframe.io/integrations/prometheus): 온콜, 인시던트 대응, 상태 페이지
* [Ansible Tower](https://github.com/pja237/prom2tower): 경보 시 Ansible Tower(AWX) API 호출(작업 시작 등)
* [Robusta](https://docs.robusta.dev/master/configuration/alert-manager.html)
* [Signal](https://github.com/dgl/alertmanager-webhook-signald)
* [SIGNL4](https://www.signl4.com/blog/portfolio_item/prometheus-alertmanager-mobile-alert-notification-duty-schedule-escalation)
* [Simplepush](https://codeberg.org/stealth/alertpush)
* [SMS](https://github.com/messagebird/sachet): [여러 제공업체](https://github.com/messagebird/sachet/blob/master/examples/config.yaml) 지원
* [SMSEagle](https://github.com/smseagle/alertmanager-sms-calls): SMS 및 음성 통화 지원(오프라인 텍스트 음성 변환 포함)
* [SNMP 트랩](https://github.com/maxwo/snmp_notifier)
* [Squadcast](https://support.squadcast.com/docs/prometheus)
* [STOMP](https://github.com/thewillyhuman/alertmanager-stomp-forwarder)
* [Telegram 봇](https://github.com/inCaller/prometheus_bot)
* [xMatters](https://github.com/xmatters/xm-labs-prometheus)
* [XMPP 봇](https://github.com/jelmer/prometheus-xmpp-alerts)
* [Zenduty](https://docs.zenduty.com/docs/prometheus/)
* [Zoom](https://github.com/Code2Life/nodess-apps/tree/master/src/zoom-alert-2.0)
* [Zulip](https://zulip.com/integrations/alertmanager)

## 관리

Prometheus에는 구성 관리 기능이 포함되어 있지 않으므로, 기존 시스템과 통합하거나 그 위에 구축할 수 있습니다.

* [Prometheus Operator](https://github.com/coreos/prometheus-operator): Kubernetes에서 Prometheus를 관리합니다.
* [Promgen](https://github.com/line/promgen): Prometheus와 Alertmanager를 위한 웹 UI 및 설정 생성기입니다.

## 기타

* [경보 분석](https://github.com/m0nikasingh/am2ch): 경보를 ClickHouse 데이터베이스에 저장하고 경보 분석 대시보드를 제공
* [karma](https://github.com/prymitive/karma): 경보 대시보드
* [LibreDB Studio](https://github.com/libredb/libredb-studio): HTTP API를 통해 PromQL을 실행하고 메트릭, 타깃, 규칙 그룹, 스크레이프 풀을 탐색하는 웹 기반 쿼리 IDE
* [Nightingale (n9e)](https://github.com/ccfos/nightingale): HTTP API를 통해 Prometheus에 대해 PromQL 경보 규칙을 평가하며 웹 기반 규칙 관리와 알림 라우팅을 갖춘 경보 엔진
* [PushProx](https://github.com/RobustPerception/PushProx): NAT와 비슷한 네트워크 구성을 통과하기 위한 프록시
* [Promdump](https://github.com/ihcsim/promdump): 데이터 블록을 덤프하고 복원하는 kubectl 플러그인
* [Promregator](https://github.com/promregator/promregator): Cloud Foundry 애플리케이션의 발견과 스크레이프
* [pint](https://github.com/cloudflare/pint): Prometheus 규칙 린터
