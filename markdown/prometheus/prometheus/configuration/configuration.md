<!-- 원문: https://prometheus.io/docs/prometheus/latest/configuration/configuration/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설정

Prometheus는 명령줄 플래그와 설정 파일로 설정합니다. 명령줄 플래그는 변경할 수 없는 시스템 매개변수(스토리지 위치, 디스크와 메모리에 유지할 데이터양 등)를 설정하고, 설정 파일은 스크레이프할 [작업과 그 인스턴스](../../concepts/jobs_instances.md), [불러올 규칙 파일](recording_rules.md#configuring-rules) 등 스크레이프와 관련된 모든 것을 정의합니다.

사용할 수 있는 모든 명령줄 플래그를 보려면 `./prometheus -h`를 실행하세요.

Prometheus는 런타임에 설정을 다시 불러올 수 있습니다. 새 설정의 형식이 올바르지 않으면 변경 사항이 적용되지 않습니다. 설정 다시 불러오기는 Prometheus 프로세스에 `SIGHUP`을 보내거나 `/-/reload` 엔드포인트에 HTTP POST 요청을 보내면(`--web.enable-lifecycle` 플래그가 활성화된 경우) 시작됩니다. 이때 설정된 규칙 파일도 모두 다시 불러옵니다.

## 설정 파일

불러올 설정 파일을 지정하려면 `--config.file` 플래그를 사용합니다.

이 파일은 [YAML 형식](https://en.wikipedia.org/wiki/YAML)으로 작성하며, 아래에서 설명하는 스키마로 정의됩니다. 대괄호는 매개변수가 선택 사항임을 나타냅니다. 목록이 아닌 매개변수의 값은 지정된 기본값으로 설정됩니다.

일반적인 자리표시자는 다음과 같이 정의됩니다.

* `<boolean>`: `true` 또는 `false` 값을 가질 수 있는 불리언
* `<duration>`: 정규식 `((([0-9]+)y)?(([0-9]+)w)?(([0-9]+)d)?(([0-9]+)h)?(([0-9]+)m)?(([0-9]+)s)?(([0-9]+)ms)?|0)`와 일치하는 기간. 예: `1d`, `1h30m`, `5m`, `10s`
* `<filename>`: 현재 작업 디렉터리의 유효한 경로
* `<float>`: 부동소수점 숫자
* `<host>`: 호스트 이름 또는 IP와 선택적인 포트 번호로 이루어진 유효한 문자열
* `<int>`: 정수 값
* `<labelname>`: 정규식 `[a-zA-Z_][a-zA-Z0-9_]*`와 일치하는 문자열. 소스 레이블의 지원되지 않는 다른 모든 문자는 밑줄로 변환해야 합니다. 예를 들어 레이블 `app.kubernetes.io/name`은 `app_kubernetes_io_name`으로 써야 합니다.
* `<labelvalue>`: 유니코드 문자로 이루어진 문자열
* `<path>`: 유효한 URL 경로
* `<scheme>`: `http` 또는 `https` 값을 가질 수 있는 문자열
* `<secret>`: 비밀번호처럼 비밀인 일반 문자열
* `<string>`: 일반 문자열
* `<size>`: 바이트 단위 크기. 예: `512MB`. 단위가 필요합니다. 지원되는 단위: B, KB, MB, GB, TB, PB, EB
* `<tmpl_string>`: 사용하기 전에 템플릿이 확장되는 문자열

그 밖의 자리표시자는 따로 지정합니다.

유효한 예제 파일은 [여기](https://github.com/prometheus/prometheus/blob/v3.17.0/config/testdata/conf.good.yml)에서 볼 수 있습니다.

전역 설정은 다른 모든 설정 컨텍스트에서 유효한 매개변수를 지정합니다. 다른 설정 섹션의 기본값 역할도 합니다.

```yaml
global:
  # How frequently to scrape targets by default.
  [ scrape_interval: <duration> | default = 1m ]

  # How long until a scrape request times out.
  # It cannot be greater than the scrape interval.
  [ scrape_timeout: <duration> | default = 10s ]

  # The protocols to negotiate during a scrape with the client.
  # Supported values (case sensitive): PrometheusProto, OpenMetricsText0.0.1,
  # OpenMetricsText1.0.0, PrometheusText0.0.4, PrometheusText1.0.0.
  # If left unset both here and in an individual scrape config, the
  # negotiation order used in that scrape config depends on the effective
  # value of scrape_native_histograms for that scrape config.
  # If scrape_native_histograms is false, the order is
  # [ OpenMetricsText1.0.0, OpenMetricsText0.0.1, PrometheusText1.0.0, PrometheusText0.0.4 ].
  # If scrape_native_histograms is true, the order is
  # [ PrometheusProto, OpenMetricsText1.0.0, OpenMetricsText0.0.1, PrometheusText1.0.0, PrometheusText0.0.4 ].
  [ scrape_protocols: [<string>, ...] ]

  # How frequently to evaluate rules.
  [ evaluation_interval: <duration> | default = 1m ]

  # Offset the rule evaluation timestamp of this particular group by the
  # specified duration into the past to ensure the underlying metrics have
  # been received. Metric availability delays are more likely to occur when
  # Prometheus is running as a remote write target, but can also occur when
  # there's anomalies with scraping.
  [ rule_query_offset: <duration> | default = 0s ]

  # The labels to add to any time series or alerts when communicating with
  # external systems (federation, remote storage, Alertmanager).
  # Environment variable references `${var}` or `$var` are replaced according
  # to the values of the current environment variables.
  # References to undefined variables are replaced by the empty string.
  # The `$` character can be escaped by using `$$`.
  external_labels:
    [ <labelname>: <labelvalue> ... ]

  # File to which PromQL queries are logged.
  # Reloading the configuration will reopen the file.
  [ query_log_file: <string> ]

  # Maximum number of series a query may load before it is rejected. The limit
  # is enforced during execution against the query's actual running cost, never
  # against the cost estimate returned by the query cost API: the query is
  # rejected as soon as it loads more series than this. 0 means no limit.
  # These three query cost limits are reloadable and only enforced when the
  # query-cost feature flag is enabled (--enable-feature=query-cost).
  # They apply to every query the engine evaluates, including recording and
  # alerting rule evaluation.
  # A client may lower any of them for a single request with the max_series,
  # max_samples_read and max_query_duration query parameters. A request that
  # asks for a value above the ceiling set here is an error, it is not silently
  # clamped down.
  [ query_max_series: <int> | default = 0 ]

  # Maximum number of samples a query may read before it is rejected. Like
  # query_max_series, it is enforced during execution against the samples the
  # query actually reads, never against the estimate: the query is
  # rejected as soon as it reads more samples than this. 0 means no limit.
  [ query_max_samples_read: <int> | default = 0 ]

  # Maximum wall-clock duration a query may take. It surfaces as a query
  # timeout: the query is aborted once it has run for this long. 0s falls back
  # to --query.timeout. A nonzero value overrides that flag only when the
  # query-cost feature is enabled. The per-query timeout parameter
  # of the query endpoints is capped at this ceiling.
  [ query_max_duration: <duration> | default = 0s ]

  # File to which scrape failures are logged.
  # Reloading the configuration will reopen the file.
  [ scrape_failure_log_file: <string> ]

  # An uncompressed response body larger than this many bytes will cause the
  # scrape to fail. 0 means no limit. Example: 100MB.
  # This is an experimental feature, this behaviour could
  # change or be removed in the future.
  [ body_size_limit: <size> | default = 0 ]

  # Per-scrape limit on the number of scraped samples that will be accepted.
  # If more than this number of samples are present after metric relabeling
  # the entire scrape will be treated as failed. 0 means no limit.
  [ sample_limit: <int> | default = 0 ]

  # Limit on the number of labels that will be accepted per sample. If more
  # than this number of labels are present on any sample post metric-relabeling,
  # the entire scrape will be treated as failed. 0 means no limit.
  [ label_limit: <int> | default = 0 ]

  # Limit on the length (in bytes) of each individual label name. If any label
  # name in a scrape is longer than this number post metric-relabeling, the
  # entire scrape will be treated as failed. Note that label names are UTF-8
  # encoded, and characters can take up to 4 bytes. 0 means no limit.
  [ label_name_length_limit: <int> | default = 0 ]

  # Limit on the length (in bytes) of each individual label value. If any label
  # value in a scrape is longer than this number post metric-relabeling, the
  # entire scrape will be treated as failed. Note that label values are UTF-8
  # encoded, and characters can take up to 4 bytes. 0 means no limit.
  [ label_value_length_limit: <int> | default = 0 ]

  # Limit per scrape config on number of unique targets that will be
  # accepted. If more than this number of targets are present after target
  # relabeling, Prometheus will mark the targets as failed without scraping them.
  # 0 means no limit. This is an experimental feature, this behaviour could
  # change in the future.
  [ target_limit: <int> | default = 0 ]

  # Limit per scrape config on the number of targets dropped by relabeling
  # that will be kept in memory. 0 means no limit.
  [ keep_dropped_targets: <int> | default = 0 ]

  # Specifies the validation scheme for metric and label names. Either blank or
  # "utf8" for full UTF-8 support, or "legacy" for letters, numbers, colons,
  # and underscores.
  [ metric_name_validation_scheme: <string> | default "utf8" ]

  # Specifies the character escaping scheme that will be requested when scraping
  # for metric and label names that do not conform to the legacy Prometheus
  # character set. Available options are `allow-utf-8`, `underscores`, `dots`
  # and `values`; see the `<scrape_config>` section below for what each one does.
  # If this value is left blank, Prometheus will default to `allow-utf-8` if the
  # global validation scheme is set to utf8, or `underscores` if it is set to
  # `legacy`. Scrape configs that set neither option inherit this value.
  # Scrape configs inheriting `allow-utf-8` must use the utf8 validation scheme.
  [ metric_name_escaping_scheme: <string> | default "allow-utf-8" ]

  # If true, native histograms exposed by a target are recognized during
  # scraping and ingested as such. If false, any native parts of histograms
  # are ignored and only the classic parts are recognized (possibly as
  # a classic histogram with only the +Inf buckets if no explicit classic
  # buckets are part of the histogram).
  [ scrape_native_histograms: <boolean> | default = false ]

  # Specifies whether to convert scraped classic histograms into native
  # histograms with custom buckets.
  [ convert_classic_histograms_to_nhcb: <boolean> | default = false ]

  # Specifies whether to additionally scrape the classic parts of a histogram,
  # even if it is also exposed with native parts or it is converted into a
  # native histogram with custom buckets.
  [ always_scrape_classic_histograms: <boolean> | default = false ]

  # The following explains the various combinations of the last three options
  # in various exposition cases.
  #
  # CASE 1: A histogram is solely exposed as a classic histogram. (Note that
  # this also applies if the used scrape protocol (also see the
  # scrape_protocols setting) does not support native histograms.) In this
  # case, the scrape_native_histograms setting has no effect. If
  # convert_classic_histograms_to_nhcb is false, the histogram is ingested as
  # a classic histograms. If convert_classic_histograms_to_nhcb is true, the
  # histograms is converted to an NHCB. In this case, 
  # always_scrape_classic_histograms determines whether it is also ingested
  # as a classic histograms or not.
  #
  # CASE 2: A histogram is solely exposed as a native histogram, i.e. it has
  # no classic buckets except the optional +Inf bucket but it is marked as a
  # native histogram (by some "native parts", at the very least by a no-op
  # span). If scrape_native_histograms is false, this case is handled like case
  # 1, but the resulting classic histogram or NHCB only has a sole bucket, the
  # +Inf bucket. If scrape_native_histograms is true, however, the histogram is
  # recognized as a pure native histogram and ingested as such. There will be
  # no classic histogram ingested, no matter what 
  # always_scrape_classic_histograms is set to, and there will be no
  # conversion to an NHCB, no matter what convert_classic_histograms_to_nhcb
  # is set to.
  #
  # CASE 3: A histogram is exposed as both a native and a classic histogram,
  # i.e. it has "native parts" (at the very least a no-op span) and it has at
  # least one classic bucket that is not the +Inf bucket. If
  # scrape_native_histograms is false, this case is handled like case 1. The
  # native parts are ignored, and there will be either a classic histogram, an
  # NHCB, or both. If scrape_native_histograms is true, the histogram is
  # ingested as a native histogram. There will be no NHCB, no matter what
  # convert_classic_histograms_to_nhcb is set to (it would collide with the
  # actual native histogram). However, there will be a classic histogram if (and
  # only if) always_scrape_classic_histograms is set to true.

  # When enabled, Prometheus stores additional time series for each scrape:
  # scrape_timeout_seconds, scrape_sample_limit, and scrape_body_size_bytes.
  # These metrics help monitor how close targets are to their configured limits.
  # This option can be overridden per scrape config.
  [ extra_scrape_metrics: <boolean> | default = false ]

runtime:
  # The minimum severity of messages emitted by the process logger.
  # This setting can be changed by reloading the configuration.
  [ log_level: <string> | default = info ]

  # Configure the Go garbage collector GOGC parameter
  # See: https://tip.golang.org/doc/gc-guide#GOGC
  # Lowering this number increases CPU usage.
  [ gogc: <int> | default = 75 ]

# Rule files specifies a list of globs. Rules and alerts are read from
# all matching files.
rule_files:
  [ - <filepath_glob> ... ]

# Scrape config files specifies a list of globs. Scrape configs are read from
# all matching files and appended to the list of scrape configs.
scrape_config_files:
  [ - <filepath_glob> ... ]

# A list of scrape configurations.
scrape_configs:
  [ - <scrape_config> ... ]

# Alerting specifies settings related to the Alertmanager.
alerting:
  alert_relabel_configs:
    [ - <relabel_config> ... ]
  alertmanagers:
    [ - <alertmanager_config> ... ]

# Settings related to the remote write feature.
remote_write:
  [ - <remote_write> ... ]

# Settings related to the OTLP receiver feature.
# See https://prometheus.io/docs/guides/opentelemetry/ for best practices.
otlp:
  # Promote specific list of resource attributes to labels.
  # It cannot be configured simultaneously with 'promote_all_resource_attributes: true'.
  [ promote_resource_attributes: [<string>, ...] | default = [ ] ]
  # Promoting all resource attributes to labels, except for the ones configured with 'ignore_resource_attributes'.
  # Be aware that changes in attributes received by the OTLP endpoint may result in time series churn and lead to high memory usage by the Prometheus server.
  # It cannot be set to 'true' simultaneously with 'promote_resource_attributes'.
  [ promote_all_resource_attributes: <boolean> | default = false ]
  # Which resource attributes to ignore, can only be set when 'promote_all_resource_attributes' is true.
  [ ignore_resource_attributes: [<string>, ...] | default = [] ]
  # Configures translation of OTLP metrics when received through the OTLP metrics
  # endpoint. Available values:
  # - "UnderscoreEscapingWithSuffixes" refers to commonly agreed normalization used
  #   by OpenTelemetry in https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/pkg/translator/prometheus
  # - "NoUTF8EscapingWithSuffixes" is a mode that relies on UTF-8 support in Prometheus.
  #   It preserves all special characters like dots, but still adds required metric name suffixes
  #   for units and _total, as UnderscoreEscapingWithSuffixes does.
  # - "UnderscoreEscapingWithoutSuffixes" translates metric name characters that
  #   are not alphanumerics/underscores/colons to underscores, and label name
  #   characters that are not alphanumerics/underscores to underscores, but
  #   unlike UnderscoreEscapingWithSuffixes it does not append any suffixes to
  #   the names.
  # - (EXPERIMENTAL) "NoTranslation" is a mode that relies on UTF-8 support in Prometheus.
  #   It preserves all special character like dots and won't append special suffixes for metric
  #   unit and type.
  #
  #   WARNING: The "NoTranslation" setting has significant known risks and limitations (see https://prometheus.io/docs/practices/naming/
  #   for details):
  #       * Impaired UX when using PromQL in plain YAML (e.g. alerts, rules, dashboard, autoscaling configuration).
  #       * Series collisions which in the best case may result in OOO errors, in the worst case a silently malformed
  #         time series. For instance, you may end up in situation of ingesting `foo.bar` series with unit
  #         `seconds` and a separate series `foo.bar` with unit `milliseconds`.
  [ translation_strategy: <string> | default = "UnderscoreEscapingWithSuffixes" ]
  # Enables adding "service.name", "service.namespace" and "service.instance.id"
  # resource attributes to the "target_info" metric, on top of converting
  # them into the "instance" and "job" labels.
  [ keep_identifying_resource_attributes: <boolean> | default = false ]
  # Configures optional translation of OTLP explicit bucket histograms into native histograms with custom buckets.
  [ convert_histograms_to_nhcb: <boolean> | default = false ]
  # Enables promotion of OTel scope metadata (i.e. name, version, schema URL, and attributes) to metric labels.
  # This is disabled by default for backwards compatibility, but according to OTel spec, scope metadata _should_ be identifying, i.e. translated to metric labels.
  [ promote_scope_metadata: <boolean> | default = false ]
  # Controls whether to enable prepending of 'key_' to labels starting with '_'.
  # Reserved labels starting with '__' are not modified.
  # This is only relevant when translation_strategy uses underscore escaping
  # (e.g., "UnderscoreEscapingWithSuffixes" or "UnderscoreEscapingWithoutSuffixes").
  [ label_name_underscore_sanitization: <boolean> | default = true ]
  # Enables preserving of multiple consecutive underscores in label names when
  # translation_strategy uses underscore escaping. When true (default), multiple
  # consecutive underscores are preserved during label name sanitization.
  [ label_name_preserve_multiple_underscores: <boolean> | default = true ]

# Settings related to the remote read feature.
remote_read:
  [ - <remote_read> ... ]

# Storage related settings that are runtime reloadable.
storage:
  [ tsdb: <tsdb> ]
  [ exemplars: <exemplars> ]

# Configures exporting traces.
tracing:
  [ <tracing_config> ]
```

### `<scrape_config>`

`scrape_config` 섹션은 타깃 집합과 이를 스크레이프하는 방법을 설명하는 매개변수를 지정합니다. 일반적인 경우 하나의 스크레이프 설정은 하나의 작업을 지정합니다. 고급 설정에서는 달라질 수 있습니다.

타깃은 `static_configs` 매개변수를 통해 정적으로 설정하거나, 지원되는 서비스 디스커버리 메커니즘 중 하나를 사용해 동적으로 발견할 수 있습니다.

또한 `relabel_configs`를 사용하면 스크레이프하기 전에 모든 타깃과 그 레이블을 고급 방식으로 수정할 수 있습니다.

```yaml
# The job name assigned to scraped metrics by default.
job_name: <job_name>

# How frequently to scrape targets from this job.
[ scrape_interval: <duration> | default = <global_config.scrape_interval> ]

# Per-scrape timeout when scraping this job.
# It cannot be greater than the scrape interval.
[ scrape_timeout: <duration> | default = <global_config.scrape_timeout> ]

# The protocols to negotiate during a scrape with the client.
# Supported values (case sensitive): PrometheusProto, OpenMetricsText0.0.1,
# OpenMetricsText1.0.0, PrometheusText0.0.4, PrometheusText1.0.0.
# If not set in the global config, the default value depends on the 
# setting of scrape_native_histograms. If false, it is
# [ OpenMetricsText1.0.0, OpenMetricsText0.0.1, PrometheusText1.0.0, PrometheusText0.0.4 ].
# If true, it is
# [ PrometheusProto, OpenMetricsText1.0.0, OpenMetricsText0.0.1, PrometheusText1.0.0, PrometheusText0.0.4 ].
[ scrape_protocols: [<string>, ...] | default = <dynamic> ]

# Fallback protocol to use if a scrape returns blank, unparsable, or otherwise
# invalid Content-Type.
# Supported values (case sensitive): PrometheusProto, OpenMetricsText0.0.1,
# OpenMetricsText1.0.0, PrometheusText0.0.4, PrometheusText1.0.0.
[ fallback_scrape_protocol: <string> ]

# The HTTP resource path on which to fetch metrics from targets.
[ metrics_path: <path> | default = /metrics ]

# honor_labels controls how Prometheus handles conflicts between labels that are
# already present in scraped data and labels that Prometheus would attach
# server-side ("job" and "instance" labels, manually configured target
# labels, and labels generated by service discovery implementations).
#
# If honor_labels is set to "true", label conflicts are resolved by keeping label
# values from the scraped data and ignoring the conflicting server-side labels.
#
# If honor_labels is set to "false", label conflicts are resolved by renaming
# conflicting labels in the scraped data to "exported_<original-label>" (for
# example "exported_instance", "exported_job") and then attaching server-side
# labels.
#
# Setting honor_labels to "true" is useful for use cases such as federation and
# scraping the Pushgateway, where all labels specified in the target should be
# preserved.
#
# Note that any globally configured "external_labels" are unaffected by this
# setting. In communication with external systems, they are always applied only
# when a time series does not have a given label yet and are ignored otherwise.
[ honor_labels: <boolean> | default = false ]

# honor_timestamps controls whether Prometheus respects the timestamps present
# in scraped data.
#
# If honor_timestamps is set to "true", the timestamps of the metrics exposed
# by the target will be used.
#
# If honor_timestamps is set to "false", the timestamps of the metrics exposed
# by the target will be ignored.
[ honor_timestamps: <boolean> | default = true ]

# track_timestamps_staleness controls whether Prometheus tracks staleness of
# the metrics that have an explicit timestamps present in scraped data.
#
# If track_timestamps_staleness is set to "true", a staleness marker will be
# inserted in the TSDB when a metric is no longer present or the target
# is down.
[ track_timestamps_staleness: <boolean> | default = false ]

# Configures the protocol scheme used for requests.
[ scheme: <scheme> | default = http ]

# Optional HTTP URL parameters.
params:
  [ <string>: [<string>, ...] ]

# If enable_compression is set to "false", Prometheus will request uncompressed
# response from the scraped target.
[ enable_compression: <boolean> | default = true ]

# File to which scrape failures are logged.
# Reloading the configuration will reopen the file.
[ scrape_failure_log_file: <string> ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]

# List of AWS service discovery configurations.
aws_sd_configs:
  [ - <aws_sd_config> ... ]

# List of Azure service discovery configurations.
azure_sd_configs:
  [ - <azure_sd_config> ... ]

# List of Consul service discovery configurations.
consul_sd_configs:
  [ - <consul_sd_config> ... ]

# List of DigitalOcean service discovery configurations.
digitalocean_sd_configs:
  [ - <digitalocean_sd_config> ... ]

# List of Docker service discovery configurations.
docker_sd_configs:
  [ - <docker_sd_config> ... ]

# List of Docker Swarm service discovery configurations.
dockerswarm_sd_configs:
  [ - <dockerswarm_sd_config> ... ]

# List of DNS service discovery configurations.
dns_sd_configs:
  [ - <dns_sd_config> ... ]

# List of EC2 service discovery configurations.
ec2_sd_configs:
  [ - <ec2_sd_config> ... ]

# List of Eureka service discovery configurations.
eureka_sd_configs:
  [ - <eureka_sd_config> ... ]

# List of file service discovery configurations.
file_sd_configs:
  [ - <file_sd_config> ... ]

# List of GCE service discovery configurations.
gce_sd_configs:
  [ - <gce_sd_config> ... ]

# List of Hetzner service discovery configurations.
hetzner_sd_configs:
  [ - <hetzner_sd_config> ... ]

# List of HTTP service discovery configurations.
http_sd_configs:
  [ - <http_sd_config> ... ]


# List of IONOS service discovery configurations.
ionos_sd_configs:
  [ - <ionos_sd_config> ... ]

# List of Kubernetes service discovery configurations.
kubernetes_sd_configs:
  [ - <kubernetes_sd_config> ... ]

# List of Kuma service discovery configurations.
kuma_sd_configs:
  [ - <kuma_sd_config> ... ]

# List of Lightsail service discovery configurations.
lightsail_sd_configs:
  [ - <lightsail_sd_config> ... ]

# List of Linode service discovery configurations.
linode_sd_configs:
  [ - <linode_sd_config> ... ]

# List of Marathon service discovery configurations.
marathon_sd_configs:
  [ - <marathon_sd_config> ... ]

# List of AirBnB's Nerve service discovery configurations.
nerve_sd_configs:
  [ - <nerve_sd_config> ... ]

# List of Nomad service discovery configurations.
nomad_sd_configs:
  [ - <nomad_sd_config> ... ]

# List of OCI service discovery configurations.
oci_sd_configs:
  [ - <oci_sd_config> ... ]

# List of OpenStack service discovery configurations.
openstack_sd_configs:
  [ - <openstack_sd_config> ... ]

# List of Outscale service discovery configurations.
outscale_sd_configs:
  [ - <outscale_sd_config> ... ]

# List of OVHcloud service discovery configurations.
ovhcloud_sd_configs:
  [ - <ovhcloud_sd_config> ... ]

# List of PuppetDB service discovery configurations.
puppetdb_sd_configs:
  [ - <puppetdb_sd_config> ... ]

# List of Scaleway service discovery configurations.
scaleway_sd_configs:
  [ - <scaleway_sd_config> ... ]

# List of Zookeeper Serverset service discovery configurations.
serverset_sd_configs:
  [ - <serverset_sd_config> ... ]

# List of STACKIT service discovery configurations.
stackit_sd_configs:
  [ - <stackit_sd_config> ... ]

# List of Triton service discovery configurations.
triton_sd_configs:
  [ - <triton_sd_config> ... ]

# List of Uyuni service discovery configurations.
uyuni_sd_configs:
  [ - <uyuni_sd_config> ... ]

# List of Vultr service discovery configurations.
vultr_sd_configs:
  [ - <vultr_sd_config> ... ]

# List of labeled statically configured targets for this job.
static_configs:
  [ - <static_config> ... ]

# List of target relabel configurations.
relabel_configs:
  [ - <relabel_config> ... ]

# List of metric relabel configurations.
metric_relabel_configs:
  [ - <relabel_config> ... ]

# An uncompressed response body larger than this many bytes will cause the
# scrape to fail. 0 means no limit. Example: 100MB.
# This is an experimental feature, this behaviour could
# change or be removed in the future.
[ body_size_limit: <size> | default = 0 ]

# Per-scrape limit on the number of scraped samples that will be accepted.
# If more than this number of samples are present after metric relabeling
# the entire scrape will be treated as failed. 0 means no limit.
[ sample_limit: <int> | default = 0 ]

# Limit on the number of labels that will be accepted per sample. If more
# than this number of labels are present on any sample post metric-relabeling,
# the entire scrape will be treated as failed. 0 means no limit.
[ label_limit: <int> | default = 0 ]

# Limit on the length (in bytes) of each individual label name. If any label
# name in a scrape is longer than this number post metric-relabeling, the
# entire scrape will be treated as failed. Note that label names are UTF-8
# encoded, and characters can take up to 4 bytes. 0 means no limit.
[ label_name_length_limit: <int> | default = 0 ]

# Limit on the length (in bytes) of each individual label value. If any label
# value in a scrape is longer than this number post metric-relabeling, the
# entire scrape will be treated as failed. Note that label values are UTF-8
# encoded, and characters can take up to 4 bytes. 0 means no limit.
[ label_value_length_limit: <int> | default = 0 ]

# Limit per scrape config on number of unique targets that will be
# accepted. If more than this number of targets are present after target
# relabeling, Prometheus will mark the targets as failed without scraping them.
# 0 means no limit. This is an experimental feature, this behaviour could
# change in the future.
[ target_limit: <int> | default = 0 ]

# Limit per scrape config on the number of targets dropped by relabeling
# that will be kept in memory. 0 means no limit.
[ keep_dropped_targets: <int> | default = 0 ]

# Specifies the validation scheme for metric and label names. Either blank or
# "utf8" for full UTF-8 support, or "legacy" for letters, numbers, colons, and
# underscores.
[ metric_name_validation_scheme: <string> | default "utf8" ]

# Specifies the character escaping scheme that will be requested when scraping
# for metric and label names that do not conform to the legacy Prometheus
# character set. Available options are:
#   * `allow-utf-8`: Full UTF-8 support, no escaping needed.
#   * `underscores`: Escape all legacy-invalid characters to underscores.
#   * `dots`: Escapes dots to `_dot_`, underscores to `__`, and all other
#     legacy-invalid characters to underscores.
#   * `values`: Prepend the name with `U__` and replace all invalid
#     characters with their unicode value, surrounded by underscores. Single
#     underscores are replaced with double underscores.
#     e.g. "U__my_2e_dotted_2e_name".
# If this value is left blank, Prometheus will default to `allow-utf-8` if the
# validation scheme for the current scrape config is set to utf8, or
# `underscores` if the validation scheme is set to `legacy`. If neither this nor
# `metric_name_validation_scheme` is set, the global `metric_name_escaping_scheme`
# is used.
[ metric_name_escaping_scheme: <string> | default "allow-utf-8" ]

# Limit on total number of positive and negative buckets allowed in a single
# native histogram. The resolution of a histogram with more buckets will be
# reduced until the number of buckets is within the limit. If the limit cannot
# be reached, the scrape will fail.
# 0 means no limit.
[ native_histogram_bucket_limit: <int> | default = 0 ]

# Lower limit for the growth factor of one bucket to the next in each native
# histogram. The resolution of a histogram with a lower growth factor will be
# reduced as much as possible until it is within the limit.
# To set an upper limit for the schema (equivalent to "scale" in OTel's
# exponential histograms), use the following factor limits:
#
# +----------------------------+----------------------------+
# |        growth factor       | resulting schema AKA scale |
# +----------------------------+----------------------------+
# |          65536             |             -4             |
# +----------------------------+----------------------------+
# |            256             |             -3             |
# +----------------------------+----------------------------+
# |             16             |             -2             |
# +----------------------------+----------------------------+
# |              4             |             -1             |
# +----------------------------+----------------------------+
# |              2             |              0             |
# +----------------------------+----------------------------+
# |              1.4           |              1             |
# +----------------------------+----------------------------+
# |              1.1           |              2             |
# +----------------------------+----------------------------+
# |              1.09          |              3             |
# +----------------------------+----------------------------+
# |              1.04          |              4             |
# +----------------------------+----------------------------+
# |              1.02          |              5             |
# +----------------------------+----------------------------+
# |              1.01          |              6             |
# +----------------------------+----------------------------+
# |              1.005         |              7             |
# +----------------------------+----------------------------+
# |              1.002         |              8             |
# +----------------------------+----------------------------+
#
# 0 results in the smallest supported factor (which is currently ~1.0027 or
# schema 8, but might change in the future).
[ native_histogram_min_bucket_factor: <float> | default = 0 ]

# If true, native histograms exposed by a target are recognized during
# scraping and ingested as such. If false, any native parts of histograms
# are ignored and only the classic parts are recognized (possibly as
# a classic histogram with only the +Inf buckets if no explicit classic
# buckets are part of the histogram).
[ scrape_native_histograms: <boolean> | default = <global.scrape_native_histograms> ]

# Specifies whether to convert classic histograms into native histograms with
# custom buckets.
[ convert_classic_histograms_to_nhcb: <boolean> | default = <global.convert_classic_histograms_to_nhcb> ]

# Specifies whether to additionally scrape the classic parts of a histogram,
# even if it is also exposed with native parts or it is converted into a
# native histogram with custom buckets.
[ always_scrape_classic_histograms: <boolean> | default = <global.always_scrape_classic_histograms> ]

# See global configuration above for further explanations of how the last three
# options combine their effects.

# When enabled, Prometheus stores additional time series for this scrape job:
# scrape_timeout_seconds, scrape_sample_limit, and scrape_body_size_bytes.
# These metrics help monitor how close targets are to their configured limits.
# If not set, inherits the value from the global configuration.
[ extra_scrape_metrics: <boolean> | default = <global.extra_scrape_metrics> ]

```

여기서 `<job_name>`은 모든 스크레이프 설정에서 고유해야 합니다.

### `<http_config>`

`http_config`로 HTTP 요청을 설정할 수 있습니다.

```yaml
# Sets the `Authorization` header on every request with the
# configured username and password.
# username and username_file are mutually exclusive.
# password and password_file are mutually exclusive.
basic_auth:
  [ username: <string> ]
  [ username_file: <string> ]
  [ password: <secret> ]
  [ password_file: <string> ]

# Sets the `Authorization` header on every request with
# the configured credentials.
authorization:
  # Sets the authentication type of the request.
  [ type: <string> | default = Bearer ]
  # Sets the credentials of the request. It is mutually exclusive with
  # `credentials_file`.
  [ credentials: <secret> ]
  # Sets the credentials of the request with the credentials read from the
  # configured file. It is mutually exclusive with `credentials`.
  [ credentials_file: <filename> ]

# Optional OAuth 2.0 configuration.
# Cannot be used at the same time as basic_auth or authorization.
oauth2:
  [ <oauth2> ]

# Configure whether requests follow HTTP 3xx redirects.
[ follow_redirects: <boolean> | default = true ]

# Whether to enable HTTP2.
[ enable_http2: <boolean> | default = true ]

# Configures the request's TLS settings.
tls_config:
  [ <tls_config> ]

# Optional proxy URL.
[ proxy_url: <string> ]
# Comma-separated string that can contain IPs, CIDR notation, domain names
# that should be excluded from proxying. IP and domain names can
# contain port numbers.
[ no_proxy: <string> ]
# Use proxy URL indicated by environment variables (HTTP_PROXY, HTTPS_PROXY, NO_PROXY, and their lowercase versions)
[ proxy_from_environment: <boolean> | default = false ]
# Specifies headers to send to proxies during CONNECT requests.
[ proxy_connect_header:
  [ <string>: [<secret>, ...] ] ]

# Custom HTTP headers to be sent along with each request.
# Headers that are set by Prometheus itself can't be overwritten.
http_headers:
  # Header name.
  [ <string>:
    # Header values.
    [ values: [<string>, ...] ]
    # Headers values. Hidden in configuration page.
    [ secrets: [<secret>, ...] ]
    # Files to read header values from.
    [ files: [<string>, ...] ] ]
```

### `<tls_config>`

`tls_config`로 TLS 연결을 설정할 수 있습니다.

```yaml
# CA certificate to validate API server certificate with. At most one of ca and ca_file is allowed.
[ ca: <string> ]
[ ca_file: <filename> ]

# Certificate and key for client cert authentication to the server.
# At most one of cert and cert_file is allowed.
# At most one of key and key_file is allowed.
[ cert: <string> ]
[ cert_file: <filename> ]
[ key: <secret> ]
[ key_file: <filename> ]

# ServerName extension to indicate the name of the server.
# https://tools.ietf.org/html/rfc4366#section-3.1
[ server_name: <string> ]

# Disable validation of the server certificate.
[ insecure_skip_verify: <boolean> ]

# Minimum acceptable TLS version. Accepted values: TLS10 (TLS 1.0), TLS11 (TLS
# 1.1), TLS12 (TLS 1.2), TLS13 (TLS 1.3).
# If unset, Prometheus will use Go default minimum version, which is TLS 1.2.
# See MinVersion in https://pkg.go.dev/crypto/tls#Config.
[ min_version: <string> ]
# Maximum acceptable TLS version. Accepted values: TLS10 (TLS 1.0), TLS11 (TLS
# 1.1), TLS12 (TLS 1.2), TLS13 (TLS 1.3).
# If unset, Prometheus will use Go default maximum version, which is TLS 1.3.
# See MaxVersion in https://pkg.go.dev/crypto/tls#Config.
[ max_version: <string> ]
```

### `<oauth2>`

클라이언트 자격 증명 또는 비밀번호 승인 유형을 사용하는 OAuth 2.0 인증입니다. Prometheus는 주어진 클라이언트 액세스와 자격 증명으로 지정된 엔드포인트에서 액세스 토큰을 가져옵니다.

```yaml
client_id: <string>

# OAuth2 grant type to use. It can be one of
# "client_credentials" or "urn:ietf:params:oauth:grant-type:jwt-bearer" (RFC 7523).
# Default value is "client_credentials"
[ grant_type: <string> ]

# Client secret to provide to authorization server. Only used if
# GrantType is set empty or set to "client_credentials".
[ client_secret: <secret> ]

# Read the client secret from a file.
# It is mutually exclusive with `client_secret`.
[ client_secret_file: <filename> ]

# Secret key to sign JWT with. Only used if
# GrantType is set to "urn:ietf:params:oauth:grant-type:jwt-bearer".
[ client_certificate_key: <secret> ]

# Read the secret key from a file.
# It is mutually exclusive with `client_certificate_key`.
[ client_certificate_key_file: <filename> ]

# JWT kid value to include in the JWT header. Only used if
# GrantType is set to "urn:ietf:params:oauth:grant-type:jwt-bearer".
[ client_certificate_key_id: <string> ]

# Signature algorithm used to sign JWT token. Only used if
# GrantType is set to "urn:ietf:params:oauth:grant-type:jwt-bearer".
# Default value is RS256 and valid values RS256, RS384, RS512
[ signature_algorithm: <string> ]

# OAuth client identifier used when communicating with
# the configured OAuth provider. Default value is client_id. Only used if
# GrantType is set to "urn:ietf:params:oauth:grant-type:jwt-bearer".
[ iss: <string> ]

# Intended audience of the request. If empty, the value 
# of TokenURL is used as the intended audience. Only used if
# GrantType is set to "urn:ietf:params:oauth:grant-type:jwt-bearer".
[ audience: <string> ]

# Map of claims to be added to the JWT token. Only used if
# GrantType is set to "urn:ietf:params:oauth:grant-type:jwt-bearer".
claims:
  [ <string>: <string> ... ]

# Scopes for the token request.
scopes:
  [ - <string> ... ]

# The URL to fetch the token from.
token_url: <string>

# Optional parameters to append to the token URL.
# To set 'password' grant type, add it to params:
# endpoint_params:
#   grant_type: 'password'
#   username: 'username@example.com'
#   password: 'strongpassword'
endpoint_params:
  [ <string>: <string> ... ]

# Configures the token request's TLS settings.
tls_config:
  [ <tls_config> ]

# Optional proxy URL.
[ proxy_url: <string> ]
# Comma-separated string that can contain IPs, CIDR notation, domain names
# that should be excluded from proxying. IP and domain names can
# contain port numbers.
[ no_proxy: <string> ]
# Use proxy URL indicated by environment variables (HTTP_PROXY, HTTPS_PROXY, NO_PROXY, and their lowercase versions)
[ proxy_from_environment: <boolean> | default = false ]
# Specifies headers to send to proxies during CONNECT requests.
[ proxy_connect_header:
  [ <string>: [<secret>, ...] ] ]
```

### `<aws_sd_config>`

AWS SD 설정을 사용하면 AWS 서비스에서 스크레이프 타깃을 가져올 수 있습니다. 이는 `role` 매개변수를 통해 여러 AWS 서비스 유형을 지원하는 통합 서비스 디스커버리입니다.

타깃을 발견하도록 다음 `role` 유형 중 하나를 설정할 수 있습니다.

#### `ec2`

`ec2` 역할은 AWS EC2 인스턴스에서 타깃을 발견합니다. 기본적으로 프라이빗 IP 주소를 사용하지만, 레이블 재지정으로 퍼블릭 IP 주소로 바꿀 수 있습니다.

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위한 `ec2:DescribeInstances` 권한이 있어야 하며, 가용 영역 ID를 레이블로 사용하려면(아래 참고) 선택적으로 `ec2:DescribeAvailabilityZones` 권한이 있을 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_ec2_ami`: EC2 Amazon Machine Image
* `__meta_ec2_architecture`: 인스턴스의 아키텍처
* `__meta_ec2_availability_zone`: 인스턴스가 실행 중인 가용 영역
* `__meta_ec2_availability_zone_id`: 인스턴스가 실행 중인 [가용 영역 ID](https://docs.aws.amazon.com/ram/latest/userguide/working-with-az-ids.html)(`ec2:DescribeAvailabilityZones` 필요)
* `__meta_ec2_instance_id`: EC2 인스턴스 ID
* `__meta_ec2_instance_lifecycle`: EC2 인스턴스의 수명 주기. 'spot' 또는 'scheduled' 인스턴스에만 설정되고, 그 밖에는 없음
* `__meta_ec2_instance_state`: EC2 인스턴스의 상태
* `__meta_ec2_instance_type`: EC2 인스턴스의 유형
* `__meta_ec2_ipv6_addresses`: 인스턴스의 네트워크 인터페이스에 할당된 IPv6 주소의 쉼표로 구분된 목록(있는 경우)
* `__meta_ec2_owner_id`: EC2 인스턴스를 소유한 AWS 계정의 ID
* `__meta_ec2_platform`: 운영 체제 플랫폼. Windows 서버에서는 'windows'로 설정되고, 그 밖에는 없음
* `__meta_ec2_default_ipv6_address`: 첫 번째로 발견된 기본 IPv6 주소(있는 경우). 없으면 첫 번째 비기본 IPv6 주소(있는 경우)
* `__meta_ec2_primary_ipv6_addresses`: 인스턴스의 기본 IPv6 주소의 쉼표로 구분된 목록(있는 경우). 목록은 연결 순서에서 해당하는 각 네트워크 인터페이스의 위치에 따라 정렬됩니다.
* `__meta_ec2_primary_subnet_id`: 기본 네트워크 인터페이스의 서브넷 ID(사용 가능한 경우)
* `__meta_ec2_private_dns_name`: 인스턴스의 프라이빗 DNS 이름(사용 가능한 경우)
* `__meta_ec2_private_ip`: 인스턴스의 프라이빗 IP 주소(있는 경우)
* `__meta_ec2_public_dns_name`: 인스턴스의 퍼블릭 DNS 이름(사용 가능한 경우)
* `__meta_ec2_public_ip`: 인스턴스의 퍼블릭 IP 주소(사용 가능한 경우)
* `__meta_ec2_region`: 인스턴스의 리전
* `__meta_ec2_subnet_id`: 인스턴스가 실행 중인 서브넷 ID의 쉼표로 구분된 목록(사용 가능한 경우)
* `__meta_ec2_tag_<tagkey>`: 인스턴스의 각 태그 값
* `__meta_ec2_vpc_id`: 인스턴스가 실행 중인 VPC의 ID(사용 가능한 경우)

#### `lightsail`

`lightsail` 역할은 [AWS Lightsail](https://aws.amazon.com/lightsail/) 인스턴스에서 타깃을 발견합니다. 기본적으로 프라이빗 IP 주소를 사용하지만, 레이블 재지정으로 퍼블릭 IP 주소로 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_lightsail_availability_zone`: 인스턴스가 실행 중인 가용 영역
* `__meta_lightsail_blueprint_id`: Lightsail 블루프린트 ID
* `__meta_lightsail_bundle_id`: Lightsail 번들 ID
* `__meta_lightsail_instance_name`: Lightsail 인스턴스의 이름
* `__meta_lightsail_instance_state`: Lightsail 인스턴스의 상태
* `__meta_lightsail_instance_support_code`: Lightsail 인스턴스의 지원 코드
* `__meta_lightsail_ipv6_addresses`: 인스턴스의 네트워크 인터페이스에 할당된 IPv6 주소의 쉼표로 구분된 목록(있는 경우)
* `__meta_lightsail_private_ip`: 인스턴스의 프라이빗 IP 주소
* `__meta_lightsail_public_ip`: 인스턴스의 퍼블릭 IP 주소(사용 가능한 경우)
* `__meta_lightsail_region`: 인스턴스의 리전
* `__meta_lightsail_tag_<tagkey>`: 인스턴스의 각 태그 값

#### `ecs`

`ecs` 역할은 AWS ECS 컨테이너에서 타깃을 발견합니다.

ECS 서비스 디스커버리는 모든 ECS 네트워킹 모드를 지원합니다.

- **awsvpc 모드**(Fargate, 그리고 ENI가 있는 EC2): 태스크의 탄력적 네트워크 인터페이스에 있는 프라이빗 IP 주소를 사용합니다.
- **bridge 모드**(EC2): EC2 호스트 인스턴스의 프라이빗 IP 주소를 사용합니다.
- **host 모드**(EC2): EC2 호스트 인스턴스의 프라이빗 IP 주소를 사용합니다.

기본적으로 프라이빗 IP 주소를 사용하지만, 레이블 재지정으로 퍼블릭 IP 주소로 바꿀 수 있습니다.

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위해 다음 권한이 있어야 합니다.

- `ecs:ListClusters`
- `ecs:DescribeClusters`
- `ecs:ListServices`
- `ecs:DescribeServices`
- `ecs:ListTasks`
- `ecs:DescribeTasks`
- `ecs:DescribeContainerInstances` (EC2 시작 유형 태스크에 필요)
- `ec2:DescribeInstances` (EC2 시작 유형 태스크에 필요)
- `ec2:DescribeNetworkInterfaces` (awsvpc 모드 태스크의 퍼블릭 IP를 얻는 데 필요)

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_ecs_cluster`: ECS 클러스터의 이름
* `__meta_ecs_cluster_arn`: ECS 클러스터의 ARN
* `__meta_ecs_service`: ECS 서비스의 이름
* `__meta_ecs_service_arn`: ECS 서비스의 ARN
* `__meta_ecs_service_status`: ECS 서비스의 상태
* `__meta_ecs_task_group`: ECS 태스크 그룹(보통 service:service-name)
* `__meta_ecs_task_arn`: ECS 태스크의 ARN
* `__meta_ecs_task_definition`: ECS 태스크 정의의 ARN
* `__meta_ecs_ip_address`: 태스크의 프라이빗 IP 주소
* `__meta_ecs_launch_type`: 태스크의 시작 유형(EC2 또는 Fargate)
* `__meta_ecs_desired_status`: 태스크의 원하는 상태
* `__meta_ecs_last_status`: 태스크의 마지막으로 알려진 상태
* `__meta_ecs_health_status`: 태스크의 헬스 상태
* `__meta_ecs_platform_family`: 플랫폼 패밀리(예: Linux, Windows)
* `__meta_ecs_platform_version`: 플랫폼 버전
* `__meta_ecs_subnet_id`: 태스크가 실행 중인 서브넷 ID
* `__meta_ecs_availability_zone`: 태스크가 실행 중인 가용 영역
* `__meta_ecs_region`: AWS 리전
* `__meta_ecs_public_ip`: 퍼블릭 IP 주소(awsvpc 모드는 ENI에서, bridge/host 모드는 EC2 인스턴스에서)(사용 가능한 경우)
* `__meta_ecs_network_mode`: 태스크의 네트워크 모드(awsvpc 또는 bridge)
* `__meta_ecs_container_instance_arn`: 컨테이너 인스턴스의 ARN(EC2 시작 유형만)
* `__meta_ecs_ec2_instance_id`: EC2 인스턴스 ID(EC2 시작 유형만)
* `__meta_ecs_ec2_instance_type`: EC2 인스턴스 유형(EC2 시작 유형만)
* `__meta_ecs_ec2_instance_private_ip`: EC2 인스턴스의 프라이빗 IP 주소(EC2 시작 유형만)
* `__meta_ecs_ec2_instance_public_ip`: EC2 인스턴스의 퍼블릭 IP 주소(사용 가능한 경우)(EC2 시작 유형만)
* `__meta_ecs_tag_cluster_<tagkey>`: 태그 이름을 키로 하는 각 클러스터 태그 값
* `__meta_ecs_tag_service_<tagkey>`: 태그 이름을 키로 하는 각 서비스 태그 값
* `__meta_ecs_tag_task_<tagkey>`: 태그 이름을 키로 하는 각 태스크 태그 값
* `__meta_ecs_tag_ec2_<tagkey>`: 태그 이름을 키로 하는 각 EC2 인스턴스 태그 값(EC2 시작 유형만)

#### `msk`

`msk` 역할은 AWS MSK(Managed Streaming for Apache Kafka) 프로비저닝된 클러스터에서 타깃을 발견합니다.

**중요**: 이 서비스 디스커버리는 **프로비저닝된 클러스터**에서만 작동합니다. 서버리스 클러스터는 개별 브로커 노드를 노출하지 않으므로 지원되지 않습니다.

디스커버리에는 다음이 포함됩니다.

- **브로커 노드**: Kafka 브로커 인스턴스(ZooKeeper 기반 클러스터와 KRaft 기반 클러스터 모두 지원)
- **KRaft 컨트롤러 노드**: 컨트롤러 인스턴스(KRaft 기반 클러스터만)

참고: ZooKeeper 노드는 MSK API를 통해 발견할 수 없습니다. 모니터링을 위해 MSK는 다음을 제공합니다.

- **JMX Exporter**: 브로커 노드와 KRaft 컨트롤러 노드 모두에서 사용 가능(활성화된 경우)
- **Node Exporter**: 브로커 노드에서만 사용 가능(활성화된 경우)

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위해 다음 권한이 있어야 합니다.

- `kafka:DescribeClusterV2`
- `kafka:ListClustersV2`
- `kafka:ListNodes`

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_msk_cluster_name`: MSK 클러스터의 이름
* `__meta_msk_cluster_arn`: MSK 클러스터의 ARN
* `__meta_msk_cluster_state`: MSK 클러스터의 상태(예: ACTIVE, CREATING, DELETING)
* `__meta_msk_cluster_type`: MSK 클러스터의 유형(서버리스 클러스터는 건너뛰므로 항상 PROVISIONED)
* `__meta_msk_cluster_version`: MSK 클러스터의 현재 버전
* `__meta_msk_cluster_kafka_version`: 클러스터에서 실행 중인 Kafka 버전
* `__meta_msk_cluster_jmx_exporter_enabled`: 클러스터에서 JMX exporter가 활성화되어 있는지 여부. 클러스터에서 Open Monitoring이 활성화되지 않은 경우 이 레이블은 (`false`가 아니라) 없습니다.
* `__meta_msk_cluster_configuration_arn`: MSK 설정의 ARN. 클러스터가 사용자 정의 설정을 사용하지 않으면 이 레이블은 없습니다.
* `__meta_msk_cluster_configuration_revision`: MSK 설정의 리비전. 클러스터가 사용자 정의 설정을 사용하지 않으면 이 레이블은 없습니다.
* `__meta_msk_cluster_tag_<tagkey>`: 태그 이름을 키로 하는 각 클러스터 태그 값
* `__meta_msk_node_type`: 노드의 유형(BROKER 또는 CONTROLLER)
* `__meta_msk_node_arn`: 노드의 ARN
* `__meta_msk_node_added_time`: 노드가 클러스터에 추가된 시간
* `__meta_msk_node_instance_type`: 노드의 인스턴스 유형
* `__meta_msk_node_attached_eni`: 연결된 ENI의 ID
* `__meta_msk_broker_id`: 브로커 ID(브로커 노드만)
* `__meta_msk_broker_endpoint_index`: 브로커 엔드포인트의 인덱스(브로커 노드만)
* `__meta_msk_broker_client_subnet`: 브로커의 클라이언트 서브넷(브로커 노드만)
* `__meta_msk_broker_client_vpc_ip`: 브로커의 VPC IP 주소(브로커 노드만)
* `__meta_msk_broker_node_exporter_enabled`: 브로커에서 node exporter가 활성화되어 있는지 여부(브로커 노드만). 클러스터에서 Open Monitoring이 활성화되지 않은 경우 이 레이블은 (`false`가 아니라) 없습니다.
* `__meta_msk_controller_endpoint_index`: 컨트롤러 엔드포인트의 인덱스(컨트롤러 노드만)

#### `elasticache`

`elasticache` 역할은 AWS ElastiCache의 서버리스 캐시와 캐시 클러스터 모두에서 타깃을 발견합니다.

**중요**: 캐시 클러스터의 경우 캐시 노드마다 타깃이 하나씩 만들어집니다. 각 타깃에는 클러스터 수준 레이블(ARN, 상태, 태그 등)과 노드별 레이블(노드 ID, 엔드포인트, 가용 영역 등)이 포함됩니다. `__address__` 레이블은 개별 노드의 엔드포인트 주소와 포트로 설정됩니다.

서버리스 캐시의 경우 서버리스 캐시마다 타깃이 하나씩 만들어지며, `__address__` 레이블은 서버리스 캐시 엔드포인트로 설정됩니다.

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위해 다음 권한이 있어야 합니다.

- `elasticache:DescribeServerlessCaches`
- `elasticache:DescribeCacheClusters`
- `elasticache:ListTagsForResource`

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

**공통 레이블(모든 타깃에서 사용 가능):**

* `__meta_elasticache_deployment_option`: 배포 옵션. 서버리스 캐시는 `serverless`, 캐시 클러스터 노드는 `node`

**서버리스 캐시 레이블:**

* `__meta_elasticache_serverless_cache_arn`: 서버리스 캐시의 ARN
* `__meta_elasticache_serverless_cache_name`: 서버리스 캐시의 이름
* `__meta_elasticache_serverless_cache_status`: 서버리스 캐시의 상태
* `__meta_elasticache_serverless_cache_engine`: 캐시 엔진(redis 또는 valkey)
* `__meta_elasticache_serverless_cache_full_engine_version`: 전체 엔진 버전
* `__meta_elasticache_serverless_cache_major_engine_version`: 주 엔진 버전
* `__meta_elasticache_serverless_cache_description`: 서버리스 캐시의 설명
* `__meta_elasticache_serverless_cache_create_time`: RFC3339 형식의 생성 시간
* `__meta_elasticache_serverless_cache_snapshot_retention_limit`: 일 단위 스냅샷 보존 한도
* `__meta_elasticache_serverless_cache_daily_snapshot_time`: 일일 스냅샷 시간
* `__meta_elasticache_serverless_cache_user_group_id`: 사용자 그룹 ID
* `__meta_elasticache_serverless_cache_kms_key_id`: 저장 시 암호화를 위한 KMS 키 ID
* `__meta_elasticache_serverless_cache_endpoint_address`: 엔드포인트 주소
* `__meta_elasticache_serverless_cache_endpoint_port`: 엔드포인트 포트
* `__meta_elasticache_serverless_cache_reader_endpoint_address`: 리더 엔드포인트 주소
* `__meta_elasticache_serverless_cache_reader_endpoint_port`: 리더 엔드포인트 포트
* `__meta_elasticache_serverless_cache_security_group_id_<index>`: 보안 그룹 ID(인덱스별)
* `__meta_elasticache_serverless_cache_subnet_id_<index>`: 서브넷 ID(인덱스별)
* `__meta_elasticache_serverless_cache_cache_usage_limit_data_storage_maximum`: 지정된 단위의 최대 데이터 저장량
* `__meta_elasticache_serverless_cache_cache_usage_limit_data_storage_minimum`: 지정된 단위의 최소 데이터 저장량
* `__meta_elasticache_serverless_cache_cache_usage_limit_data_storage_unit`: 데이터 저장량의 단위(예: GB)
* `__meta_elasticache_serverless_cache_cache_usage_limit_ecpu_per_second_maximum`: 초당 최대 ECPU
* `__meta_elasticache_serverless_cache_cache_usage_limit_ecpu_per_second_minimum`: 초당 최소 ECPU
* `__meta_elasticache_serverless_cache_tag_<tagkey>`: 태그 이름을 키로 하는 각 서버리스 캐시 태그 값

**캐시 클러스터 레이블:**

* `__meta_elasticache_cache_cluster_arn`: 캐시 클러스터의 ARN
* `__meta_elasticache_cache_cluster_cache_cluster_id`: 캐시 클러스터 ID
* `__meta_elasticache_cache_cluster_cache_cluster_status`: 캐시 클러스터의 상태
* `__meta_elasticache_cache_cluster_engine`: 캐시 엔진(redis 또는 memcached)
* `__meta_elasticache_cache_cluster_engine_version`: 엔진 버전
* `__meta_elasticache_cache_cluster_cache_node_type`: 캐시 노드 유형(예: cache.t3.micro)
* `__meta_elasticache_cache_cluster_num_cache_nodes`: 캐시 노드 수
* `__meta_elasticache_cache_cluster_cache_cluster_create_time`: RFC3339 형식의 생성 시간
* `__meta_elasticache_cache_cluster_at_rest_encryption_enabled`: 저장 시 암호화가 활성화되어 있는지 여부
* `__meta_elasticache_cache_cluster_transit_encryption_enabled`: 전송 중 암호화가 활성화되어 있는지 여부
* `__meta_elasticache_cache_cluster_transit_encryption_mode`: 전송 중 암호화 모드
* `__meta_elasticache_cache_cluster_auth_token_enabled`: 인증 토큰이 활성화되어 있는지 여부
* `__meta_elasticache_cache_cluster_auth_token_last_modified`: 인증 토큰의 마지막 수정 시간
* `__meta_elasticache_cache_cluster_auto_minor_version_upgrade`: 자동 부 버전 업그레이드가 활성화되어 있는지 여부
* `__meta_elasticache_cache_cluster_cache_parameter_group`: 캐시 매개변수 그룹 이름
* `__meta_elasticache_cache_cluster_cache_subnet_group_name`: 캐시 서브넷 그룹 이름
* `__meta_elasticache_cache_cluster_client_download_landing_page`: 클라이언트 다운로드 랜딩 페이지 URL
* `__meta_elasticache_cache_cluster_ip_discovery`: IP 디스커버리 모드(ipv4 또는 ipv6)
* `__meta_elasticache_cache_cluster_network_type`: 네트워크 유형(ipv4, ipv6 또는 dual_stack)
* `__meta_elasticache_cache_cluster_preferred_availability_zone`: 선호 가용 영역
* `__meta_elasticache_cache_cluster_preferred_maintenance_window`: 선호 유지 관리 기간
* `__meta_elasticache_cache_cluster_preferred_outpost_arn`: 선호 Outpost ARN
* `__meta_elasticache_cache_cluster_replication_group_id`: 복제 그룹 ID(복제 그룹의 일부인 Redis 클러스터의 경우)
* `__meta_elasticache_cache_cluster_replication_group_log_delivery_enabled`: 복제 그룹에 로그 전송이 활성화되어 있는지 여부
* `__meta_elasticache_cache_cluster_snapshot_retention_limit`: 일 단위 스냅샷 보존 한도
* `__meta_elasticache_cache_cluster_snapshot_window`: 일일 스냅샷 기간
* `__meta_elasticache_cache_cluster_configuration_endpoint_address`: 설정 엔드포인트 주소(클러스터 모드가 활성화된 경우만)
* `__meta_elasticache_cache_cluster_configuration_endpoint_port`: 설정 엔드포인트 포트(클러스터 모드가 활성화된 경우만)
* `__meta_elasticache_cache_cluster_notification_topic_arn`: 알림용 SNS 토픽 ARN
* `__meta_elasticache_cache_cluster_notification_topic_status`: SNS 토픽 상태
* `__meta_elasticache_cache_cluster_log_delivery_configuration_destination_type_<index>`: 로그 전송 대상 유형(cloudwatch-logs 또는 kinesis-firehose)
* `__meta_elasticache_cache_cluster_log_delivery_configuration_log_format_<index>`: 로그 형식(text 또는 json)
* `__meta_elasticache_cache_cluster_log_delivery_configuration_log_type_<index>`: 로그 유형(slow-log 또는 engine-log)
* `__meta_elasticache_cache_cluster_log_delivery_configuration_status_<index>`: 로그 전송 상태
* `__meta_elasticache_cache_cluster_log_delivery_configuration_message_<index>`: 로그 전송 메시지
* `__meta_elasticache_cache_cluster_log_delivery_configuration_log_group_<index>`: CloudWatch 로그 그룹 이름(cloudwatch-logs 대상만)
* `__meta_elasticache_cache_cluster_log_delivery_configuration_delivery_stream_<index>`: Kinesis Firehose 전송 스트림 이름(kinesis-firehose 대상만)
* `__meta_elasticache_cache_cluster_pending_modified_values_auth_token_status`: 대기 중인 인증 토큰 상태
* `__meta_elasticache_cache_cluster_pending_modified_values_cache_node_type`: 대기 중인 캐시 노드 유형 변경
* `__meta_elasticache_cache_cluster_pending_modified_values_engine_version`: 대기 중인 엔진 버전 업그레이드
* `__meta_elasticache_cache_cluster_pending_modified_values_num_cache_nodes`: 대기 중인 캐시 노드 수
* `__meta_elasticache_cache_cluster_pending_modified_values_transit_encryption_enabled`: 대기 중인 전송 중 암호화 상태
* `__meta_elasticache_cache_cluster_pending_modified_values_transit_encryption_mode`: 대기 중인 전송 중 암호화 모드
* `__meta_elasticache_cache_cluster_pending_modified_values_cache_node_ids_to_remove`: 제거할 캐시 노드 ID의 쉼표로 구분된 목록
* `__meta_elasticache_cache_cluster_security_group_membership_id_<index>`: 보안 그룹 ID(인덱스별)
* `__meta_elasticache_cache_cluster_security_group_membership_status_<index>`: 보안 그룹 상태(인덱스별)
* `__meta_elasticache_cache_cluster_node_id`: 캐시 노드 ID
* `__meta_elasticache_cache_cluster_node_status`: 캐시 노드 상태
* `__meta_elasticache_cache_cluster_node_create_time`: RFC3339 형식의 캐시 노드 생성 시간
* `__meta_elasticache_cache_cluster_node_availability_zone`: 캐시 노드 가용 영역
* `__meta_elasticache_cache_cluster_node_customer_outpost_arn`: 캐시 노드 Outpost ARN
* `__meta_elasticache_cache_cluster_node_source_cache_node_id`: 복제를 위한 원본 캐시 노드 ID
* `__meta_elasticache_cache_cluster_node_parameter_group_status`: 매개변수 그룹 상태
* `__meta_elasticache_cache_cluster_node_endpoint_address`: 캐시 노드 엔드포인트 주소
* `__meta_elasticache_cache_cluster_node_endpoint_port`: 캐시 노드 엔드포인트 포트
* `__meta_elasticache_cache_cluster_tag_<tagkey>`: 태그 이름을 키로 하는 각 캐시 클러스터 태그 값

#### `rds`

`rds` 역할은 클러스터 안의 [AWS RDS](https://aws.amazon.com/rds/) 데이터베이스 인스턴스에서 타깃을 발견합니다. 지정된 클러스터 안의 DB 인스턴스마다 타깃이 하나씩 만들어집니다. 기본적으로 각 인스턴스의 엔드포인트 주소와 포트를 사용합니다.

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위한 `rds:DescribeDBClusters`와 `rds:DescribeDBInstances` 권한이 있어야 합니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

**클러스터 레이블:**

* `__meta_rds_cluster_activity_stream_kinesis_stream_name`: 데이터베이스 활동 스트림에 사용되는 Amazon Kinesis 데이터 스트림의 이름
* `__meta_rds_cluster_activity_stream_kms_key_id`: 데이터베이스 활동 스트림을 암호화하는 데 사용되는 AWS KMS 키 식별자
* `__meta_rds_cluster_activity_stream_mode`: 데이터베이스 활동 스트림의 모드(sync 또는 async)
* `__meta_rds_cluster_activity_stream_status`: 데이터베이스 활동 스트림의 상태
* `__meta_rds_cluster_allocated_storage`: 기비바이트(GiB) 단위의 할당된 스토리지 크기
* `__meta_rds_cluster_arn`: DB 클러스터의 Amazon 리소스 이름(ARN)
* `__meta_rds_cluster_auto_minor_version_upgrade`: 자동 부 버전 업그레이드가 활성화되어 있는지 여부
* `__meta_rds_cluster_automatic_restart_time`: 중지된 클러스터가 자동으로 다시 시작될 시간
* `__meta_rds_cluster_aws_backup_recovery_point_arn`: AWS Backup에 있는 복구 시점의 ARN
* `__meta_rds_cluster_backtrack_consumed_change_records`: 되감기(backtrack)를 위해 저장된 변경 레코드 수
* `__meta_rds_cluster_backtrack_window`: 시간 단위의 목표 되감기 기간
* `__meta_rds_cluster_backup_retention_period`: 자동 백업이 보존되는 일수
* `__meta_rds_cluster_capacity`: Aurora Serverless DB 클러스터의 현재 용량
* `__meta_rds_cluster_character_set_name`: 문자 집합의 이름
* `__meta_rds_cluster_clone_group_id`: 복제본(clone) 그룹의 ID
* `__meta_rds_cluster_cluster_create_time`: DB 클러스터가 생성된 시간
* `__meta_rds_cluster_cluster_scalability_type`: 클러스터의 확장성 유형
* `__meta_rds_cluster_copy_tags_to_snapshot`: 클러스터에서 스냅샷으로 태그가 복사되는지 여부
* `__meta_rds_cluster_cross_account_clone`: DB 클러스터가 교차 계정 복제본인지 여부
* `__meta_rds_cluster_database_insights_mode`: Database Insights의 모드
* `__meta_rds_cluster_database_name`: 데이터베이스 이름
* `__meta_rds_cluster_db_system_id`: Oracle 시스템 ID(Oracle SID)
* `__meta_rds_cluster_deletion_protection`: 삭제 방지가 활성화되어 있는지 여부
* `__meta_rds_cluster_earliest_backtrack_time`: 되감기로 데이터베이스를 복원할 수 있는 가장 이른 시간
* `__meta_rds_cluster_earliest_restorable_time`: 데이터베이스를 복원할 수 있는 가장 이른 시간
* `__meta_rds_cluster_endpoint`: DB 클러스터의 엔드포인트
* `__meta_rds_cluster_engine_lifecycle_support`: 엔진 수명 주기 지원 값
* `__meta_rds_cluster_engine_mode`: 클러스터의 엔진 모드(provisioned, serverless 등)
* `__meta_rds_cluster_engine_version`: 데이터베이스 엔진의 버전
* `__meta_rds_cluster_engine`: DB 클러스터의 데이터베이스 엔진
* `__meta_rds_cluster_global_cluster_identifier`: 글로벌 클러스터의 식별자
* `__meta_rds_cluster_global_write_forwarding_requested`: 글로벌 쓰기 전달이 요청되었는지 여부
* `__meta_rds_cluster_global_write_forwarding_status`: 글로벌 쓰기 전달의 상태
* `__meta_rds_cluster_hosted_zone_id`: Route 53 호스팅 영역 ID
* `__meta_rds_cluster_http_endpoint_enabled`: HTTP 엔드포인트가 활성화되어 있는지 여부
* `__meta_rds_cluster_iam_database_authentication_enabled`: DB 클러스터에 IAM 데이터베이스 인증이 활성화되어 있는지 여부
* `__meta_rds_cluster_identifier`: DB 클러스터의 식별자
* `__meta_rds_cluster_instance_class`: DB 클러스터의 컴퓨팅 및 메모리 용량 클래스
* `__meta_rds_cluster_io_optimized_next_allowed_modification_time`: 다음 IO 최적화 설정 변경이 허용되는 시간
* `__meta_rds_cluster_iops`: 프로비저닝된 IOPS(초당 I/O 작업 수) 값
* `__meta_rds_cluster_kms_key_id`: 암호화된 클러스터의 AWS KMS 키 식별자
* `__meta_rds_cluster_latest_restorable_time`: 데이터베이스를 복원할 수 있는 가장 최근 시간
* `__meta_rds_cluster_local_write_forwarding_status`: 로컬 쓰기 전달의 상태
* `__meta_rds_cluster_master_username`: 마스터 사용자 이름
* `__meta_rds_cluster_monitoring_interval`: 향상된 모니터링 메트릭 수집 사이의 초 단위 간격
* `__meta_rds_cluster_monitoring_role_arn`: RDS가 향상된 모니터링 메트릭을 CloudWatch로 보낼 수 있게 허용하는 IAM 역할의 ARN
* `__meta_rds_cluster_multi_az`: DB 클러스터가 다중 AZ인지 여부
* `__meta_rds_cluster_network_type`: 네트워크 유형(IPV4 또는 DUAL)
* `__meta_rds_cluster_parameter_group`: DB 클러스터 매개변수 그룹의 이름
* `__meta_rds_cluster_percent_progress`: DB 클러스터 작업의 진행률(퍼센트)
* `__meta_rds_cluster_performance_insights_enabled`: Performance Insights가 활성화되어 있는지 여부
* `__meta_rds_cluster_performance_insights_kms_key_id`: Performance Insights 데이터를 암호화하기 위한 AWS KMS 키 식별자
* `__meta_rds_cluster_performance_insights_retention_period`: Performance Insights 데이터의 보존 기간
* `__meta_rds_cluster_port`: DB 클러스터가 수신 대기하는 포트
* `__meta_rds_cluster_preferred_backup_window`: 자동 백업이 생성되는 일일 시간 범위
* `__meta_rds_cluster_preferred_maintenance_window`: 시스템 유지 관리가 이루어질 수 있는 주간 시간 범위
* `__meta_rds_cluster_publicly_accessible`: DB 클러스터에 공개적으로 접근할 수 있는지 여부
* `__meta_rds_cluster_reader_endpoint`: DB 클러스터의 리더 엔드포인트
* `__meta_rds_cluster_replication_source_identifier`: 이 클러스터가 읽기 전용 복제본인 경우 원본 DB 클러스터의 식별자
* `__meta_rds_cluster_resource_id`: DB 클러스터의 AWS 리전 내에서 고유하고 변경할 수 없는 식별자
* `__meta_rds_cluster_serverless_v2_platform_version`: Aurora Serverless v2 DB 클러스터의 플랫폼 버전
* `__meta_rds_cluster_status`: DB 클러스터의 상태
* `__meta_rds_cluster_storage_encrypted`: DB 클러스터의 스토리지가 암호화되어 있는지 여부
* `__meta_rds_cluster_storage_encryption_type`: 스토리지 암호화 유형
* `__meta_rds_cluster_storage_throughput`: MiBps 단위의 스토리지 처리량
* `__meta_rds_cluster_storage_type`: 스토리지 유형
* `__meta_rds_cluster_subnet_group`: DB 클러스터와 연결된 서브넷 그룹의 이름
* `__meta_rds_cluster_tag_<tagkey>`: DB 클러스터의 각 태그 값
* `__meta_rds_cluster_upgrade_rollout_order`: 업그레이드 롤아웃 순서

**인스턴스 레이블:**

* `__meta_rds_instance_activity_stream_engine_native_audit_fields_included`: 엔진 고유의 감사 필드가 데이터베이스 활동 스트림에 포함되는지 여부
* `__meta_rds_instance_activity_stream_kinesis_stream_name`: 데이터베이스 활동 스트림에 사용되는 Amazon Kinesis 데이터 스트림의 이름
* `__meta_rds_instance_activity_stream_kms_key_id`: 데이터베이스 활동 스트림을 암호화하는 데 사용되는 AWS KMS 키 식별자
* `__meta_rds_instance_activity_stream_mode`: 데이터베이스 활동 스트림의 모드(sync 또는 async)
* `__meta_rds_instance_activity_stream_policy_status`: 데이터베이스 활동 스트림의 정책 상태
* `__meta_rds_instance_activity_stream_status`: 데이터베이스 활동 스트림의 상태
* `__meta_rds_instance_allocated_storage`: 기비바이트(GiB) 단위의 할당된 스토리지 크기
* `__meta_rds_instance_arn`: DB 인스턴스의 Amazon 리소스 이름(ARN)
* `__meta_rds_instance_auto_minor_version_upgrade`: 자동 부 버전 업그레이드가 활성화되어 있는지 여부
* `__meta_rds_instance_automatic_restart_time`: 중지된 인스턴스가 자동으로 다시 시작될 시간
* `__meta_rds_instance_automation_mode`: 인스턴스의 자동화 모드
* `__meta_rds_instance_availability_zone`: DB 인스턴스의 가용 영역
* `__meta_rds_instance_aws_backup_recovery_point_arn`: AWS Backup에 있는 복구 시점의 ARN
* `__meta_rds_instance_backup_retention_period`: 자동 백업이 보존되는 일수
* `__meta_rds_instance_backup_target`: 백업 대상(region 또는 outposts)
* `__meta_rds_instance_ca_certificate_identifier`: DB 인스턴스용 CA 인증서의 식별자
* `__meta_rds_instance_character_set_name`: 문자 집합의 이름
* `__meta_rds_instance_class`: DB 인스턴스의 컴퓨팅 및 메모리 용량 클래스
* `__meta_rds_instance_copy_tags_to_snapshot`: 인스턴스에서 스냅샷으로 태그가 복사되는지 여부
* `__meta_rds_instance_custom_iam_instance_profile`: 기반 Amazon EC2 인스턴스와 연결된 인스턴스 프로파일
* `__meta_rds_instance_customer_owned_ip_enabled`: 고객 소유 IP 주소(CoIP)가 활성화되어 있는지 여부
* `__meta_rds_instance_database_insights_mode`: Database Insights의 모드
* `__meta_rds_instance_db_cluster_identifier`: 이 인스턴스가 속한 DB 클러스터의 식별자
* `__meta_rds_instance_db_name`: 데이터베이스 이름
* `__meta_rds_instance_db_system_id`: Oracle 시스템 ID(Oracle SID)
* `__meta_rds_instance_dedicated_log_volume`: DB 인스턴스에 전용 로그 볼륨이 있는지 여부
* `__meta_rds_instance_deletion_protection`: 삭제 방지가 활성화되어 있는지 여부
* `__meta_rds_instance_endpoint_address`: DB 인스턴스의 DNS 주소
* `__meta_rds_instance_endpoint_hosted_zone_id`: 엔드포인트의 Route 53 호스팅 영역 ID
* `__meta_rds_instance_endpoint_port`: DB 인스턴스가 수신 대기하는 포트
* `__meta_rds_instance_engine_lifecycle_support`: 엔진 수명 주기 지원 값
* `__meta_rds_instance_engine_version`: 데이터베이스 엔진의 버전
* `__meta_rds_instance_engine`: DB 인스턴스가 사용하는 데이터베이스 엔진
* `__meta_rds_instance_enhanced_monitoring_resource_arn`: 향상된 모니터링을 위한 Amazon CloudWatch Logs 로그 스트림의 ARN
* `__meta_rds_instance_iam_database_authentication_enabled`: IAM 데이터베이스 인증이 활성화되어 있는지 여부
* `__meta_rds_instance_identifier`: DB 인스턴스의 식별자
* `__meta_rds_instance_instance_create_time`: DB 인스턴스가 생성된 시간
* `__meta_rds_instance_iops`: 프로비저닝된 IOPS(초당 I/O 작업 수) 값
* `__meta_rds_instance_is_cluster_writer`: 인스턴스가 클러스터 라이터인지 여부(true/false)
* `__meta_rds_instance_is_storage_config_upgrade_available`: 스토리지 설정 업그레이드를 사용할 수 있는지 여부
* `__meta_rds_instance_kms_key_id`: 암호화된 인스턴스의 AWS KMS 키 식별자
* `__meta_rds_instance_latest_restorable_time`: 데이터베이스를 복원할 수 있는 가장 최근 시간
* `__meta_rds_instance_license_model`: 라이선스 모델 정보
* `__meta_rds_instance_listener_endpoint_address`: 리스너 엔드포인트의 DNS 주소
* `__meta_rds_instance_listener_endpoint_hosted_zone_id`: 리스너 엔드포인트의 Route 53 호스팅 영역 ID
* `__meta_rds_instance_listener_endpoint_port`: 리스너 엔드포인트가 수신 대기하는 포트
* `__meta_rds_instance_master_username`: 마스터 사용자 이름
* `__meta_rds_instance_max_allocated_storage`: 스토리지를 자동으로 확장할 수 있는 기비바이트 단위의 상한
* `__meta_rds_instance_monitoring_interval`: 향상된 모니터링 메트릭 수집 사이의 초 단위 간격
* `__meta_rds_instance_monitoring_role_arn`: RDS가 향상된 모니터링 메트릭을 CloudWatch로 보낼 수 있게 허용하는 IAM 역할의 ARN
* `__meta_rds_instance_multi_az`: DB 인스턴스가 다중 AZ 배포인지 여부
* `__meta_rds_instance_multi_tenant`: 인스턴스가 다중 테넌트 구성인지 여부
* `__meta_rds_instance_nchar_character_set_name`: 국가별 문자 집합 이름
* `__meta_rds_instance_network_type`: 네트워크 유형(IPV4 또는 DUAL)
* `__meta_rds_instance_percent_progress`: DB 인스턴스 작업의 진행률(퍼센트)
* `__meta_rds_instance_performance_insights_enabled`: Performance Insights가 활성화되어 있는지 여부
* `__meta_rds_instance_performance_insights_kms_key_id`: Performance Insights 데이터를 암호화하기 위한 AWS KMS 키 식별자
* `__meta_rds_instance_performance_insights_retention_period`: Performance Insights 데이터의 보존 기간
* `__meta_rds_instance_port`: DB 인스턴스가 수신 대기하는 포트
* `__meta_rds_instance_preferred_backup_window`: 자동 백업이 생성되는 일일 시간 범위
* `__meta_rds_instance_preferred_maintenance_window`: 시스템 유지 관리가 이루어질 수 있는 주간 시간 범위
* `__meta_rds_instance_promotion_tier`: 장애가 발생한 뒤 Aurora 복제본이 기본 인스턴스로 승격되는 순서
* `__meta_rds_instance_publicly_accessible`: DB 인스턴스에 공개적으로 접근할 수 있는지 여부
* `__meta_rds_instance_read_replica_source_db_cluster_identifier`: 이 인스턴스가 읽기 전용 복제본인 경우 원본 DB 클러스터의 식별자
* `__meta_rds_instance_read_replica_source_db_instance_identifier`: 이 인스턴스가 읽기 전용 복제본인 경우 원본 DB 인스턴스의 식별자
* `__meta_rds_instance_replica_mode`: 복제본 모드(open-read-only 또는 mounted)
* `__meta_rds_instance_resource_id`: DB 인스턴스의 AWS 리전 내에서 고유하고 변경할 수 없는 식별자
* `__meta_rds_instance_resume_full_automation_mode_time`: DB 인스턴스가 완전 자동화를 재개할 시간
* `__meta_rds_instance_secondary_availability_zone`: 다중 AZ 인스턴스의 보조 가용 영역
* `__meta_rds_instance_status`: DB 인스턴스의 상태
* `__meta_rds_instance_storage_encrypted`: DB 인스턴스의 스토리지가 암호화되어 있는지 여부
* `__meta_rds_instance_storage_encryption_type`: 스토리지 암호화 유형
* `__meta_rds_instance_storage_throughput`: MiBps 단위의 스토리지 처리량
* `__meta_rds_instance_storage_type`: 스토리지 유형
* `__meta_rds_instance_storage_volume_status`: 스토리지 볼륨의 상태
* `__meta_rds_instance_subnet_group`: DB 인스턴스와 연결된 서브넷 그룹의 이름
* `__meta_rds_instance_tag_<tagkey>`: DB 인스턴스의 각 태그 값
* `__meta_rds_instance_tde_credential_arn`: TDE 암호화 키의 ARN
* `__meta_rds_instance_timezone`: DB 인스턴스의 시간대
* `__meta_rds_instance_upgrade_rollout_order`: 업그레이드 롤아웃 순서

#### `mq`

`mq` 역할은 ActiveMQ와 RabbitMQ 엔진 모두에 대해 [AWS MQ](https://aws.amazon.com/amazon-mq/) 브로커에서 타깃을 발견합니다. 브로커의 인스턴스가 노출하는 `https` 엔드포인트마다 타깃이 하나씩 만들어집니다.

**중요**: [RabbitMQ 4.2+ 브로커만 Prometheus 메트릭을 지원합니다](https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/rabbitmq-prometheus-metrics.html). ActiveMQ 브로커는 지원하지 않습니다.

**중요**: 인스턴스가 `https` 엔드포인트에 매핑되는 방식은 배포 모드에 따라 다릅니다.

* `SINGLE_INSTANCE`와 `ACTIVE_STANDBY_MULTI_AZ`(ActiveMQ) 브로커는 노드마다 브로커 인스턴스를 하나씩 보고하며, 각각 자체 호스트와 하나의 `https` 엔드포인트를 가지므로 노드마다 타깃이 하나씩 만들어집니다. API는 현재 어떤 인스턴스가 활성인지 알려 주지 않으므로 `ACTIVE_STANDBY_MULTI_AZ` 모드에서는 활성 인스턴스와 대기 인스턴스가 모두 타깃으로 발견됩니다. 둘 다 성공적으로 스크레이프되지 않습니다(위 참고).
* `SINGLE_INSTANCE`와 `CLUSTER_MULTI_AZ`(RabbitMQ) 브로커는 모든 노드를 하나 이상의 `https` 엔드포인트(같은 호스트, 서로 다른 포트, 노드마다 하나)를 가진 단일 브로커 인스턴스로 보고하므로, 여전히 노드마다 타깃이 하나씩 만들어집니다. RabbitMQ 브로커는 이 API를 통해 노드별 IP 주소나 식별자를 노출하지 않으므로 이 타깃들에는 `__meta_mq_broker_instance_ip_address`가 없고, 노드는 엔드포인트/포트로만 구분할 수 있습니다.

실행 중인 인스턴스가 없는 브로커(예: 아직 생성 중인 경우)에서는 타깃이 나오지 않습니다.

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위해 다음 권한이 있어야 합니다.

- `mq:ListBrokers`
- `mq:DescribeBroker`

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

**브로커 레이블(브로커의 모든 타깃에 공통):**

* `__meta_mq_authentication_strategy`: 브로커가 사용하는 인증 전략
* `__meta_mq_auto_minor_version_upgrade`: 자동 부 버전 업그레이드가 활성화되어 있는지 여부
* `__meta_mq_broker_arn`: 브로커의 ARN
* `__meta_mq_broker_id`: 브로커의 ID
* `__meta_mq_broker_name`: 브로커의 이름
* `__meta_mq_broker_state`: 브로커의 상태(예: RUNNING, CREATION_IN_PROGRESS, REBOOT_IN_PROGRESS)
* `__meta_mq_configurations_current_id`: 브로커의 현재 설정 ID
* `__meta_mq_configurations_current_revision`: 브로커의 현재 설정 리비전
* `__meta_mq_created`: RFC3339 형식의 브로커 생성 시간
* `__meta_mq_data_replication_mode`: 브로커의 데이터 복제 모드(NONE 또는 CRDR)
* `__meta_mq_data_replication_metadata_data_replication_role`: 브로커의 복제 역할(데이터 복제 배포만)
* `__meta_mq_data_replication_metadata_data_replication_counterpart_broker_id`: 복제 상대방의 브로커 ID(데이터 복제 배포만)
* `__meta_mq_data_replication_metadata_data_replication_counterpart_region`: 복제 상대방의 리전(데이터 복제 배포만)
* `__meta_mq_deployment_mode`: 브로커의 배포 모드(예: SINGLE_INSTANCE, ACTIVE_STANDBY_MULTI_AZ, CLUSTER_MULTI_AZ)
* `__meta_mq_encryption_options_use_aws_owned_key`: 브로커가 AWS 소유 암호화 키를 사용하는지 여부
* `__meta_mq_encryption_options_kms_key_id`: 암호화에 사용되는 고객 관리형 KMS 키의 ID(있는 경우)
* `__meta_mq_engine_type`: 브로커 엔진(ACTIVEMQ 또는 RABBITMQ)
* `__meta_mq_engine_version`: 브로커 엔진 버전
* `__meta_mq_host_instance_type`: 브로커의 인스턴스 유형(예: mq.m5.large)
* `__meta_mq_ldap_server_metadata_hosts`: 인증에 사용되는 LDAP 서버 호스트의 쉼표로 구분된 목록(설정된 경우)
* `__meta_mq_ldap_server_metadata_role_base`: LDAP 역할 기본 DN(설정된 경우)
* `__meta_mq_ldap_server_metadata_role_search_matching`: LDAP 역할 검색 필터(설정된 경우)
* `__meta_mq_ldap_server_metadata_role_search_subtree`: LDAP 역할 검색이 재귀적인지 여부(설정된 경우)
* `__meta_mq_ldap_server_metadata_role_name`: LDAP 역할 이름 어트리뷰트(설정된 경우)
* `__meta_mq_ldap_server_metadata_service_account_username`: LDAP 서비스 계정 사용자 이름(설정된 경우)
* `__meta_mq_ldap_server_metadata_user_base`: LDAP 사용자 기본 DN(설정된 경우)
* `__meta_mq_ldap_server_metadata_user_role_name`: LDAP 사용자 역할 이름 어트리뷰트(설정된 경우)
* `__meta_mq_ldap_server_metadata_user_search_matching`: LDAP 사용자 검색 필터(설정된 경우)
* `__meta_mq_ldap_server_metadata_user_search_subtree`: LDAP 사용자 검색이 재귀적인지 여부(설정된 경우)
* `__meta_mq_logs_audit`: 브로커에서 감사 로깅이 활성화되어 있는지 여부
* `__meta_mq_logs_audit_log_group`: 감사 로그가 전송되는 CloudWatch Logs 로그 그룹(감사 로깅이 활성화된 경우)
* `__meta_mq_logs_general`: 브로커에서 일반 로깅이 활성화되어 있는지 여부
* `__meta_mq_logs_general_log_group`: 일반 로그가 전송되는 CloudWatch Logs 로그 그룹
* `__meta_mq_logs_pending_audit`: 대기 중인 로깅 변경이 적용되면 감사 로깅이 활성화될지 여부(변경이 대기 중인 경우)
* `__meta_mq_logs_pending_general`: 대기 중인 로깅 변경이 적용되면 일반 로깅이 활성화될지 여부(변경이 대기 중인 경우)
* `__meta_mq_maintenance_window_start_time_day_of_week`: 브로커 유지 관리 기간의 요일
* `__meta_mq_maintenance_window_start_time_time_of_day`: 브로커 유지 관리 기간의 시각
* `__meta_mq_maintenance_window_start_time_time_zone`: 브로커 유지 관리 기간의 시간대
* `__meta_mq_pending_authentication_strategy`: 대기 중인 인증 전략(변경이 대기 중인 경우)
* `__meta_mq_pending_data_replication_mode`: 대기 중인 데이터 복제 모드(변경이 대기 중인 경우)
* `__meta_mq_pending_data_replication_metadata_data_replication_role`: 대기 중인 복제 역할(변경이 대기 중인 경우)
* `__meta_mq_pending_data_replication_metadata_data_replication_counterpart_broker_id`: 대기 중인 복제 상대방 브로커 ID(변경이 대기 중인 경우)
* `__meta_mq_pending_data_replication_metadata_data_replication_counterpart_region`: 대기 중인 복제 상대방 리전(변경이 대기 중인 경우)
* `__meta_mq_pending_engine_version`: 대기 중인 엔진 버전(업그레이드가 대기 중인 경우)
* `__meta_mq_pending_host_instance_type`: 대기 중인 인스턴스 유형(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_hosts`: 대기 중인 LDAP 서버 호스트의 쉼표로 구분된 목록(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_role_base`: 대기 중인 LDAP 역할 기본 DN(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_role_search_matching`: 대기 중인 LDAP 역할 검색 필터(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_role_search_subtree`: 대기 중인 LDAP 역할 검색 재귀 여부(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_role_name`: 대기 중인 LDAP 역할 이름 어트리뷰트(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_service_account_username`: 대기 중인 LDAP 서비스 계정 사용자 이름(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_user_base`: 대기 중인 LDAP 사용자 기본 DN(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_user_role_name`: 대기 중인 LDAP 사용자 역할 이름 어트리뷰트(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_user_search_matching`: 대기 중인 LDAP 사용자 검색 필터(변경이 대기 중인 경우)
* `__meta_mq_pending_ldap_server_metadata_user_search_subtree`: 대기 중인 LDAP 사용자 검색 재귀 여부(변경이 대기 중인 경우)
* `__meta_mq_pending_security_groups`: 대기 중인 보안 그룹 ID의 쉼표로 구분된 목록(변경이 대기 중인 경우)
* `__meta_mq_pending_storage_size`: 기비바이트(GiB) 단위의 대기 중인 스토리지 크기(변경이 대기 중인 경우)
* `__meta_mq_publicly_accessible`: 브로커에 공개적으로 접근할 수 있는지 여부
* `__meta_mq_security_groups`: 브로커에 연결된 보안 그룹 ID의 쉼표로 구분된 목록
* `__meta_mq_storage_size`: 기비바이트(GiB) 단위의 브로커 스토리지 크기
* `__meta_mq_storage_type`: 브로커의 스토리지 유형(EBS 또는 EFS)
* `__meta_mq_subnet_ids`: 브로커가 배포된 서브넷 ID의 쉼표로 구분된 목록
* `__meta_mq_tags_<tagkey>`: 태그 이름을 키로 하는 브로커의 각 태그 값

**브로커 인스턴스 레이블(타깃별):**

* `__meta_mq_broker_instance_endpoint`: 타깃의 스크레이프 주소로 사용되는 `https` 엔드포인트

AWS 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The AWS role to use for service discovery.
# Must be one of: ec2, lightsail, ecs, msk, elasticache, mq, or rds.
role: <string>

# The AWS region. If blank, the region from the instance metadata is used.
[ region: <string> ]

# Custom endpoint to be used.
[ endpoint: <string> ]

# AWS access key ID. If blank, the environment variable AWS_ACCESS_KEY_ID is used.
[ access_key: <string> ]

# AWS secret access key. If blank, the environment variable AWS_SECRET_ACCESS_KEY is used.
[ secret_key: <secret> ]

# Named AWS profile used to authenticate.
[ profile: <string> ]

# AWS Role ARN, an alternative to using AWS API keys.
[ role_arn: <string> ]

# Optional External ID that can go along with role_arn.
[ external_id: <string> ]

# Refresh interval to re-read the targets list.
[ refresh_interval: <duration> | default = 60s ]

# The port to scrape metrics from. If using the public IP address, this must
# instead be specified in the relabeling rule.
[ port: <int> | default = 80 ]

# Filters can be used optionally to filter the instance list by other criteria (ec2 & rds role only).
# Available filter criteria can be found here:
# EC2:
#  - https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_DescribeInstances.html
#  - Filter API documentation: https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_Filter.html
# RDS:
#  - https://docs.aws.amazon.com/AmazonRDS/latest/APIReference/API_DescribeDBInstances.html
#  - Filter API documentation: https://docs.aws.amazon.com/AmazonRDS/latest/APIReference/API_Filter.html
filters:
  [ - name: <string>
      values: <string>, [...] ]

# List of ECS, ElastiCache, MSK, or RDS cluster identifiers (ecs, elasticache, msk, and rds roles only) to discover.
# A List of ARNs of clusters to discover. If empty, all clusters in the region are discovered.
# This can significantly improve performance when you only need to monitor specific clusters/caches.
[ clusters: [<string>, ...] ]

# Maximum number of AWS API requests issued concurrently while discovering
# targets (ecs, elasticache, msk, and rds roles only). The defaults are aligned
# with the sustained request rate limits of the respective AWS APIs.
[ request_concurrency: <int> | default = 20 for the ecs role, 10 for the elasticache, msk and rds roles ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<azure_sd_config>`

Azure SD 설정을 사용하면 Azure VM에서 스크레이프 타깃을 가져올 수 있습니다.

이 디스커버리에는 최소한 다음 권한이 필요합니다.

* `Microsoft.Compute/virtualMachines/read`: VM 디스커버리에 필요
* `Microsoft.Network/networkInterfaces/read`: VM 디스커버리에 필요
* `Microsoft.Compute/virtualMachineScaleSets/virtualMachines/read`: 확장 집합(VMSS) 디스커버리에 필요
* `Microsoft.Compute/virtualMachineScaleSets/virtualMachines/networkInterfaces/read`: 확장 집합(VMSS) 디스커버리에 필요

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_azure_machine_id`: 머신 ID
* `__meta_azure_machine_location`: 머신이 실행 중인 위치
* `__meta_azure_machine_name`: 머신 이름
* `__meta_azure_machine_computer_name`: 머신의 컴퓨터 이름
* `__meta_azure_machine_os_type`: 머신의 운영 체제
* `__meta_azure_machine_private_ip`: 머신의 프라이빗 IP
* `__meta_azure_machine_public_ip`: 머신의 퍼블릭 IP(있는 경우)
* `__meta_azure_machine_resource_group`: 머신의 리소스 그룹
* `__meta_azure_machine_tag_<tagname>`: 머신의 각 태그 값
* `__meta_azure_machine_scale_set`: VM이 속한 확장 집합의 이름(이 값은 [확장 집합](https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/)을 사용하는 경우에만 설정됨)
* `__meta_azure_machine_size`: 머신 크기
* `__meta_azure_machine_state`: 머신의 전원 상태(`running`, `stopped`, `deallocated`, `starting`, `stopping`, `deallocating`, 또는 사용할 수 없으면 빈 값). 균일(uniform) 확장 집합에 속하지 않은 가상 머신의 전원 상태는 구독 전체에 대한 요청 하나로 읽으므로, 자격 증명이 구독의 가상 머신을 나열할 수 없으면 이 레이블은 비어 있습니다.
* `__meta_azure_subscription_id`: 구독 ID
* `__meta_azure_tenant_id`: 테넌트 ID

Azure 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the Azure API.
# The Azure environment.
[ environment: <string> | default = AzurePublicCloud ]

# The authentication method, either OAuth, ManagedIdentity, SDK or WorkloadIdentity.
# See https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
# SDK authentication method uses environment variables by default.
# See https://learn.microsoft.com/en-us/azure/developer/go/azure-sdk-authentication
# WorkloadIdentity authentication method uses the environment variables injected
# by the Azure Workload Identity webhook (AZURE_CLIENT_ID, AZURE_TENANT_ID and
# AZURE_FEDERATED_TOKEN_FILE).
# See https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview
[ authentication_method: <string> | default = OAuth ]
# The subscription ID. Always required.
subscription_id: <string>
# Optional tenant ID. Only required with authentication_method OAuth.
[ tenant_id: <string> ]
# Optional client ID. Only required with authentication_method OAuth.
[ client_id: <string> ]
# Optional client secret. Only required with authentication_method OAuth.
[ client_secret: <secret> ]

# Optional resource group name. Limits discovery to this resource group.
[ resource_group: <string> ]

# Refresh interval to re-read the instance list.
[ refresh_interval: <duration> | default = 300s ]

# The port to scrape metrics from. If using the public IP address, this must
# instead be specified in the relabeling rule.
[ port: <int> | default = 80 ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<consul_sd_config>`

Consul SD 설정을 사용하면 [Consul](https://www.consul.io)의 서비스 카탈로그에서 스크레이프 타깃을 가져올 수 있습니다. 디스커버리는 두 개의 Consul API 엔드포인트를 사용합니다.

1. 서비스를 나열하는 [Catalog API](https://developer.hashicorp.com/consul/api-docs/catalog)(`services`가 비어 있거나 `tags` 또는 `filter`가 설정된 경우 사용).
2. 서비스 인스턴스와 그 헬스 상태를 가져오는 [Health API](https://developer.hashicorp.com/consul/api-docs/health).

이 두 API는 필터링 필드 스키마가 다르므로 Prometheus는 각각에 별도의 필터 옵션을 제공합니다. `filter`는 Catalog API에, `health_filter`는 Health API에 적용됩니다. 예를 들어 태그는 Catalog API에서는 `ServiceTags`로, Health API에서는 `Service.Tags`로 노출됩니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_consul_address`: 타깃의 주소
* `__meta_consul_dc`: 타깃의 데이터센터 이름
* `__meta_consul_health`: 서비스의 헬스 상태
* `__meta_consul_namespace`: 서비스가 등록된 네임스페이스(Consul Enterprise만)
* `__meta_consul_partition`: 서비스가 등록된 관리 파티션 이름(Consul Enterprise만)
* `__meta_consul_metadata_<key>`: 타깃의 각 노드 메타데이터 키 값
* `__meta_consul_node`: 타깃에 정의된 노드 이름
* `__meta_consul_service_address`: 타깃의 서비스 주소
* `__meta_consul_service_id`: 타깃의 서비스 ID
* `__meta_consul_service_metadata_<key>`: 타깃의 각 서비스 메타데이터 키 값
* `__meta_consul_service_port`: 타깃의 서비스 포트
* `__meta_consul_service`: 타깃이 속한 서비스의 이름
* `__meta_consul_tagged_address_<key>`: 타깃의 각 노드 태그 주소 키 값
* `__meta_consul_tags`: 태그 구분자로 연결한 타깃의 태그 목록

```yaml
# The information to access the Consul API. It is to be defined
# as the Consul documentation requires.
[ server: <host> | default = "localhost:8500" ]
# Prefix for URIs for when consul is behind an API gateway (reverse proxy).
[ path_prefix: <string> ]
[ token: <secret> ]
[ datacenter: <string> ]
# Namespaces are only supported in Consul Enterprise.
[ namespace: <string> ]
# Admin Partitions are only supported in Consul Enterprise.
[ partition: <string> ]
[ scheme: <string> | default = "http" ]
# The username and password fields are deprecated in favor of the basic_auth configuration.
[ username: <string> ]
[ password: <secret> ]

# A list of services for which targets are retrieved. If omitted, all services
# are scraped.
services:
  [ - <string> ]

# Filter expression for the Catalog API. See https://developer.hashicorp.com/consul/api-docs/catalog#filtering for syntax.
[ filter: <string> ]

# Filter expression for the Health API. See https://developer.hashicorp.com/consul/api-docs/health#filtering for syntax.
[ health_filter: <string> ]

# The `tags` and `node_meta` fields are deprecated in favor of `filter` and `health_filter`.
# An optional list of tags used to filter nodes for a given service. Services must contain all tags in the list.
tags:
  [ - <string> ]

# Node metadata key/value pairs to filter nodes for a given service. As of Consul 1.14, consider `filter` or `health_filter` instead.
[ node_meta:
  [ <string>: <string> ... ] ]

# The string by which Consul tags are joined into the tag label.
[ tag_separator: <string> | default = , ]

# Allow stale Consul results (see https://developer.hashicorp.com/consul/api-docs/features/consistency). Will reduce load on Consul.
[ allow_stale: <boolean> | default = true ]

# The time after which the provided names are refreshed.
# On large setup it might be a good idea to increase this value because the catalog will change all the time.
[ refresh_interval: <duration> | default = 30s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

타깃을 스크레이프하는 데 사용하는 IP 번호와 포트는 `<__meta_consul_address>:<__meta_consul_service_port>`로 조합됩니다. 그러나 일부 Consul 구성에서는 관련 주소가 `__meta_consul_service_address`에 있습니다. 그런 경우 [relabel](#relabel_config) 기능을 사용해 특수한 `__address__` 레이블을 대체할 수 있습니다.

[레이블 재지정 단계](#relabel_config)는 임의의 레이블을 기준으로 서비스나 서비스의 노드를 필터링하는 데 권장되는 더 강력한 방법입니다. 서비스가 수천 개인 사용자의 경우, 노드 필터링에 대한 기본적인 지원(현재 노드 메타데이터와 단일 태그 기준)이 있는 Consul API를 직접 사용하는 편이 더 효율적일 수 있습니다.

### `<digitalocean_sd_config>`

DigitalOcean SD 설정을 사용하면 [DigitalOcean](https://www.digitalocean.com/)의 API에서 스크레이프 타깃을 가져올 수 있습니다. 이 서비스 디스커버리는 `role` 매개변수를 통해 여러 역할을 지원합니다.

타깃을 발견하도록 다음 `role` 유형 중 하나를 설정할 수 있습니다.

#### `droplets`

`droplets` 역할은 DigitalOcean Droplet에서 타깃을 발견합니다. 기본적으로 퍼블릭 IPv4 주소를 사용하지만, 레이블 재지정으로 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_digitalocean_droplet_id`: Droplet의 ID
* `__meta_digitalocean_droplet_name`: Droplet의 이름
* `__meta_digitalocean_image`: Droplet 이미지의 슬러그
* `__meta_digitalocean_image_name`: Droplet 이미지의 표시 이름
* `__meta_digitalocean_private_ipv4`: Droplet의 프라이빗 IPv4
* `__meta_digitalocean_public_ipv4`: Droplet의 퍼블릭 IPv4
* `__meta_digitalocean_public_ipv6`: Droplet의 퍼블릭 IPv6
* `__meta_digitalocean_region`: Droplet의 리전
* `__meta_digitalocean_size`: Droplet의 크기
* `__meta_digitalocean_status`: Droplet의 상태
* `__meta_digitalocean_features`: Droplet 기능의 쉼표로 구분된 목록
* `__meta_digitalocean_tags`: Droplet 태그의 쉼표로 구분된 목록
* `__meta_digitalocean_vpc`: Droplet VPC의 ID

#### `databases`

`databases` 역할은 DigitalOcean Managed Databases에서 타깃을 발견합니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_digitalocean_db_id`: 데이터베이스 클러스터의 ID
* `__meta_digitalocean_db_name`: 데이터베이스 클러스터의 이름
* `__meta_digitalocean_db_engine`: 데이터베이스 클러스터의 엔진(예: `pg`, `mysql`, `redis`, `mongodb`)
* `__meta_digitalocean_db_version`: 엔진의 버전
* `__meta_digitalocean_db_status`: 데이터베이스 클러스터의 상태
* `__meta_digitalocean_db_region`: 데이터베이스 클러스터의 리전
* `__meta_digitalocean_db_size`: 데이터베이스 클러스터의 크기
* `__meta_digitalocean_db_num_nodes`: 데이터베이스 클러스터의 노드 수
* `__meta_digitalocean_db_host`: 데이터베이스 클러스터의 퍼블릭 호스트
* `__meta_digitalocean_db_private_host`: 데이터베이스 클러스터의 프라이빗 호스트
* `__meta_digitalocean_db_tag_<tagname>`: 데이터베이스 클러스터의 각 태그. 값은 `true`로 설정됨

```yaml
# The DigitalOcean role to use for service discovery.
# Must be one of: droplets or databases.
[ role: <string> | default = droplets ]

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# The time after which the targets are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<docker_sd_config>`

Docker SD 설정을 사용하면 [Docker Engine](https://docs.docker.com/engine/) 호스트에서 스크레이프 타깃을 가져올 수 있습니다.

이 SD는 "컨테이너"를 발견하며, 컨테이너가 노출하도록 설정된 각 네트워크 IP와 포트에 대해 타깃을 만듭니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_docker_container_id`: 컨테이너의 ID
* `__meta_docker_container_name`: 컨테이너의 이름
* `__meta_docker_container_image`: 컨테이너의 이미지
* `__meta_docker_container_image_id`: 컨테이너 이미지의 SHA256 해시
* `__meta_docker_container_network_mode`: 컨테이너의 네트워크 모드
* `__meta_docker_container_label_<labelname>`: 컨테이너의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_docker_network_id`: 네트워크의 ID
* `__meta_docker_network_name`: 네트워크의 이름
* `__meta_docker_network_ingress`: 네트워크가 인그레스인지 여부
* `__meta_docker_network_internal`: 네트워크가 내부용인지 여부
* `__meta_docker_network_label_<labelname>`: 네트워크의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_docker_network_scope`: 네트워크의 범위
* `__meta_docker_network_ip`: 이 네트워크에서 컨테이너의 IP
* `__meta_docker_port_private`: 컨테이너의 포트
* `__meta_docker_port_public`: 포트 매핑이 있는 경우 외부 포트
* `__meta_docker_port_public_ip`: 포트 매핑이 있는 경우 퍼블릭 IP

Docker 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# Address of the Docker daemon.
host: <string>

# The port to scrape metrics from, when `role` is nodes, and for discovered
# tasks and services that don't have published ports.
[ port: <int> | default = 80 ]

# The host to use if the container is in host networking mode.
[ host_networking_host: <string> | default = "localhost" ]

# Sort all non-nil networks in ascending order based on network name and
# get the first network if the container has multiple networks defined,
# thus avoiding collecting duplicate targets.
[ match_first_network: <boolean> | default = true ]

# Optional filters to limit the discovery process to a subset of available
# resources.
# The available filters are listed in the upstream documentation:
# https://docs.docker.com/engine/api/v1.40/#operation/ContainerList
[ filters:
  [ - name: <string>
      values: <string>, [...] ]

# The time after which the containers are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

[레이블 재지정 단계](#relabel_config)는 컨테이너를 필터링하는 데 권장되는 더 강력한 방법입니다. 컨테이너가 수천 개인 사용자의 경우, 컨테이너 필터링에 대한 기본적인 지원(`filters` 사용)이 있는 Docker API를 직접 사용하는 편이 더 효율적일 수 있습니다.

Docker Engine용 Prometheus 설정의 자세한 예는 [이 예제 Prometheus 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-docker.yml)을 참고하세요.

### `<dockerswarm_sd_config>`

Docker Swarm SD 설정을 사용하면 [Docker Swarm](https://docs.docker.com/engine/swarm/) 엔진에서 스크레이프 타깃을 가져올 수 있습니다.

타깃을 발견하도록 다음 역할 중 하나를 설정할 수 있습니다.

#### `services`

`services` 역할은 모든 [Swarm 서비스](https://docs.docker.com/engine/swarm/key-concepts/#services-and-tasks)를 발견하고 그 포트를 타깃으로 노출합니다. 서비스의 게시된 포트마다 타깃이 하나씩 생성됩니다. 서비스에 게시된 포트가 없으면 SD 설정에 정의된 `port` 매개변수를 사용해 서비스마다 타깃이 하나씩 만들어집니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_dockerswarm_service_id`: 서비스의 ID
* `__meta_dockerswarm_service_name`: 서비스의 이름
* `__meta_dockerswarm_service_mode`: 서비스의 모드
* `__meta_dockerswarm_service_endpoint_port_name`: 엔드포인트 포트의 이름(사용 가능한 경우)
* `__meta_dockerswarm_service_endpoint_port_publish_mode`: 엔드포인트 포트의 게시 모드
* `__meta_dockerswarm_service_label_<labelname>`: 서비스의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_service_task_container_hostname`: 타깃의 컨테이너 호스트 이름(사용 가능한 경우)
* `__meta_dockerswarm_service_task_container_image`: 타깃의 컨테이너 이미지
* `__meta_dockerswarm_service_updating_status`: 서비스의 상태(사용 가능한 경우)
* `__meta_dockerswarm_network_id`: 네트워크의 ID
* `__meta_dockerswarm_network_name`: 네트워크의 이름
* `__meta_dockerswarm_network_ingress`: 네트워크가 인그레스인지 여부
* `__meta_dockerswarm_network_internal`: 네트워크가 내부용인지 여부
* `__meta_dockerswarm_network_label_<labelname>`: 네트워크의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_network_scope`: 네트워크의 범위

#### `tasks`

`tasks` 역할은 모든 [Swarm 태스크](https://docs.docker.com/engine/swarm/key-concepts/#services-and-tasks)를 발견하고 그 포트를 타깃으로 노출합니다. 태스크의 게시된 포트마다 타깃이 하나씩 생성됩니다. 태스크에 게시된 포트가 없으면 SD 설정에 정의된 `port` 매개변수를 사용해 태스크마다 타깃이 하나씩 만들어집니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_dockerswarm_container_label_<labelname>`: 태스크의 `ContainerSpec`에 설정된 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다. 이미지에 정의된 레이블은 Docker Swarm 태스크 API를 통해 사용할 수 없습니다. 이미지 메타데이터를 노출하려면 서비스를 배포할 때 필요한 값을 컨테이너 또는 서비스 레이블로 복사하세요.
* `__meta_dockerswarm_task_id`: 태스크의 ID
* `__meta_dockerswarm_task_container_id`: 태스크의 컨테이너 ID
* `__meta_dockerswarm_task_desired_state`: 태스크의 원하는 상태
* `__meta_dockerswarm_task_slot`: 태스크의 슬롯
* `__meta_dockerswarm_task_state`: 태스크의 상태
* `__meta_dockerswarm_task_port_publish_mode`: 태스크 포트의 게시 모드
* `__meta_dockerswarm_service_id`: 서비스의 ID
* `__meta_dockerswarm_service_name`: 서비스의 이름
* `__meta_dockerswarm_service_mode`: 서비스의 모드
* `__meta_dockerswarm_service_label_<labelname>`: 서비스의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_network_id`: 네트워크의 ID
* `__meta_dockerswarm_network_name`: 네트워크의 이름
* `__meta_dockerswarm_network_ingress`: 네트워크가 인그레스인지 여부
* `__meta_dockerswarm_network_internal`: 네트워크가 내부용인지 여부
* `__meta_dockerswarm_network_label_<labelname>`: 네트워크의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_network_label`: 네트워크의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_network_scope`: 네트워크의 범위
* `__meta_dockerswarm_node_id`: 노드의 ID
* `__meta_dockerswarm_node_hostname`: 노드의 호스트 이름
* `__meta_dockerswarm_node_address`: 노드의 주소
* `__meta_dockerswarm_node_availability`: 노드의 가용성
* `__meta_dockerswarm_node_label_<labelname>`: 노드의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_node_platform_architecture`: 노드의 아키텍처
* `__meta_dockerswarm_node_platform_os`: 노드의 운영 체제
* `__meta_dockerswarm_node_role`: 노드의 역할
* `__meta_dockerswarm_node_status`: 노드의 상태

`mode=host`로 게시된 포트에는 `__meta_dockerswarm_network_*` 메타 레이블이 채워지지 않습니다.

#### `nodes`

`nodes` 역할은 [Swarm 노드](https://docs.docker.com/engine/swarm/key-concepts/#nodes)를 발견하는 데 사용됩니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_dockerswarm_node_address`: 노드의 주소
* `__meta_dockerswarm_node_availability`: 노드의 가용성
* `__meta_dockerswarm_node_engine_version`: 노드 엔진의 버전
* `__meta_dockerswarm_node_hostname`: 노드의 호스트 이름
* `__meta_dockerswarm_node_id`: 노드의 ID
* `__meta_dockerswarm_node_label_<labelname>`: 노드의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_dockerswarm_node_manager_address`: 노드의 매니저 구성 요소 주소
* `__meta_dockerswarm_node_manager_leader`: 노드의 매니저 구성 요소의 리더 여부(true 또는 false)
* `__meta_dockerswarm_node_manager_reachability`: 노드의 매니저 구성 요소의 도달 가능성
* `__meta_dockerswarm_node_platform_architecture`: 노드의 아키텍처
* `__meta_dockerswarm_node_platform_os`: 노드의 운영 체제
* `__meta_dockerswarm_node_role`: 노드의 역할
* `__meta_dockerswarm_node_status`: 노드의 상태

Docker Swarm 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# Address of the Docker daemon.
host: <string>

# Role of the targets to retrieve. Must be `services`, `tasks`, or `nodes`.
role: <string>

# The port to scrape metrics from, when `role` is nodes, and for discovered
# tasks and services that don't have published ports.
[ port: <int> | default = 80 ]

# Optional filters to limit the discovery process to a subset of available
# resources.
# The available filters are listed in the upstream documentation:
# Services: https://docs.docker.com/engine/api/v1.40/#operation/ServiceList
# Tasks: https://docs.docker.com/engine/api/v1.40/#operation/TaskList
# Nodes: https://docs.docker.com/engine/api/v1.40/#operation/NodeList
[ filters:
  [ - name: <string>
      values: <string>, [...] ]

# The time after which the service discovery data is refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

[레이블 재지정 단계](#relabel_config)는 태스크, 서비스, 노드를 필터링하는 데 권장되는 더 강력한 방법입니다. 태스크가 수천 개인 사용자의 경우, 노드 필터링에 대한 기본적인 지원(`filters` 사용)이 있는 Swarm API를 직접 사용하는 편이 더 효율적일 수 있습니다.

Docker Swarm용 Prometheus 설정의 자세한 예는 [이 예제 Prometheus 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-dockerswarm.yml)을 참고하세요.

### `<dns_sd_config>`

DNS 기반 서비스 디스커버리 설정을 사용하면, 주기적으로 쿼리하여 타깃 목록을 발견할 DNS 도메인 이름 집합을 지정할 수 있습니다. 접속할 DNS 서버는 `/etc/resolv.conf`에서 읽습니다.

이 서비스 디스커버리 방식은 기본적인 DNS A, AAAA, MX, NS, SRV 레코드 쿼리만 지원하며, [RFC6763](https://tools.ietf.org/html/rfc6763)에 명시된 고급 DNS-SD 방식은 지원하지 않습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_dns_name`: 발견된 타깃을 만든 레코드 이름
* `__meta_dns_srv_record_target`: SRV 레코드의 타깃 필드
* `__meta_dns_srv_record_port`: SRV 레코드의 포트 필드
* `__meta_dns_mx_record_target`: MX 레코드의 타깃 필드
* `__meta_dns_ns_record_target`: NS 레코드의 타깃 필드

```yaml
# A list of DNS domain names to be queried.
names:
  [ - <string> ]

# The type of DNS query to perform. One of SRV, A, AAAA, MX or NS.
[ type: <string> | default = 'SRV' ]

# The port number used if the query type is not SRV.
[ port: <int> ]

# The time after which the provided names are refreshed.
[ refresh_interval: <duration> | default = 30s ]
```

### `<ec2_sd_config>`

EC2 SD 설정을 사용하면 AWS EC2 인스턴스에서 스크레이프 타깃을 가져올 수 있습니다. 기본적으로 프라이빗 IP 주소를 사용하지만, 레이블 재지정으로 퍼블릭 IP 주소로 바꿀 수 있습니다.

사용하는 IAM 자격 증명에는 스크레이프 타깃을 발견하기 위한 `ec2:DescribeInstances` 권한이 있어야 하며, 가용 영역 ID를 레이블로 사용하려면(아래 참고) 선택적으로 `ec2:DescribeAvailabilityZones` 권한이 있을 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_ec2_ami`: EC2 Amazon Machine Image
* `__meta_ec2_architecture`: 인스턴스의 아키텍처
* `__meta_ec2_availability_zone`: 인스턴스가 실행 중인 가용 영역
* `__meta_ec2_availability_zone_id`: 인스턴스가 실행 중인 [가용 영역 ID](https://docs.aws.amazon.com/ram/latest/userguide/working-with-az-ids.html)(`ec2:DescribeAvailabilityZones` 필요)
* `__meta_ec2_instance_id`: EC2 인스턴스 ID
* `__meta_ec2_instance_lifecycle`: EC2 인스턴스의 수명 주기. 'spot' 또는 'scheduled' 인스턴스에만 설정되고, 그 밖에는 없음
* `__meta_ec2_instance_state`: EC2 인스턴스의 상태
* `__meta_ec2_instance_type`: EC2 인스턴스의 유형
* `__meta_ec2_ipv6_addresses`: 인스턴스의 네트워크 인터페이스에 할당된 IPv6 주소의 쉼표로 구분된 목록(있는 경우)
* `__meta_ec2_owner_id`: EC2 인스턴스를 소유한 AWS 계정의 ID
* `__meta_ec2_platform`: 운영 체제 플랫폼. Windows 서버에서는 'windows'로 설정되고, 그 밖에는 없음
* `__meta_ec2_default_ipv6_address`: 첫 번째로 발견된 기본 IPv6 주소(있는 경우). 없으면 첫 번째 비기본 IPv6 주소(있는 경우)
* `__meta_ec2_primary_ipv6_addresses`: 인스턴스의 기본 IPv6 주소의 쉼표로 구분된 목록(있는 경우). 목록은 연결 순서에서 해당하는 각 네트워크 인터페이스의 위치에 따라 정렬됩니다.
* `__meta_ec2_primary_subnet_id`: 기본 네트워크 인터페이스의 서브넷 ID(사용 가능한 경우)
* `__meta_ec2_private_dns_name`: 인스턴스의 프라이빗 DNS 이름(사용 가능한 경우)
* `__meta_ec2_private_ip`: 인스턴스의 프라이빗 IP 주소(있는 경우)
* `__meta_ec2_public_dns_name`: 인스턴스의 퍼블릭 DNS 이름(사용 가능한 경우)
* `__meta_ec2_public_ip`: 인스턴스의 퍼블릭 IP 주소(사용 가능한 경우)
* `__meta_ec2_region`: 인스턴스의 리전
* `__meta_ec2_subnet_id`: 인스턴스가 실행 중인 서브넷 ID의 쉼표로 구분된 목록(사용 가능한 경우)
* `__meta_ec2_tag_<tagkey>`: 인스턴스의 각 태그 값
* `__meta_ec2_vpc_id`: 인스턴스가 실행 중인 VPC의 ID(사용 가능한 경우)

EC2 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the EC2 API.

# The AWS region. If blank, the region from the instance metadata is used.
[ region: <string> ]

# Custom endpoint to be used.
[ endpoint: <string> ]

# The AWS API keys. If blank, the environment variables `AWS_ACCESS_KEY_ID`
# and `AWS_SECRET_ACCESS_KEY` are used.
[ access_key: <string> ]
[ secret_key: <secret> ]
# Named AWS profile used to connect to the API.
[ profile: <string> ]

# AWS Role ARN, an alternative to using AWS API keys.
[ role_arn: <string> ]

# Optional External ID that can go along with role_arn.
[ external_id: <string> ]

# Refresh interval to re-read the instance list.
[ refresh_interval: <duration> | default = 60s ]

# The port to scrape metrics from. If using the public IP address, this must
# instead be specified in the relabeling rule.
[ port: <int> | default = 80 ]

# Filters can be used optionally to filter the instance list by other criteria.
# Available filter criteria can be found here:
# https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_DescribeInstances.html
# Filter API documentation: https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_Filter.html
filters:
  [ - name: <string>
      values: <string>, [...] ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

[레이블 재지정 단계](#relabel_config)는 임의의 레이블을 기준으로 타깃을 필터링하는 데 권장되는 더 강력한 방법입니다. 인스턴스가 수천 개인 사용자의 경우, 인스턴스 필터링을 지원하는 EC2 API를 직접 사용하는 편이 더 효율적일 수 있습니다.

### `<openstack_sd_config>`

OpenStack SD 설정을 사용하면 OpenStack Nova 인스턴스에서 스크레이프 타깃을 가져올 수 있습니다.

타깃을 발견하도록 다음 `<openstack_role>` 유형 중 하나를 설정할 수 있습니다.

#### `hypervisor`

`hypervisor` 역할은 Nova 하이퍼바이저 노드마다 타깃을 하나씩 발견합니다. 타깃 주소의 기본값은 하이퍼바이저의 `host_ip` 어트리뷰트입니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_openstack_hypervisor_host_ip`: 하이퍼바이저 노드의 IP 주소
* `__meta_openstack_hypervisor_hostname`: 하이퍼바이저 노드의 이름
* `__meta_openstack_hypervisor_id`: 하이퍼바이저 노드의 ID
* `__meta_openstack_hypervisor_state`: 하이퍼바이저 노드의 상태(state)
* `__meta_openstack_hypervisor_status`: 하이퍼바이저 노드의 상태(status)
* `__meta_openstack_hypervisor_type`: 하이퍼바이저 노드의 유형

#### `instance`

`instance` 역할은 Nova 인스턴스의 네트워크 인터페이스마다 타깃을 하나씩 발견합니다. 타깃 주소의 기본값은 네트워크 인터페이스의 프라이빗 IP 주소입니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_openstack_address_pool`: 프라이빗 IP의 풀
* `__meta_openstack_instance_flavor`: OpenStack 인스턴스의 플레이버 이름. 플레이버 이름을 사용할 수 없으면 플레이버 ID
* `__meta_openstack_instance_id`: OpenStack 인스턴스 ID
* `__meta_openstack_instance_image`: OpenStack 인스턴스가 사용 중인 이미지의 ID
* `__meta_openstack_instance_name`: OpenStack 인스턴스 이름
* `__meta_openstack_instance_status`: OpenStack 인스턴스의 상태
* `__meta_openstack_private_ip`: OpenStack 인스턴스의 프라이빗 IP
* `__meta_openstack_project_id`: 이 인스턴스를 소유한 프로젝트(테넌트)
* `__meta_openstack_public_ip`: OpenStack 인스턴스의 퍼블릭 IP
* `__meta_openstack_tag_<key>`: 인스턴스의 각 메타데이터 항목. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_openstack_user_id`: 테넌트를 소유한 사용자 계정

#### `loadbalancer`

`loadbalancer` 역할은 `PROMETHEUS` 리스너가 있는 Octavia 로드 밸런서마다 타깃을 하나씩 발견합니다. 타깃 주소의 기본값은 로드 밸런서의 VIP 주소입니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_openstack_loadbalancer_availability_zone`: OpenStack 로드 밸런서의 가용 영역
* `__meta_openstack_loadbalancer_floating_ip`: OpenStack 로드 밸런서의 플로팅 IP
* `__meta_openstack_loadbalancer_id`:  OpenStack 로드 밸런서 ID
* `__meta_openstack_loadbalancer_name`: OpenStack 로드 밸런서 이름
* `__meta_openstack_loadbalancer_provider`: OpenStack 로드 밸런서의 Octavia 프로바이더
* `__meta_openstack_loadbalancer_operating_status`: OpenStack 로드 밸런서의 운영 상태
* `__meta_openstack_loadbalancer_provisioning_status`: OpenStack 로드 밸런서의 프로비저닝 상태
* `__meta_openstack_loadbalancer_tags`: OpenStack 로드 밸런서의 쉼표로 구분된 목록
* `__meta_openstack_loadbalancer_vip`: OpenStack 로드 밸런서의 VIP
* `__meta_openstack_project_id`: 이 로드 밸런서를 소유한 프로젝트(테넌트)

OpenStack 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the OpenStack API.

# The OpenStack role of entities that should be discovered.
role: <openstack_role>

# The OpenStack Region.
region: <string>

# identity_endpoint specifies the HTTP endpoint that is required to work with
# the Identity API of the appropriate version. While it's ultimately needed by
# all of the identity services, it will often be populated by a provider-level
# function.
[ identity_endpoint: <string> ]

# username is required if using Identity V2 API. Consult with your provider's
# control panel to discover your account's username. In Identity V3, either
# userid or a combination of username and domain_id or domain_name are needed.
[ username: <string> ]
[ userid: <string> ]

# password for the Identity V2 and V3 APIs. Consult with your provider's
# control panel to discover your account's preferred method of authentication.
[ password: <secret> ]

# At most one of domain_id and domain_name must be provided if using username
# with Identity V3. Otherwise, either are optional.
[ domain_name: <string> ]
[ domain_id: <string> ]

# The project_id and project_name fields are optional for the Identity V2 API.
# Some providers allow you to specify a project_name instead of the project_id.
# Some require both. Your provider's authentication policies will determine
# how these fields influence authentication.
[ project_name: <string> ]
[ project_id: <string> ]

# The application_credential_id or application_credential_name fields are
# required if using an application credential to authenticate. Some providers
# allow you to create an application credential to authenticate rather than a
# password.
[ application_credential_name: <string> ]
[ application_credential_id: <string> ]

# The application_credential_secret field is required if using an application
# credential to authenticate.
[ application_credential_secret: <secret> ]

# Whether the service discovery should list all instances for all projects.
# It is only relevant for the 'instance' role and usually requires admin permissions.
[ all_tenants: <boolean> | default = false ]

# Refresh interval to re-read the instance list.
[ refresh_interval: <duration> | default = 60s ]

# The port to scrape metrics from. If using the public IP address, this must
# instead be specified in the relabeling rule.
[ port: <int> | default = 80 ]

# The availability of the endpoint to connect to. Must be one of public, admin or internal.
[ availability: <string> | default = "public" ]

# TLS configuration.
tls_config:
  [ <tls_config> ]
```

### `<ovhcloud_sd_config>`

OVHcloud SD 설정을 사용하면 [API](https://api.ovh.com/)를 사용해 OVHcloud의 [전용 서버](https://www.ovhcloud.com/en/bare-metal/)와 [VPS](https://www.ovhcloud.com/en/vps/)에서 스크레이프 타깃을 가져올 수 있습니다. Prometheus는 주기적으로 REST 엔드포인트를 확인하고 발견된 서버마다 타깃을 만듭니다. 이 역할은 퍼블릭 IPv4 주소를 기본 주소로 사용하려고 시도하며, 없으면 IPv6 주소를 사용하려고 시도합니다. 이는 레이블 재지정으로 바꿀 수 있습니다. OVHcloud의 [퍼블릭 클라우드 인스턴스](https://www.ovhcloud.com/en/public-cloud/)에는 [openstack_sd_config](#openstack_sd_config)를 사용할 수 있습니다.

#### VPS

* `__meta_ovhcloud_vps_cluster`: 서버의 클러스터
* `__meta_ovhcloud_vps_datacenter`: 서버의 데이터센터
* `__meta_ovhcloud_vps_disk`: 서버의 디스크
* `__meta_ovhcloud_vps_display_name`: 서버의 표시 이름
* `__meta_ovhcloud_vps_ipv4`: 서버의 IPv4
* `__meta_ovhcloud_vps_ipv6`: 서버의 IPv6
* `__meta_ovhcloud_vps_maximum_additional_ip`: 서버의 최대 추가 IP 수
* `__meta_ovhcloud_vps_memory_limit`: 서버의 메모리 제한
* `__meta_ovhcloud_vps_memory`: 서버의 메모리
* `__meta_ovhcloud_vps_model_name`: 서버의 모델 이름
* `__meta_ovhcloud_vps_model_vcore`: 서버 모델의 가상 코어 수
* `__meta_ovhcloud_vps_name`: 서버의 이름
* `__meta_ovhcloud_vps_netboot_mode`: 서버의 넷부트 모드
* `__meta_ovhcloud_vps_offer_type`: 서버의 상품 유형
* `__meta_ovhcloud_vps_offer`: 서버의 상품
* `__meta_ovhcloud_vps_state`: 서버의 상태
* `__meta_ovhcloud_vps_vcore`: 서버의 가상 코어 수
* `__meta_ovhcloud_vps_version`: 서버의 버전
* `__meta_ovhcloud_vps_zone`: 서버의 영역

#### 전용 서버

* `__meta_ovhcloud_dedicated_server_commercial_range`: 서버의 상용 제품군
* `__meta_ovhcloud_dedicated_server_datacenter`: 서버의 데이터센터
* `__meta_ovhcloud_dedicated_server_ipv4`: 서버의 IPv4
* `__meta_ovhcloud_dedicated_server_ipv6`: 서버의 IPv6
* `__meta_ovhcloud_dedicated_server_link_speed`: 서버의 링크 속도
* `__meta_ovhcloud_dedicated_server_name`: 서버의 이름
* `__meta_ovhcloud_dedicated_server_no_intervention`: 서버에 대한 데이터센터 개입이 비활성화되어 있는지 여부
* `__meta_ovhcloud_dedicated_server_os`: 서버의 운영 체제
* `__meta_ovhcloud_dedicated_server_rack`: 서버의 랙
* `__meta_ovhcloud_dedicated_server_reverse`: 서버의 역방향 DNS 이름
* `__meta_ovhcloud_dedicated_server_server_id`: 서버의 ID
* `__meta_ovhcloud_dedicated_server_state`: 서버의 상태
* `__meta_ovhcloud_dedicated_server_support_level`: 서버의 지원 수준

OVHcloud 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# Access key to use. https://api.ovh.com
application_key: <string>
application_secret: <secret>
consumer_key: <secret>
# Service of the targets to retrieve. Must be `vps` or `dedicated_server`.
service: <string>
# API endpoint. https://github.com/ovh/go-ovh#supported-apis
[ endpoint: <string> | default = "ovh-eu" ]
# Refresh interval to re-read the resources list.
[ refresh_interval: <duration> | default = 60s ]
```

### `<puppetdb_sd_config>`

PuppetDB SD 설정을 사용하면 [PuppetDB](https://puppet.com/docs/puppetdb/latest/index.html) 리소스에서 스크레이프 타깃을 가져올 수 있습니다.

이 SD는 리소스를 발견하며, API가 반환한 리소스마다 타깃을 만듭니다.

리소스 주소는 리소스의 `certname`이며, [레이블 재지정](#relabel_config) 중에 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_puppetdb_query`: Puppet Query Language(PQL) 쿼리
* `__meta_puppetdb_certname`: 리소스와 연결된 노드의 이름
* `__meta_puppetdb_resource`: 식별을 위한, 리소스의 유형, 제목, 매개변수의 SHA-1 해시
* `__meta_puppetdb_type`: 리소스 유형
* `__meta_puppetdb_title`: 리소스 제목
* `__meta_puppetdb_exported`: 리소스가 내보내졌는지 여부(`"true"` 또는 `"false"`)
* `__meta_puppetdb_tags`: 리소스 태그의 쉼표로 구분된 목록
* `__meta_puppetdb_file`: 리소스가 선언된 매니페스트 파일
* `__meta_puppetdb_environment`: 리소스와 연결된 노드의 환경
* `__meta_puppetdb_parameter_<parametername>`: 리소스의 매개변수

PuppetDB 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The URL of the PuppetDB root query endpoint.
url: <string>

# Puppet Query Language (PQL) query. Only resources are supported.
# https://puppet.com/docs/puppetdb/latest/api/query/v4/pql.html
query: <string>

# Whether to include the parameters as meta labels.
# Due to the differences between parameter types and Prometheus labels,
# some parameters might not be rendered. The format of the parameters might
# also change in future releases.
#
# Note: Enabling this exposes parameters in the Prometheus UI and API. Make sure
# that you don't have secrets exposed as parameters if you enable this.
[ include_parameters: <boolean> | default = false ]

# Refresh interval to re-read the resources list.
[ refresh_interval: <duration> | default = 60s ]

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

PuppetDB용 Prometheus 설정의 자세한 예는 [이 예제 Prometheus 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-puppetdb.yml)을 참고하세요.

### `<file_sd_config>`

파일 기반 서비스 디스커버리는 정적 타깃을 설정하는 더 일반적인 방법을 제공하며, 사용자 정의 서비스 디스커버리 메커니즘을 연결하는 인터페이스 역할을 합니다.

0개 이상의 `<static_config>` 목록이 들어 있는 파일 집합을 읽습니다. 정의된 모든 파일의 변경 사항은 디스크 감시를 통해 감지되어 즉시 적용됩니다.

개별 파일의 변경 사항을 감시하는 동안 상위 디렉터리도 암묵적으로 감시합니다. 이는 [원자적 이름 변경](https://github.com/fsnotify/fsnotify/blob/c1467c02fba575afdb5f4201072ab8403bbf00f4/README.md?plain=1#L128)을 효율적으로 처리하고 설정된 글롭과 일치하는 새 파일을 감지하기 위한 것입니다. 상위 디렉터리에 다른 파일이 많이 들어 있으면 문제가 생길 수 있습니다. 관련 이벤트가 상관없는 것이더라도 이 파일들 각각도 감시되기 때문입니다.

파일은 YAML 또는 JSON 형식으로 제공할 수 있습니다. 올바른 형식의 타깃 그룹이 되는 변경 사항만 적용됩니다.

파일에는 다음 형식을 사용한 정적 설정 목록이 들어 있어야 합니다.

**JSON**

```json
[
  {
    "targets": [ "<host>", ... ],
    "labels": {
      "<labelname>": "<labelvalue>", ...
    }
  },
  ...
]
```

**YAML**

```yaml
- targets:
  [ - '<host>' ]
  labels:
    [ <labelname>: <labelvalue> ... ]
```

폴백으로, 지정된 새로 고침 간격마다 파일 내용을 주기적으로 다시 읽기도 합니다.

각 타깃에는 [레이블 재지정 단계](#relabel_config) 동안 메타 레이블 `__meta_filepath`가 있습니다. 그 값은 타깃을 추출한 파일 경로로 설정됩니다.

이 디스커버리 메커니즘을 사용하는 [통합](../../operating/integrations.md#file-service-discovery) 목록이 있습니다.

```yaml
# Patterns for files from which target groups are extracted.
files:
  [ - <filename_pattern> ... ]

# Refresh interval to re-read the files.
[ refresh_interval: <duration> | default = 5m ]
```

여기서 `<filename_pattern>`은 `.json`, `.yml`, `.yaml`로 끝나는 경로일 수 있습니다. 마지막 경로 세그먼트에는 임의의 문자 시퀀스와 일치하는 `*`를 하나 포함할 수 있습니다. 예: `my/path/tg_*.json`.

### `<gce_sd_config>`

[GCE](https://cloud.google.com/compute/) SD 설정을 사용하면 GCP GCE 인스턴스에서 스크레이프 타깃을 가져올 수 있습니다. 기본적으로 프라이빗 IP 주소를 사용하지만, 레이블 재지정으로 퍼블릭 IP 주소로 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_gce_instance_id`: 인스턴스의 숫자 ID
* `__meta_gce_instance_name`: 인스턴스의 이름
* `__meta_gce_instance_status`: 인스턴스의 상태
* `__meta_gce_label_<labelname>`: 인스턴스의 각 GCE 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_gce_machine_type`: 인스턴스 머신 유형의 전체 또는 부분 URL
* `__meta_gce_metadata_<name>`: 인스턴스의 각 메타데이터 항목
* `__meta_gce_network`: 인스턴스의 네트워크 URL
* `__meta_gce_private_ip`: 인스턴스의 프라이빗 IP 주소
* `__meta_gce_interface_ipv4_<name>`: 이름이 있는 각 인터페이스의 IPv4 주소
* `__meta_gce_project`: 인스턴스가 실행 중인 GCP 프로젝트
* `__meta_gce_public_ip`: 인스턴스의 퍼블릭 IP 주소(있는 경우)
* `__meta_gce_subnetwork`: 인스턴스의 서브네트워크 URL
* `__meta_gce_tags`: 인스턴스 태그의 쉼표로 구분된 목록
* `__meta_gce_zone`: 인스턴스가 실행 중인 GCE 영역 URL

GCE 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the GCE API.

# The GCP Project
project: <string>

# The zone of the scrape targets. If you need multiple zones use multiple
# gce_sd_configs.
zone: <string>

# Filter can be used optionally to filter the instance list by other criteria
# Syntax of this filter string is described here in the filter query parameter section:
# https://cloud.google.com/compute/docs/reference/latest/instances/list
[ filter: <string> ]

# Refresh interval to re-read the instance list
[ refresh_interval: <duration> | default = 60s ]

# The port to scrape metrics from. If using the public IP address, this must
# instead be specified in the relabeling rule.
[ port: <int> | default = 80 ]

# The tag separator is used to separate the tags on concatenation
[ tag_separator: <string> | default = , ]
```

자격 증명은 Google Cloud SDK 기본 클라이언트가 다음 위치를 살펴보아 발견하며, 먼저 발견된 위치를 우선합니다.

1. `GOOGLE_APPLICATION_CREDENTIALS` 환경 변수로 지정된 JSON 파일
2. 잘 알려진 경로 `$HOME/.config/gcloud/application_default_credentials.json`에 있는 JSON 파일
3. GCE 메타데이터 서버에서 가져옴

Prometheus가 GCE 안에서 실행 중이라면, 실행 중인 인스턴스와 연결된 서비스 계정에는 컴퓨트 리소스에 대해 최소한 읽기 전용 권한이 있어야 합니다. GCE 밖에서 실행 중이라면 적절한 서비스 계정을 만들고 자격 증명 파일을 예상되는 위치 중 하나에 두어야 합니다.

### `<hetzner_sd_config>`

Hetzner SD 설정을 사용하면 [Hetzner](https://www.hetzner.com/) [Cloud](https://www.hetzner.cloud/) API와 [Robot](https://docs.hetzner.com/robot/) API에서 스크레이프 타깃을 가져올 수 있습니다. 이 서비스 디스커버리는 기본적으로 퍼블릭 IPv4 주소를 사용하지만, [Prometheus hetzner-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-hetzner.yml)에서 보여 주듯이 레이블 재지정으로 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 모든 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_hetzner_role`: 서버의 역할(`hcloud` 또는 `robot`)
* `__meta_hetzner_server_id`: 서버의 ID
* `__meta_hetzner_server_name`: 서버의 이름
* `__meta_hetzner_server_status`: 서버의 상태
* `__meta_hetzner_public_ipv4`: 서버의 퍼블릭 ipv4 주소
* `__meta_hetzner_public_ipv6_network`: 서버의 퍼블릭 ipv6 네트워크(/64)

`robot` 역할에서 `__meta_hetzner_datacenter` 레이블은 사용이 중단되었으며, 대체 레이블은 `__meta_hetzner_robot_datacenter`입니다.

아래 레이블은 `role`이 `hcloud`로 설정된 타깃에서만 사용할 수 있습니다.

* `__meta_hetzner_hcloud_image_name`: 서버의 이미지 이름
* `__meta_hetzner_hcloud_image_description`: 서버 이미지의 설명
* `__meta_hetzner_hcloud_image_os_flavor`: 서버 이미지의 OS 종류
* `__meta_hetzner_hcloud_image_os_version`: 서버 이미지의 OS 버전
* `__meta_hetzner_hcloud_location`: 서버의 위치
* `__meta_hetzner_hcloud_location_network_zone`: 서버의 네트워크 영역
* `__meta_hetzner_hcloud_datacenter_location`: 서버의 위치(사용 중단됨, 대신 `__meta_hetzner_hcloud_location` 사용)
* `__meta_hetzner_hcloud_datacenter_location_network_zone`: 서버의 네트워크 영역(사용 중단됨, 대신 `__meta_hetzner_hcloud_location_network_zone` 사용)
* `__meta_hetzner_hcloud_server_type`: 서버의 유형
* `__meta_hetzner_hcloud_cpu_cores`: 서버의 CPU 코어 수
* `__meta_hetzner_hcloud_cpu_type`: 서버의 CPU 유형(공유 또는 전용)
* `__meta_hetzner_hcloud_memory_size_gb`: 서버의 메모리양(GB 단위)
* `__meta_hetzner_hcloud_disk_size_gb`: 서버의 디스크 크기(GB 단위)
* `__meta_hetzner_hcloud_private_ipv4_<networkname>`: 주어진 네트워크 안에서 서버의 프라이빗 ipv4 주소
* `__meta_hetzner_hcloud_label_<labelname>`: 서버의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_hetzner_hcloud_labelpresent_<labelname>`: 서버의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됨

아래 레이블은 `role`이 `robot`으로 설정된 타깃에서만 사용할 수 있습니다.

* `__meta_hetzner_robot_datacenter`: 서버의 데이터센터
* `__meta_hetzner_robot_product`: 서버의 제품
* `__meta_hetzner_robot_cancelled`: 서버의 해지 상태

```yaml
# The Hetzner role of entities that should be discovered.
# One of robot or hcloud.
role: <string>

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# The time after which the servers are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# Label selector used to filter the servers when fetching them from the API. See https://docs.hetzner.cloud/#label-selector for more details.
# Only used when role is hcloud.
[ label_selector: <string> ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<http_sd_config>`

HTTP 기반 서비스 디스커버리는 정적 타깃을 설정하는 더 일반적인 방법을 제공하며, 사용자 정의 서비스 디스커버리 메커니즘을 연결하는 인터페이스 역할을 합니다.

0개 이상의 `<static_config>` 목록이 들어 있는 HTTP 엔드포인트에서 타깃을 가져옵니다. 타깃은 HTTP 200 응답으로 회신해야 합니다. HTTP 헤더 `Content-Type`은 `application/json`이어야 하며, 본문은 유효한 JSON이어야 합니다.

예제 응답 본문은 다음과 같습니다.

```json
[
  {
    "targets": [ "<host>", ... ],
    "labels": {
      "<labelname>": "<labelvalue>", ...
    }
  },
  ...
]
```

엔드포인트는 지정된 새로 고침 간격마다 주기적으로 쿼리됩니다. `prometheus_sd_http_failures_total` 카운터 메트릭은 새로 고침 실패 횟수를 추적합니다.

각 타깃에는 [레이블 재지정 단계](#relabel_config) 동안 메타 레이블 `__meta_url`이 있습니다. 그 값은 타깃을 추출한 URL로 설정됩니다.

이 디스커버리 메커니즘을 사용하는 [통합](../../operating/integrations.md#http-service-discovery) 목록이 있습니다.

```yaml
# URL from which the targets are fetched.
url: <string>

# Refresh interval to re-query the endpoint.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<ionos_sd_config>`

IONOS SD 설정을 사용하면 [IONOS Cloud](https://cloud.ionos.com/) API에서 스크레이프 타깃을 가져올 수 있습니다. 이 서비스 디스커버리는 기본적으로 첫 번째 NIC의 IP 주소를 사용하지만, 레이블 재지정으로 바꿀 수 있습니다. [레이블 재지정](#relabel_config) 중에 모든 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_ionos_server_availability_zone`: 서버의 가용 영역
* `__meta_ionos_server_boot_cdrom_id`: 서버가 부팅된 CD-ROM의 ID
* `__meta_ionos_server_boot_image_id`: 서버가 부팅된 부트 이미지 또는 스냅샷의 ID
* `__meta_ionos_server_boot_volume_id`: 부트 볼륨의 ID
* `__meta_ionos_server_cpu_family`: 서버의 CPU 패밀리
* `__meta_ionos_server_id`: 서버의 ID
* `__meta_ionos_server_ip`: 서버에 할당된 모든 IP의 쉼표로 구분된 목록
* `__meta_ionos_server_lifecycle`: 서버 리소스의 수명 주기 상태
* `__meta_ionos_server_name`: 서버의 이름
* `__meta_ionos_server_nic_ip_<nic_name>`: 서버에 연결된 각 NIC의 이름별로 그룹화한 IP의 쉼표로 구분된 목록
* `__meta_ionos_server_servers_id`: 서버가 속한 서버들의 ID
* `__meta_ionos_server_state`: 서버의 실행 상태
* `__meta_ionos_server_type`: 서버의 유형

```yaml
# The unique ID of the data center.
datacenter_id: <string>

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# The time after which the servers are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<kubernetes_sd_config>`

Kubernetes SD 설정을 사용하면 [Kubernetes](https://kubernetes.io/) REST API에서 스크레이프 타깃을 가져오고 항상 클러스터 상태와 동기화된 상태를 유지할 수 있습니다.

타깃을 발견하도록 다음 `role` 유형 중 하나를 설정할 수 있습니다.

#### `node`

`node` 역할은 클러스터 노드마다 타깃을 하나씩 발견하며, 주소의 기본값은 Kubelet의 HTTP 포트입니다. 타깃 주소의 기본값은 `NodeInternalIP`, `NodeExternalIP`, `NodeLegacyHostIP`, `NodeHostName`의 주소 유형 순서로 Kubernetes 노드 객체에 존재하는 첫 번째 주소입니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_kubernetes_node_name`: 노드 객체의 이름
* `__meta_kubernetes_node_provider_id`: 노드 객체에 대한 클라우드 제공업체의 이름
* `__meta_kubernetes_node_condition_<condition_type>`: node.Status.Conditions의 모든 항목에 대해, 소문자로 된 조건 유형이 붙은 레이블. 가능한 값은 `true`, `false`, `unknown`입니다. 예: `__meta_kubernetes_node_condition_ready`, `__meta_kubernetes_node_condition_memorypressure`, `__meta_kubernetes_node_condition_diskpressure`.
* `__meta_kubernetes_node_label_<labelname>`: 노드 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_node_labelpresent_<labelname>`: 노드 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_node_annotation_<annotationname>`: 노드 객체의 각 어노테이션
* `__meta_kubernetes_node_annotationpresent_<annotationname>`: 노드 객체의 각 어노테이션에 대해 `true`
* `__meta_kubernetes_node_address_<address_type>`: 각 노드 주소 유형의 첫 번째 주소(있는 경우)

또한 노드의 `instance` 레이블은 API 서버에서 가져온 노드 이름으로 설정됩니다.

#### `service`

`service` 역할은 각 서비스의 서비스 포트마다 타깃을 하나씩 발견합니다. 일반적으로 서비스의 블랙박스 모니터링에 유용합니다. 주소는 서비스의 Kubernetes DNS 이름과 해당 서비스 포트로 설정됩니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_kubernetes_namespace`: 서비스 객체의 네임스페이스
* `__meta_kubernetes_namespace_label_<labelname>`: 네임스페이스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_labelpresent_<labelname>`: 네임스페이스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotation_<annotationname>`: 네임스페이스 객체의 각 어노테이션. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotationpresent_<annotationname>`: 네임스페이스 객체의 각 어노테이션에 대해 `true`. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_service_annotation_<annotationname>`: 서비스 객체의 각 어노테이션
* `__meta_kubernetes_service_annotationpresent_<annotationname>`: 서비스 객체의 각 어노테이션에 대해 "true"
* `__meta_kubernetes_service_cluster_ip`: 서비스의 클러스터 IP 주소. (ExternalName 유형의 서비스에는 적용되지 않음)
* `__meta_kubernetes_service_loadbalancer_ip`: `spec.loadBalancerIP`에서 가져온 로드 밸런서의 IP 주소. (LoadBalancer 유형의 서비스에 적용됨. 사용 중단됨, 대신 `__meta_kubernetes_service_loadbalancer_ips` 사용)
* `__meta_kubernetes_service_loadbalancer_ips`: `status.loadBalancer.ingress`에서 가져온 로드 밸런서 IP 주소의 쉼표로 구분된 목록으로, 앞뒤에 쉼표가 붙습니다(예: `,192.168.1.15,2001:db8::1,`). 인그레스 IP가 설정되지 않은 경우 비어 있습니다. (LoadBalancer 유형의 서비스에 적용됨)
* `__meta_kubernetes_service_external_name`: 서비스의 DNS 이름. (ExternalName 유형의 서비스에 적용됨)
* `__meta_kubernetes_service_label_<labelname>`: 서비스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_service_labelpresent_<labelname>`: 서비스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_service_name`: 서비스 객체의 이름
* `__meta_kubernetes_service_port_name`: 타깃의 서비스 포트 이름
* `__meta_kubernetes_service_port_number`: 타깃의 서비스 포트 번호
* `__meta_kubernetes_service_port_protocol`: 타깃의 서비스 포트 프로토콜
* `__meta_kubernetes_service_type`: 서비스의 유형

#### `pod`

`pod` 역할은 모든 파드를 발견하고 그 컨테이너를 타깃으로 노출합니다. 컨테이너에 선언된 포트마다 타깃이 하나씩 생성됩니다. 컨테이너에 지정된 포트가 없으면 레이블 재지정으로 포트를 수동으로 추가할 수 있도록 컨테이너마다 포트 없는 타깃이 만들어집니다. 이 경우 `__address__`는 포트 없이 파드 IP로만 설정됩니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_kubernetes_namespace`: 파드 객체의 네임스페이스
* `__meta_kubernetes_namespace_label_<labelname>`: 네임스페이스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_labelpresent_<labelname>`: 네임스페이스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotation_<annotationname>`: 네임스페이스 객체의 각 어노테이션. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotationpresent_<annotationname>`: 네임스페이스 객체의 각 어노테이션에 대해 `true`. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_pod_name`: 파드 객체의 이름
* `__meta_kubernetes_pod_ip`: 파드 객체의 파드 IP
* `__meta_kubernetes_pod_label_<labelname>`: 파드 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_pod_labelpresent_<labelname>`: 파드 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_pod_annotation_<annotationname>`: 파드 객체의 각 어노테이션
* `__meta_kubernetes_pod_annotationpresent_<annotationname>`: 파드 객체의 각 어노테이션에 대해 `true`
* `__meta_kubernetes_pod_container_init`: 컨테이너가 [InitContainer](https://kubernetes.io/docs/concepts/workloads/pods/init-containers/)이면 `true`
* `__meta_kubernetes_pod_container_name`: 타깃 주소가 가리키는 컨테이너의 이름
* `__meta_kubernetes_pod_container_id`: 타깃 주소가 가리키는 컨테이너의 ID. ID의 형식은 `<type>://<container_id>`입니다.
* `__meta_kubernetes_pod_container_image`: 컨테이너가 사용 중인 이미지
* `__meta_kubernetes_pod_container_port_name`: 컨테이너 포트의 이름
* `__meta_kubernetes_pod_container_port_number`: 컨테이너 포트의 번호
* `__meta_kubernetes_pod_container_port_protocol`: 컨테이너 포트의 프로토콜
* `__meta_kubernetes_pod_ready`: 파드의 준비 상태에 따라 `true` 또는 `false`로 설정됩니다.
* `__meta_kubernetes_pod_phase`: [수명 주기](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-phase)의 `Pending`, `Running`, `Succeeded`, `Failed`, `Unknown` 중 하나로 설정됩니다.
* `__meta_kubernetes_pod_node_name`: 파드가 스케줄링된 노드의 이름
* `__meta_kubernetes_pod_host_ip`: 파드 객체의 현재 호스트 IP
* `__meta_kubernetes_pod_uid`: 파드 객체의 UID
* `__meta_kubernetes_pod_controller_kind`: 파드 컨트롤러의 객체 종류
* `__meta_kubernetes_pod_controller_name`: 파드 컨트롤러의 이름
* `__meta_kubernetes_pod_deployment_name`: 파드가 속한 디플로이먼트의 이름. `attach_metadata: {deployment: true}`가 필요합니다.
* `__meta_kubernetes_pod_cronjob_name`: 파드가 속한 크론잡의 이름. `attach_metadata: {cronjob: true}`가 필요합니다.
* `__meta_kubernetes_pod_job_name`: 파드가 속한 잡의 이름. `attach_metadata: {job: true}`가 필요합니다.

#### `endpoints`

`endpoints` 역할은 서비스의 나열된 엔드포인트에서 타깃을 발견합니다. 각 엔드포인트 주소에 대해 포트마다 타깃이 하나씩 발견됩니다. 엔드포인트가 파드로 뒷받침되는 경우, 엔드포인트 포트에 바인딩되지 않은 파드의 추가 컨테이너 포트도 모두 타깃으로 발견됩니다.

Endpoints API는 [Kubernetes v1.33+에서 사용이 중단](https://kubernetes.io/blog/2025/04/24/endpoints-deprecation/)되었으므로, 대신 EndpointSlice를 사용하고 아래의 `endpointslice` 역할로 전환하는 것이 좋습니다.

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_kubernetes_namespace`: 엔드포인트 객체의 네임스페이스
* `__meta_kubernetes_namespace_label_<labelname>`: 네임스페이스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_labelpresent_<labelname>`: 네임스페이스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotation_<annotationname>`: 네임스페이스 객체의 각 어노테이션. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotationpresent_<annotationname>`: 네임스페이스 객체의 각 어노테이션에 대해 `true`. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_endpoints_name`: 엔드포인트 객체의 이름
* `__meta_kubernetes_endpoints_label_<labelname>`: 엔드포인트 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_endpoints_labelpresent_<labelname>`: 엔드포인트 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_endpoints_annotation_<annotationname>`: 엔드포인트 객체의 각 어노테이션
* `__meta_kubernetes_endpoints_annotationpresent_<annotationname>`: 엔드포인트 객체의 각 어노테이션에 대해 `true`
* 엔드포인트 목록에서 직접 발견된 모든 타깃(기반 파드에서 추가로 추론되지 않은 것)에는 다음 레이블이 첨부됩니다.
    * `__meta_kubernetes_endpoint_hostname`: 엔드포인트의 호스트 이름
    * `__meta_kubernetes_endpoint_node_name`: 엔드포인트를 호스팅하는 노드의 이름
    * `__meta_kubernetes_endpoint_ready`: 엔드포인트의 준비 상태에 따라 `true` 또는 `false`로 설정됩니다.
    * `__meta_kubernetes_endpoint_port_name`: 엔드포인트 포트의 이름
    * `__meta_kubernetes_endpoint_port_protocol`: 엔드포인트 포트의 프로토콜
    * `__meta_kubernetes_endpoint_address_target_kind`: 엔드포인트 주소 타깃의 종류
    * `__meta_kubernetes_endpoint_address_target_name`: 엔드포인트 주소 타깃의 이름
* 엔드포인트가 서비스에 속하면 `role: service` 디스커버리의 모든 레이블이 첨부됩니다.
* 파드로 뒷받침되는 모든 타깃에는 `role: pod` 디스커버리의 모든 레이블이 첨부됩니다.

#### `endpointslice`

`endpointslice` 역할은 기존 endpointslice에서 타깃을 발견합니다. endpointslice 객체에서 참조하는 각 엔드포인트 주소에 대해 타깃이 하나씩 발견됩니다. 엔드포인트가 파드로 뒷받침되는 경우, 엔드포인트 포트에 바인딩되지 않은 파드의 추가 컨테이너 포트도 모두 타깃으로 발견됩니다.

이 역할에는 `discovery.k8s.io/v1` API 버전이 필요합니다(Kubernetes v1.21부터 사용 가능).

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_kubernetes_namespace`: endpointslice 객체의 네임스페이스
* `__meta_kubernetes_namespace_label_<labelname>`: 네임스페이스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_labelpresent_<labelname>`: 네임스페이스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotation_<annotationname>`: 네임스페이스 객체의 각 어노테이션. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotationpresent_<annotationname>`: 네임스페이스 객체의 각 어노테이션에 대해 `true`. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_endpointslice_name`: endpointslice 객체의 이름
* `__meta_kubernetes_endpointslice_label_<labelname>`: endpointslice 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_endpointslice_labelpresent_<labelname>`: endpointslice 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_endpointslice_annotation_<annotationname>`: endpointslice 객체의 각 어노테이션
* `__meta_kubernetes_endpointslice_annotationpresent_<annotationname>`: endpointslice 객체의 각 어노테이션에 대해 `true`
* endpointslice 목록에서 직접 발견된 모든 타깃(기반 파드에서 추가로 추론되지 않은 것)에는 다음 레이블이 첨부됩니다.
    * `__meta_kubernetes_endpointslice_address_target_kind`: 참조된 객체의 종류
    * `__meta_kubernetes_endpointslice_address_target_name`: 참조된 객체의 이름
    * `__meta_kubernetes_endpointslice_address_type`: 타깃 주소의 IP 프로토콜 계열
    * `__meta_kubernetes_endpointslice_endpoint_conditions_ready`: 참조된 엔드포인트의 준비 상태에 따라 `true` 또는 `false`로 설정됩니다.
    * `__meta_kubernetes_endpointslice_endpoint_conditions_serving`: 참조된 엔드포인트의 서비스 제공 상태에 따라 `true` 또는 `false`로 설정됩니다.
    * `__meta_kubernetes_endpointslice_endpoint_conditions_terminating`: 참조된 엔드포인트의 종료 중 상태에 따라 `true` 또는 `false`로 설정됩니다.
    * `__meta_kubernetes_endpointslice_endpoint_topology_kubernetes_io_hostname`: 참조된 엔드포인트를 호스팅하는 노드의 이름
    * `__meta_kubernetes_endpointslice_endpoint_topology_present_kubernetes_io_hostname`: 참조된 객체에 kubernetes.io/hostname 어노테이션이 있는지 보여 주는 플래그
    * `__meta_kubernetes_endpointslice_endpoint_hostname`: 참조된 엔드포인트의 호스트 이름
    * `__meta_kubernetes_endpointslice_endpoint_node_name`: 참조된 엔드포인트를 호스팅하는 노드의 이름
    * `__meta_kubernetes_endpointslice_endpoint_zone`: 참조된 엔드포인트가 존재하는 영역
    * `__meta_kubernetes_endpointslice_port`: 참조된 엔드포인트의 포트
    * `__meta_kubernetes_endpointslice_port_name`: 참조된 엔드포인트의 이름 있는 포트
    * `__meta_kubernetes_endpointslice_port_protocol`: 참조된 엔드포인트의 프로토콜
    * `__meta_kubernetes_endpointslice_port_app_protocol`: 참조된 엔드포인트 포트의 애플리케이션 프로토콜(설정된 경우)
* 엔드포인트가 서비스에 속하면 `role: service` 디스커버리의 모든 레이블이 첨부됩니다.
* 파드로 뒷받침되는 모든 타깃에는 `role: pod` 디스커버리의 모든 레이블이 첨부됩니다.

#### `ingress`

`ingress` 역할은 각 인그레스의 경로마다 타깃을 하나씩 발견합니다. 일반적으로 인그레스의 블랙박스 모니터링에 유용합니다. 주소는 인그레스 명세에 지정된 호스트로 설정됩니다.

이 역할에는 `networking.k8s.io/v1` API 버전이 필요합니다(Kubernetes v1.19부터 사용 가능).

사용 가능한 메타 레이블은 다음과 같습니다.

* `__meta_kubernetes_namespace`: 인그레스 객체의 네임스페이스
* `__meta_kubernetes_namespace_label_<labelname>`: 네임스페이스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_labelpresent_<labelname>`: 네임스페이스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotation_<annotationname>`: 네임스페이스 객체의 각 어노테이션. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_namespace_annotationpresent_<annotationname>`: 네임스페이스 객체의 각 어노테이션에 대해 `true`. `attach_metadata: {namespace: true}`가 필요합니다.
* `__meta_kubernetes_ingress_name`: 인그레스 객체의 이름
* `__meta_kubernetes_ingress_label_<labelname>`: 인그레스 객체의 각 레이블. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_ingress_labelpresent_<labelname>`: 인그레스 객체의 각 레이블에 대해 `true`. 지원되지 않는 문자는 밑줄로 변환됩니다.
* `__meta_kubernetes_ingress_annotation_<annotationname>`: 인그레스 객체의 각 어노테이션
* `__meta_kubernetes_ingress_annotationpresent_<annotationname>`: 인그레스 객체의 각 어노테이션에 대해 `true`
* `__meta_kubernetes_ingress_class_name`: 인그레스 명세의 클래스 이름(있는 경우)
* `__meta_kubernetes_ingress_scheme`: 인그레스의 프로토콜 스킴. TLS 설정이 되어 있으면 `https`. 기본값은 `http`입니다.
* `__meta_kubernetes_ingress_host`: 인그레스 명세의 호스트
* `__meta_kubernetes_ingress_path`: 인그레스 명세의 경로. 기본값은 `/`입니다.

Kubernetes 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the Kubernetes API.

# The API server addresses. If left empty, Prometheus is assumed to run inside
# of the cluster and will discover API servers automatically and use the pod's
# CA certificate and bearer token file at /var/run/secrets/kubernetes.io/serviceaccount/.
[ api_server: <host> ]

# The Kubernetes role of entities that should be discovered.
# One of endpoints, endpointslice, service, pod, node, or ingress.
role: <string>

# Optional path to a kubeconfig file.
# Note that api_server and kube_config are mutually exclusive.
[ kubeconfig_file: <filename> ]

# Optional namespace discovery. If omitted, all namespaces are used.
namespaces:
  own_namespace: <boolean>
  names:
    [ - <string> ]

# Optional label and field selectors to limit the discovery process to a subset of available resources.
# See https://kubernetes.io/docs/concepts/overview/working-with-objects/field-selectors/
# and https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/ to learn more about the possible
# filters that can be used. The endpoints role supports pod, service and endpoints selectors.
# The pod role supports node selectors when configured with `attach_metadata: {node: true}`.
# Other roles only support selectors matching the role itself (e.g. node role can only contain node selectors).

# Note: When making decision about using field/label selector make sure that this
# is the best approach - it will prevent Prometheus from reusing single list/watch
# for all scrape configs. This might result in a bigger load on the Kubernetes API,
# because per each selector combination there will be additional LIST/WATCH. On the other hand,
# if you just want to monitor small subset of pods in large cluster it's recommended to use selectors.
# Decision, if selectors should be used or not depends on the particular situation.
[ selectors:
  [ - role: <string>
    [ label: <string> ]
    [ field: <string> ] ]]

# Optional metadata to attach to discovered targets. If omitted, no additional metadata is attached.
attach_metadata:
# Attaches node metadata to discovered targets. Valid for roles: pod, endpoints, endpointslice.
# When set to true, Prometheus must have permissions to list/watch Nodes.
  [ node: <boolean> | default = false ]
# Attaches namespace metadata to discovered targets. Valid for roles: pod, endpoints, endpointslice, service, ingress.
# When set to true, Prometheus must have permissions to list/watch Namespaces.
  [ namespace: <boolean> | default = false ]
# Attaches deployment metadata to discovered pod targets. Valid for role: pod.
# When set to true, Prometheus must have permissions to list/watch ReplicaSets.
# Enables the __meta_kubernetes_pod_deployment_name label.
  [ deployment: <boolean> | default = false ]
# Attaches job metadata to discovered pod targets. Valid for role: pod.
# When set to true, Prometheus must have permissions to list/watch Jobs.
# Enables the __meta_kubernetes_pod_job_name label.
  [ job: <boolean> | default = false ]
# Attaches cronjob metadata to discovered pod targets. Valid for role: pod.
# When set to true, Prometheus must have permissions to list/watch Jobs.
# Enables the __meta_kubernetes_pod_cronjob_name label.
  [ cronjob: <boolean> | default = false ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

Kubernetes용 Prometheus 설정의 자세한 예는 [이 예제 Prometheus 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-kubernetes.yml)을 참고하세요.

Kubernetes 위에서 Prometheus 설정을 자동화하는 서드 파티 [Prometheus Operator](https://github.com/prometheus-operator/prometheus-operator)도 확인해 보면 좋습니다.

### `<kuma_sd_config>`

Kuma SD 설정을 사용하면 [Kuma](https://kuma.io) 컨트롤 플레인에서 스크레이프 타깃을 가져올 수 있습니다.

이 SD는 MADS v1(Monitoring Assignment Discovery Service) xDS API를 통해 Kuma [Dataplane Proxy](https://kuma.io/docs/latest/production/dp-config/dpp/#data-plane-proxy)를 기반으로 "모니터링 할당"을 발견하며, Prometheus가 활성화된 메시 안의 프록시마다 타깃을 만듭니다.

각 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_kuma_mesh`: 프록시의 Mesh 이름
* `__meta_kuma_dataplane`: 프록시의 이름
* `__meta_kuma_service`: 프록시와 연결된 Service의 이름
* `__meta_kuma_label_<tagname>`: 프록시의 각 태그

Kuma MonitoringAssignment 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# Address of the Kuma Control Plane's MADS xDS server.
server: <string>

# Client id is used by Kuma Control Plane to compute Monitoring Assignment for specific Prometheus backend.
# This is useful when migrating between multiple Prometheus backends, or having separate backend for each Mesh.
# When not specified, system hostname/fqdn will be used if available, if not `prometheus` will be used.
[ client_id: <string> ]

# The time to wait between polling update requests.
[ refresh_interval: <duration> | default = 30s ]

# The time after which the monitoring assignments are refreshed.
[ fetch_timeout: <duration> | default = 2m ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

[레이블 재지정 단계](#relabel_config)는 프록시와 사용자 정의 태그를 필터링하는 데 권장되는 더 강력한 방법입니다.

### `<lightsail_sd_config>`

Lightsail SD 설정을 사용하면 [AWS Lightsail](https://aws.amazon.com/lightsail/) 인스턴스에서 스크레이프 타깃을 가져올 수 있습니다. 기본적으로 프라이빗 IP 주소를 사용하지만, 레이블 재지정으로 퍼블릭 IP 주소로 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_lightsail_availability_zone`: 인스턴스가 실행 중인 가용 영역
* `__meta_lightsail_blueprint_id`: Lightsail 블루프린트 ID
* `__meta_lightsail_bundle_id`: Lightsail 번들 ID
* `__meta_lightsail_instance_name`: Lightsail 인스턴스의 이름
* `__meta_lightsail_instance_state`: Lightsail 인스턴스의 상태
* `__meta_lightsail_instance_support_code`: Lightsail 인스턴스의 지원 코드
* `__meta_lightsail_ipv6_addresses`: 인스턴스의 네트워크 인터페이스에 할당된 IPv6 주소의 쉼표로 구분된 목록(있는 경우)
* `__meta_lightsail_private_ip`: 인스턴스의 프라이빗 IP 주소
* `__meta_lightsail_public_ip`: 인스턴스의 퍼블릭 IP 주소(사용 가능한 경우)
* `__meta_lightsail_region`: 인스턴스의 리전
* `__meta_lightsail_tag_<tagkey>`: 인스턴스의 각 태그 값

Lightsail 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the Lightsail API.

# The AWS region. If blank, the region from the instance metadata is used.
[ region: <string> ]

# Custom endpoint to be used.
[ endpoint: <string> ]

# The AWS API keys. If blank, the environment variables `AWS_ACCESS_KEY_ID`
# and `AWS_SECRET_ACCESS_KEY` are used.
[ access_key: <string> ]
[ secret_key: <secret> ]
# Named AWS profile used to connect to the API.
[ profile: <string> ]

# AWS Role ARN, an alternative to using AWS API keys.
[ role_arn: <string> ]

# Optional External ID that can go along with role_arn.
[ external_id: <string> ]

# Refresh interval to re-read the instance list.
[ refresh_interval: <duration> | default = 60s ]

# The port to scrape metrics from. If using the public IP address, this must
# instead be specified in the relabeling rule.
[ port: <int> | default = 80 ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<linode_sd_config>`

Linode SD 설정을 사용하면 [Linode](https://www.linode.com/)의 Linode APIv4에서 스크레이프 타깃을 가져올 수 있습니다. 이 서비스 디스커버리는 기본적으로 퍼블릭 IPv4 주소를 사용하지만, [Prometheus linode-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-linode.yml)에서 보여 주듯이 레이블 재지정으로 바꿀 수 있습니다.

Linode APIv4 토큰은 `linodes:read_only`, `ips:read_only`, `events:read_only` 범위로 만들어야 합니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_linode_instance_id`: Linode 인스턴스의 ID
* `__meta_linode_instance_label`: Linode 인스턴스의 레이블
* `__meta_linode_image`: Linode 인스턴스 이미지의 슬러그
* `__meta_linode_private_ipv4`: Linode 인스턴스의 프라이빗 IPv4
* `__meta_linode_public_ipv4`: Linode 인스턴스의 퍼블릭 IPv4
* `__meta_linode_public_ipv6`: Linode 인스턴스의 퍼블릭 IPv6
* `__meta_linode_private_ipv4_rdns`: Linode 인스턴스의 첫 번째 프라이빗 IPv4에 대한 역방향 DNS
* `__meta_linode_public_ipv4_rdns`: Linode 인스턴스의 첫 번째 퍼블릭 IPv4에 대한 역방향 DNS
* `__meta_linode_public_ipv6_rdns`: Linode 인스턴스의 첫 번째 퍼블릭 IPv6에 대한 역방향 DNS
* `__meta_linode_region`: Linode 인스턴스의 리전
* `__meta_linode_type`: Linode 인스턴스의 유형
* `__meta_linode_status`: Linode 인스턴스의 상태
* `__meta_linode_tags`: 태그 구분자로 연결한 Linode 인스턴스의 태그 목록
* `__meta_linode_group`: Linode 인스턴스가 속한 표시 그룹
* `__meta_linode_gpus`: Linode 인스턴스의 GPU 수
* `__meta_linode_hypervisor`: Linode 인스턴스를 구동하는 가상화 소프트웨어
* `__meta_linode_backups`: Linode 인스턴스의 백업 서비스 상태
* `__meta_linode_specs_disk_bytes`: Linode 인스턴스가 사용할 수 있는 저장 공간의 양
* `__meta_linode_specs_memory_bytes`: Linode 인스턴스가 사용할 수 있는 RAM의 양
* `__meta_linode_specs_vcpus`: 이 Linode가 사용할 수 있는 VCPU 수
* `__meta_linode_specs_transfer_bytes`: Linode 인스턴스에 매월 할당되는 네트워크 전송량
* `__meta_linode_extra_ips`: 태그 구분자로 연결한, Linode 인스턴스에 할당된 모든 추가 IPv4 주소 목록
* `__meta_linode_ipv6_ranges`: 태그 구분자로 연결한, Linode 인스턴스에 할당된 마스크가 있는 IPv6 범위 목록

```yaml

# Optional region to filter on.
[ region: <string> ]

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# The string by which Linode Instance tags are joined into the tag label.
[ tag_separator: <string> | default = , ]

# The time after which the linode instances are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<marathon_sd_config>`

Marathon SD 설정을 사용하면 [Marathon](https://github.com/d2iq-archive/marathon) REST API로 스크레이프 타깃을 가져올 수 있습니다. Prometheus는 현재 실행 중인 태스크를 찾기 위해 주기적으로 REST 엔드포인트를 확인하고, 정상 태스크가 하나 이상 있는 모든 앱에 대해 타깃 그룹을 만듭니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_marathon_app`: 앱의 이름(슬래시는 대시로 대체됨)
* `__meta_marathon_image`: 사용한 Docker 이미지의 이름(사용 가능한 경우)
* `__meta_marathon_task`: Mesos 태스크의 ID
* `__meta_marathon_app_label_<labelname>`: 앱에 첨부된 모든 Marathon 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_marathon_port_definition_label_<labelname>`: 포트 정의 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_marathon_port_mapping_label_<labelname>`: 포트 매핑 레이블. 지원되지 않는 문자는 밑줄로 변환됨
* `__meta_marathon_port_index`: 포트 인덱스 번호(예: `PORT1`이면 `1`)

Marathon 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# List of URLs to be used to contact Marathon servers.
# You need to provide at least one server URL.
servers:
  - <string>

# Polling interval
[ refresh_interval: <duration> | default = 30s ]

# Optional authentication information for token-based authentication
# https://web.archive.org/web/20190718110036/https://docs.mesosphere.com/1.11/security/ent/iam-api/#passing-an-authentication-token
# It is mutually exclusive with `auth_token_file` and other authentication mechanisms.
[ auth_token: <secret> ]

# Optional authentication information for token-based authentication
# https://web.archive.org/web/20190718110036/https://docs.mesosphere.com/1.11/security/ent/iam-api/#passing-an-authentication-token
# It is mutually exclusive with `auth_token` and other authentication mechanisms.
[ auth_token_file: <filename> ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

기본적으로 Prometheus는 Marathon에 나열된 모든 앱을 스크레이프합니다. 모든 서비스가 Prometheus 메트릭을 제공하지는 않는다면, Marathon 레이블과 Prometheus 레이블 재지정을 사용해 실제로 스크레이프할 인스턴스를 제어할 수 있습니다. Marathon 앱과 Prometheus 설정을 구성하는 실용적인 예는 [Prometheus marathon-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-marathon.yml)을 참고하세요.

기본적으로 모든 앱은 Prometheus에서 하나의 작업(설정 파일에 지정된 작업)으로 표시되며, 이 역시 레이블 재지정으로 바꿀 수 있습니다.

### `<nerve_sd_config>`

Nerve SD 설정을 사용하면 [Zookeeper](https://zookeeper.apache.org/)에 저장된 [AirBnB의 Nerve](https://github.com/airbnb/nerve)에서 스크레이프 타깃을 가져올 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_nerve_path`: Zookeeper에 있는 엔드포인트 노드의 전체 경로
* `__meta_nerve_endpoint_host`: 엔드포인트의 호스트
* `__meta_nerve_endpoint_port`: 엔드포인트의 포트
* `__meta_nerve_endpoint_name`: 엔드포인트의 이름

```yaml
# The Zookeeper servers.
servers:
  - <host>
# Paths can point to a single service, or the root of a tree of services.
paths:
  - <string>
[ timeout: <duration> | default = 10s ]
```
### `<nomad_sd_config>`

Nomad SD 설정을 사용하면 [Nomad](https://www.nomadproject.io/)의 Service API에서 스크레이프 타깃을 가져올 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_nomad_address`: 타깃의 서비스 주소
* `__meta_nomad_dc`: 타깃의 데이터센터 이름
* `__meta_nomad_namespace`: 타깃의 네임스페이스
* `__meta_nomad_node_id`: 타깃에 정의된 노드 이름
* `__meta_nomad_service`: 타깃이 속한 서비스의 이름
* `__meta_nomad_service_address`: 타깃의 서비스 주소
* `__meta_nomad_service_id`: 타깃의 서비스 ID
* `__meta_nomad_service_port`: 타깃의 서비스 포트
* `__meta_nomad_tags`: 태그 구분자로 연결한 타깃의 태그 목록

```yaml
# The information to access the Nomad API. It is to be defined
# as the Nomad documentation requires.
[ allow_stale: <boolean> | default = true ]
[ namespace: <string> | default = default ]
[ refresh_interval: <duration> | default = 60s ]
[ region: <string> | default = global ]
# The URL to connect to the API.
[ server: <string> | default = http://localhost:4646 ]
[ tag_separator: <string> | default = , ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<oci_sd_config>`

OCI SD 설정을 사용하면 Oracle Cloud Infrastructure(OCI) 컴퓨트 인스턴스에서 스크레이프 타깃을 가져올 수 있습니다. 기본 VNIC의 프라이빗 IP가 기본 주소로 사용됩니다. 프라이빗 IP가 없으면 퍼블릭 IP를 대신 사용하고, 둘 다 없으면 기본 VNIC의 첫 번째 IPv6 주소를 사용합니다.

다음 OCI IAM 정책이 필요합니다. API 키 인증(사용자 자격 증명)의 경우는 다음과 같습니다.

```text
Allow group <group-name> to read instances in tenancy
Allow group <group-name> to read compartments in tenancy
Allow group <group-name> to read vnic-attachments in tenancy
Allow group <group-name> to read vnics in tenancy
```

인스턴스 주체 인증(OCI 컴퓨트에서 실행 중인 Prometheus)의 경우는 다음과 같습니다.

```text
Allow dynamic-group <dynamic-group-name> to read instances in tenancy
Allow dynamic-group <dynamic-group-name> to read compartments in tenancy
Allow dynamic-group <dynamic-group-name> to read vnic-attachments in tenancy
Allow dynamic-group <dynamic-group-name> to read vnics in tenancy
```

[레이블 재지정](#relabel_config) 중에 모든 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_oci_availability_domain`: 인스턴스의 가용성 도메인(예: `US-ASHBURN-AD-1`)
* `__meta_oci_compartment_id`: 인스턴스가 속한 컴파트먼트의 OCID
* `__meta_oci_defined_tag_<namespace>_<key>`: 인스턴스의 각 정의된 태그. 스칼라 값(문자열, 숫자, 불리언)은 문자열로 변환되고, 스칼라가 아닌 값은 버려집니다.
* `__meta_oci_fault_domain`: 인스턴스의 장애 도메인(예: `FAULT-DOMAIN-1`)
* `__meta_oci_hostname_label`: 기본 VNIC의 호스트 이름 레이블(할당된 경우)
* `__meta_oci_image_id`: 인스턴스가 시작된 이미지의 OCID
* `__meta_oci_instance_id`: 인스턴스의 OCID
* `__meta_oci_instance_name`: 인스턴스의 표시 이름
* `__meta_oci_instance_shape`: 인스턴스의 셰이프(예: `VM.Standard.E4.Flex`)
* `__meta_oci_instance_state`: 인스턴스의 수명 주기 상태(예: `RUNNING`, `STOPPED`, `TERMINATED`). 관심 있는 상태만 스크레이프하도록 제한하려면 레이블 재지정을 사용하세요.
* `__meta_oci_ipv6_addresses`: 기본 VNIC의 IPv6 주소로, 쉼표로 구분되고 앞뒤에 쉼표가 붙습니다(예: `,2001:db8::1,2001:db8::2,`). 할당된 주소가 없으면 비어 있습니다.
* `__meta_oci_private_ip`: 기본 VNIC의 프라이빗 IP 주소
* `__meta_oci_public_ip`: 기본 VNIC의 퍼블릭 IP 주소(할당된 경우)
* `__meta_oci_region`: OCI 리전 식별자(예: `us-ashburn-1`)
* `__meta_oci_tag_<key>`: 인스턴스의 각 자유 형식 태그
* `__meta_oci_tenancy_id`: 인스턴스가 속한 테넌시의 OCID
* `__meta_oci_vnic_id`: 기본 VNIC의 OCID

태그와 네임스페이스 이름에서 `[a-zA-Z0-9_]`를 벗어난 모든 문자는 밑줄로 대체되며, 대소문자는 유지됩니다. 예를 들어 `appOwner`라는 자유 형식 태그는 `__meta_oci_tag_appOwner`로 노출되고, 네임스페이스 `Operations`에 있는 키가 `Cost Center`인 정의된 태그는 `__meta_oci_defined_tag_Operations_Cost_Center`로 노출됩니다. 대소문자가 유지되므로 대소문자만 다른 태그 키(`Env`와 `env`)는 서로 다른 레이블이 됩니다.

특정 태그가 있는 인스턴스로 타깃을 제한하려면, 관련 `__meta_oci_tag_*` 또는 `__meta_oci_defined_tag_*` 레이블과 일치하는 `keep` 또는 `drop` 동작과 함께 [`relabel_configs`](#relabel_config)를 사용하세요.

확인할 수 있는 기본 VNIC IP가 없는(프라이빗도 퍼블릭도 없는) 타깃은 스크레이프할 수 없는 `:<port>` 주소를 내보내지 않도록 버려집니다. 사용하는 주소는 프라이빗 IP가 있으면 프라이빗 IP이고, 없으면 퍼블릭 IP로 대체됩니다.

```yaml
# Authentication method. Supported values: "api_key" (default), "instance_principal".
# "instance_principal" uses IMDS-based credentials and requires no credential fields;
# it is the recommended method when Prometheus runs on OCI compute.
[ auth: <string> | default = "api_key" ]

# API key auth fields. Required when auth is "api_key".
[ tenancy: <string> ]
[ user: <string> ]
[ fingerprint: <string> ]
[ key_file: <string> ]
# Passphrase for the private key. Mutually exclusive with key_passphrase_file.
[ key_passphrase: <secret> ]
# Path to a file containing the passphrase for the private key. Mutually
# exclusive with key_passphrase. The file is read at configuration load
# time; rotating the file requires reloading Prometheus.
[ key_passphrase_file: <string> ]

# OCI region identifier. Required.
region: <string>

# Explicit list of compartment OCIDs to scan. When empty, all active
# compartments reachable from the tenancy root are discovered automatically
# via the OCI Identity API using a breadth-first walk. Compartments that
# cannot be listed due to missing permissions are skipped with a warning so
# that a single permission gap does not abort the walk.
[ compartments:
  [ - <string> ... ] ]

# Authentication information used to authenticate to the API server.
# Note that `basic_auth`, `authorization`, and `oauth2` options are
# mutually exclusive. `password` and `password_file` are mutually exclusive.
# It is mostly useful to configure `proxy_url`, `tls_config`, and the
# underlying HTTP transport when targeting OCI through a corporate proxy
# or with a custom CA bundle.
# Optional HTTP basic authentication information, currently not supported by OCI.
[ basic_auth: <basic_auth> ]
# Optional `Authorization` header configuration, currently not supported by OCI.
[ authorization: <authorization> ]
# Optional OAuth 2.0 configuration, currently not supported by OCI.
[ oauth2: <oauth2> ]

# Optional proxy URL.
[ proxy_url: <string> ]
# Comma-separated string that can contain IPs, CIDR notation, domain names
# that should be excluded from proxying. IP and domain names can
# contain port numbers.
[ no_proxy: <string> ]
# Use proxy URL indicated by environment variables (HTTP_PROXY, HTTPS_PROXY, NO_PROXY, and their lowercase versions)
[ proxy_from_environment: <boolean> | default = false ]
# Specifies headers to send to proxies during CONNECT requests.
[ proxy_connect_header:
  [ <string>: [<secret>, ...] ] ]

# Configure whether HTTP requests follow HTTP 3xx redirects.
[ follow_redirects: <boolean> | default = true ]

# Whether to enable HTTP2.
[ enable_http2: <boolean> | default = true ]

# Configures the TLS settings.
tls_config:
  [ <tls_config> ]

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# The time after which the instances are refreshed.
[ refresh_interval: <duration> | default = 60s ]
```

### `<serverset_sd_config>`

Serverset SD 설정을 사용하면 [Zookeeper](https://zookeeper.apache.org/)에 저장된 [Serverset](https://github.com/twitter/finagle/tree/develop/finagle-serversets)에서 스크레이프 타깃을 가져올 수 있습니다. Serverset은 [Finagle](https://twitter.github.io/finagle/)과 [Aurora](https://aurora.apache.org/)에서 흔히 사용됩니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_serverset_path`: Zookeeper에 있는 serverset 멤버 노드의 전체 경로
* `__meta_serverset_endpoint_host`: 기본 엔드포인트의 호스트
* `__meta_serverset_endpoint_port`: 기본 엔드포인트의 포트
* `__meta_serverset_endpoint_host_<endpoint>`: 주어진 엔드포인트의 호스트
* `__meta_serverset_endpoint_port_<endpoint>`: 주어진 엔드포인트의 포트
* `__meta_serverset_shard`: 멤버의 샤드 번호
* `__meta_serverset_status`: 멤버의 상태

```yaml
# The Zookeeper servers.
servers:
  - <host>
# Paths can point to a single serverset, or the root of a tree of serversets.
paths:
  - <string>
[ timeout: <duration> | default = 10s ]
```

Serverset 데이터는 JSON 형식이어야 하며, Thrift 형식은 현재 지원되지 않습니다.

### `<stackit_sd_config>`

[STACKIT](https://www.stackit.de/de/) SD 설정을 사용하면 다양한 API에서 스크레이프 타깃을 가져올 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_stackit_project`: 서버가 속한 프로젝트의 ID
* `__meta_stackit_availability_zone`: 서버의 가용 영역
* `__meta_stackit_label_<labelname>`: 서버의 각 레이블. 지원되지 않는 문자는 밑줄로 대체됨
* `__meta_stackit_labelpresent_<labelname>`: 서버의 각 레이블에 대해 "true". 지원되지 않는 문자는 밑줄로 대체됨
* `__meta_stackit_private_ipv4_<networkname>`: 주어진 네트워크 안에서 서버의 프라이빗 ipv4 주소
* `__meta_stackit_public_ipv4`: 서버의 퍼블릭 ipv4 주소
* `__meta_stackit_id`: 타깃의 ID
* `__meta_stackit_type`: 타깃의 유형 또는 브랜드
* `__meta_stackit_name`: 서버 이름
* `__meta_stackit_status`: 서버의 현재 상태
* `__meta_stackit_power_status`: 서버의 전원 상태

STACKIT 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The STACKIT project
project: <string>

# STACKIT region to use. No automatic discovery of the region is done.
[ region: <string> | default = "eu01" ]

# Custom API endpoint to be used. Format scheme://host:port
[ endpoint: <string> ]

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# Raw private key string used for authenticating a service account
[ private_key: <string> ]

# Path to a file containing the raw private key string
[ private_key_path: <string> ]

# Full JSON-formatted service account key used for authentication
[ service_account_key: <string> ]

# Path to a file containing the JSON-formatted service account key
[ service_account_key_path: <string> ]

# Path to a file containing STACKIT credentials.
[ credentials_file_path: <string> ]

# The time after which the servers are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

[서비스 계정 키](https://docs.stackit.cloud/platform/access-and-identity/service-accounts/how-tos/manage-service-account-keys/)는 `http_config`를 통해 설정할 수 있습니다. STACKIT 서비스 계정 json의 값을 oauth2 설정에 매핑하면 됩니다.

주어진 서비스 계정 json이 다음과 같을 때,

```json
{
  //....
  "credentials": {
    "kid": "6a7c3b36-xxxxxxxx",
    "iss": "xxxx@sa.stackit.cloud",
    "sub": "af2c2336-xxxxxxxx",
    "aud": "https://stackit-service-account-prod.apps.01.cf.eu01.stackit.cloud",
    "privateKey": "-----BEGIN PRIVATE KEY-----xxxx"
  }
}
```

프로퍼티는 다음과 같이 매핑할 수 있습니다.

```yaml
stackit_sd_configs:
- oauth2:
    client_id: <credentials.sub>
    client_certificate_key: <credentials.privateKey>
    client_certificate_key_id: <credentials.kid>
    iss: <credentials.iss>
    audience: <credentials.aud>
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer"
    token_url: "https://service-account.api.stackit.cloud/token"
    signature_algorithm: RS512
```

### `<triton_sd_config>`

[Triton](https://github.com/joyent/triton) SD 설정을 사용하면 [Container Monitor](https://github.com/joyent/rfd/blob/master/rfd/0027/README.md) 디스커버리 엔드포인트에서 스크레이프 타깃을 가져올 수 있습니다.

타깃을 발견하도록 다음 `<triton_role>` 유형 중 하나를 설정할 수 있습니다.

#### `container`

`container` 역할은 `account`가 소유한 "가상 머신"마다 타깃을 하나씩 발견합니다. 이는 SmartOS 존 또는 lx/KVM/bhyve 브랜드 존입니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_triton_groups`: 쉼표 구분자로 연결한, 타깃이 속한 그룹의 목록
* `__meta_triton_machine_alias`: 타깃 컨테이너의 별칭
* `__meta_triton_machine_brand`: 타깃 컨테이너의 브랜드
* `__meta_triton_machine_id`: 타깃 컨테이너의 UUID
* `__meta_triton_machine_image`: 타깃 컨테이너의 이미지 유형
* `__meta_triton_server_id`: 타깃 컨테이너가 실행 중인 서버의 UUID

#### `cn`

`cn` 역할은 Triton 인프라를 구성하는 컴퓨트 노드("서버" 또는 "글로벌 존"이라고도 함)마다 타깃을 하나씩 발견합니다. `account`는 Triton 운영자여야 하며, 현재 `container`를 하나 이상 소유하고 있어야 합니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_triton_machine_alias`: 타깃의 호스트 이름(triton-cmon 1.7.0 이상 필요)
* `__meta_triton_machine_id`: 타깃의 UUID

Triton 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The information to access the Triton discovery API.

# The account to use for discovering new targets.
account: <string>

# The type of targets to discover, can be set to:
# * "container" to discover virtual machines (SmartOS zones, lx/KVM/bhyve branded zones) running on Triton
# * "cn" to discover compute nodes (servers/global zones) making up the Triton infrastructure
[ role: <string> | default = "container" ]

# The DNS suffix which should be applied to target.
dns_suffix: <string>

# The Triton discovery endpoint (e.g. 'cmon.us-east-3b.triton.zone'). This is
# often the same value as dns_suffix.
endpoint: <string>

# A list of groups for which targets are retrieved, only supported when `role` == `container`.
# If omitted all containers owned by the requesting account are scraped.
groups:
  [ - <string> ... ]

# The port to use for discovery and metric scraping.
[ port: <int> | default = 9163 ]

# The interval which should be used for refreshing targets.
[ refresh_interval: <duration> | default = 60s ]

# The Triton discovery API version.
[ version: <int> | default = 1 ]

# TLS configuration.
tls_config:
  [ <tls_config> ]
```

### `<eureka_sd_config>`

Eureka SD 설정을 사용하면 [Eureka](https://github.com/Netflix/eureka) REST API로 스크레이프 타깃을 가져올 수 있습니다. Prometheus는 주기적으로 REST 엔드포인트를 확인하고 모든 앱 인스턴스에 대해 타깃을 만듭니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_eureka_app_name`: 앱의 이름
* `__meta_eureka_app_instance_id`: 앱 인스턴스의 ID
* `__meta_eureka_app_instance_hostname`: 인스턴스의 호스트 이름
* `__meta_eureka_app_instance_homepage_url`: 앱 인스턴스의 홈페이지 URL
* `__meta_eureka_app_instance_statuspage_url`: 앱 인스턴스의 상태 페이지 URL
* `__meta_eureka_app_instance_healthcheck_url`: 앱 인스턴스의 헬스 체크 URL
* `__meta_eureka_app_instance_ip_addr`: 앱 인스턴스의 IP 주소
* `__meta_eureka_app_instance_vip_address`: 앱 인스턴스의 VIP 주소
* `__meta_eureka_app_instance_secure_vip_address`: 앱 인스턴스의 보안 VIP 주소
* `__meta_eureka_app_instance_status`: 앱 인스턴스의 상태
* `__meta_eureka_app_instance_port`: 앱 인스턴스의 포트
* `__meta_eureka_app_instance_port_enabled`: 앱 인스턴스의 포트 활성화 여부
* `__meta_eureka_app_instance_secure_port`: 앱 인스턴스의 보안 포트 주소
* `__meta_eureka_app_instance_secure_port_enabled`: 앱 인스턴스의 보안 포트
* `__meta_eureka_app_instance_country_id`: 앱 인스턴스의 국가 ID
* `__meta_eureka_app_instance_metadata_<metadataname>`: 앱 인스턴스 메타데이터
* `__meta_eureka_app_instance_datacenterinfo_name`: 앱 인스턴스의 데이터센터 이름
* `__meta_eureka_app_instance_datacenterinfo_<metadataname>`: 데이터센터 메타데이터

Eureka 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The URL to connect to the Eureka server.
server: <string>

# Refresh interval to re-read the app instance list.
[ refresh_interval: <duration> | default = 30s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

Eureka 앱과 Prometheus 설정을 구성하는 실용적인 예는 [Prometheus eureka-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-eureka.yml)을 참고하세요.

### `<scaleway_sd_config>`

Scaleway SD 설정을 사용하면 [Scaleway 인스턴스](https://www.scaleway.com/en/virtual-instances/)와 [베어메탈 서비스](https://www.scaleway.com/en/bare-metal-servers/)에서 스크레이프 타깃을 가져올 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

#### 인스턴스 역할

* `__meta_scaleway_instance_boot_type`: 서버의 부트 유형
* `__meta_scaleway_instance_hostname`: 서버의 호스트 이름
* `__meta_scaleway_instance_id`: 서버의 ID
* `__meta_scaleway_instance_image_arch`: 서버 이미지의 아키텍처
* `__meta_scaleway_instance_image_id`: 서버 이미지의 ID
* `__meta_scaleway_instance_image_name`: 서버 이미지의 이름
* `__meta_scaleway_instance_location_cluster_id`: 서버 위치의 클러스터 ID
* `__meta_scaleway_instance_location_hypervisor_id`: 서버 위치의 하이퍼바이저 ID
* `__meta_scaleway_instance_location_node_id`: 서버 위치의 노드 ID
* `__meta_scaleway_instance_name`: 서버의 이름
* `__meta_scaleway_instance_organization_id`: 서버의 조직
* `__meta_scaleway_instance_private_ipv4`: 서버의 프라이빗 IPv4 주소
* `__meta_scaleway_instance_project_id`: 서버의 프로젝트 ID
* `__meta_scaleway_instance_public_ipv4`: 서버의 퍼블릭 IPv4 주소
* `__meta_scaleway_instance_public_ipv6`: 서버의 퍼블릭 IPv6 주소
* `__meta_scaleway_instance_public_ipv4_addresses`: 서버의 퍼블릭 IPv4 주소들
* `__meta_scaleway_instance_public_ipv6_addresses`: 서버의 퍼블릭 IPv6 주소들
* `__meta_scaleway_instance_region`: 서버의 리전
* `__meta_scaleway_instance_security_group_id`: 서버 보안 그룹의 ID
* `__meta_scaleway_instance_security_group_name`: 서버 보안 그룹의 이름
* `__meta_scaleway_instance_status`: 서버의 상태
* `__meta_scaleway_instance_tags`: 태그 구분자로 연결한 서버의 태그 목록
* `__meta_scaleway_instance_type`: 서버의 상용 유형
* `__meta_scaleway_instance_zone`: 서버의 영역(예: `fr-par-1`, 전체 목록은 [여기](https://developers.scaleway.com/en/products/instance/api/#introduction))

이 역할은 프라이빗 IPv4, 퍼블릭 IPv4, 퍼블릭 IPv6 순서로 찾은 첫 번째 주소를 사용합니다. 이는 [Prometheus scaleway-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-scaleway.yml)에서 보여 주듯이 레이블 재지정으로 바꿀 수 있습니다. 레이블 재지정 전에 인스턴스에 주소가 없으면 타깃 목록에 추가되지 않으며 레이블을 재지정할 수도 없습니다.

#### 베어메탈 역할

* `__meta_scaleway_baremetal_id`: 서버의 ID
* `__meta_scaleway_baremetal_public_ipv4`: 서버의 퍼블릭 IPv4 주소
* `__meta_scaleway_baremetal_public_ipv6`: 서버의 퍼블릭 IPv6 주소
* `__meta_scaleway_baremetal_name`: 서버의 이름
* `__meta_scaleway_baremetal_os_name`: 서버의 운영 체제 이름
* `__meta_scaleway_baremetal_os_version`: 서버의 운영 체제 버전
* `__meta_scaleway_baremetal_project_id`: 서버의 프로젝트 ID
* `__meta_scaleway_baremetal_status`: 서버의 상태
* `__meta_scaleway_baremetal_tags`: 태그 구분자로 연결한 서버의 태그 목록
* `__meta_scaleway_baremetal_type`: 서버의 상용 유형
* `__meta_scaleway_baremetal_zone`: 서버의 영역(예: `fr-par-1`, 전체 목록은 [여기](https://developers.scaleway.com/en/products/instance/api/#introduction))

이 역할은 기본적으로 퍼블릭 IPv4 주소를 사용합니다. 이는 [Prometheus scaleway-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-scaleway.yml)에서 보여 주듯이 레이블 재지정으로 바꿀 수 있습니다.

Scaleway 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# Access key to use. https://console.scaleway.com/project/credentials
access_key: <string>

# Secret key to use when listing targets. https://console.scaleway.com/project/credentials
# It is mutually exclusive with `secret_key_file`.
[ secret_key: <secret> ]

# Sets the secret key with the credentials read from the configured file.
# It is mutually exclusive with `secret_key`.
[ secret_key_file: <filename> ]

# Project ID of the targets.
project_id: <string>

# Role of the targets to retrieve. Must be `instance` or `baremetal`.
role: <string>

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# API URL to use when doing the server listing requests.
[ api_url: <string> | default = "https://api.scaleway.com" ]

# Zone is the availability zone of your targets (e.g. fr-par-1).
[ zone: <string> | default = fr-par-1 ]

# NameFilter specify a name filter (works as a LIKE) to apply on the server listing request.
[ name_filter: <string> ]

# TagsFilter specify a tag filter (a server needs to have all defined tags to be listed) to apply on the server listing request.
tags_filter:
[ - <string> ]

# Refresh interval to re-read the targets list.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<uyuni_sd_config>`

Uyuni SD 설정을 사용하면 [Uyuni](https://www.uyuni-project.org/) API를 통해 관리되는 시스템에서 스크레이프 타깃을 가져올 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_uyuni_endpoint_name`: 애플리케이션 엔드포인트의 이름
* `__meta_uyuni_exporter`: 타깃의 메트릭을 노출하는 익스포터
* `__meta_uyuni_groups`: 타깃의 시스템 그룹
* `__meta_uyuni_metrics_path`: 타깃의 메트릭 경로
* `__meta_uyuni_minion_hostname`: Uyuni 클라이언트의 호스트 이름
* `__meta_uyuni_primary_fqdn`: Uyuni 클라이언트의 기본 FQDN
* `__meta_uyuni_proxy_module`: 타깃에 *Exporter Exporter* 프록시가 설정된 경우 모듈 이름
* `__meta_uyuni_scheme`:  요청에 사용하는 프로토콜 스킴
* `__meta_uyuni_system_id`: 클라이언트의 시스템 ID

Uyuni 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# The URL to connect to the Uyuni server.
server: <string>

# Credentials are used to authenticate the requests to Uyuni API.
username: <string>
password: <secret>

# The entitlement string to filter eligible systems.
[ entitlement: <string> | default = monitoring_entitled ]

# The string by which Uyuni group names are joined into the groups label.
[ separator: <string> | default = , ]

# Refresh interval to re-read the managed targets list.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

Uyuni Prometheus 설정을 구성하는 실용적인 예는 [Prometheus uyuni-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-uyuni.yml)을 참고하세요.

### `<vultr_sd_config>`

Vultr SD 설정을 사용하면 [Vultr](https://www.vultr.com/)에서 스크레이프 타깃을 가져올 수 있습니다.

이 서비스 디스커버리는 기본적으로 메인 IPv4 주소를 사용하며, [Prometheus vultr-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-vultr.yml)에서 보여 주듯이 레이블 재지정으로 바꿀 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_vultr_instance_id` : Vultr 인스턴스의 고유 ID
* `__meta_vultr_instance_label` : 이 인스턴스에 대해 사용자가 제공한 레이블
* `__meta_vultr_instance_os` : 운영 체제 이름
* `__meta_vultr_instance_os_id` : 이 인스턴스가 사용하는 운영 체제 ID
* `__meta_vultr_instance_region` : 인스턴스가 위치한 리전 ID
* `__meta_vultr_instance_plan` : 플랜의 고유 ID
* `__meta_vultr_instance_main_ip` : 메인 IPv4 주소
* `__meta_vultr_instance_internal_ip` : 프라이빗 IP 주소
* `__meta_vultr_instance_main_ipv6` : 메인 IPv6 주소
* `__meta_vultr_instance_features` : 인스턴스에서 사용할 수 있는 기능 목록
* `__meta_vultr_instance_tags` : 인스턴스와 연결된 태그 목록
* `__meta_vultr_instance_hostname` : 이 인스턴스의 호스트 이름
* `__meta_vultr_instance_server_status` : 서버 헬스 상태
* `__meta_vultr_instance_vcpu_count` : vCPU 수
* `__meta_vultr_instance_ram_mb` : MB 단위의 RAM 용량
* `__meta_vultr_instance_disk_gb` : GB 단위의 디스크 크기
* `__meta_vultr_instance_allowed_bandwidth_gb` : GB 단위의 월간 대역폭 할당량

```yaml
# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# The time after which the instances are refreshed.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

### `<outscale_sd_config>`

Outscale SD 설정을 사용하면 Outscale API(OAPI)를 통해 [Outscale Cloud](https://outscale.com/) VM에서 스크레이프 타깃을 가져올 수 있습니다.

[레이블 재지정](#relabel_config) 중에 타깃에서 다음 메타 레이블을 사용할 수 있습니다.

* `__meta_outscale_vm_instance_id`: VM의 ID
* `__meta_outscale_vm_region`: VM의 리전
* `__meta_outscale_vm_subregion`: VM의 서브리전
* `__meta_outscale_vm_state`: VM의 상태
* `__meta_outscale_vm_private_ip`: VM의 프라이빗 IP 주소
* `__meta_outscale_vm_public_ip`: VM의 퍼블릭 IP 주소
* `__meta_outscale_vm_tag_<key>`: 각 태그 값. 태그 키는 정제되어 뒤에 붙습니다(예: 태그 키 `Name` → `__meta_outscale_vm_tag_Name`)

타깃은 프라이빗 IP, 퍼블릭 IP 순서로 찾은 첫 번째 주소를 사용합니다. 이는 [Prometheus outscale-sd 설정 파일](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/prometheus-outscale.yml)에서 보여 주듯이 레이블 재지정으로 바꿀 수 있습니다.

Outscale 디스커버리의 설정 옵션은 아래를 참고하세요.

```yaml
# Region to use.
[ region: <string> | default = "eu-west-2" ]

# Access key (20 alphanumeric characters). See https://docs.outscale.com/en/userguide/Creating-an-Access-Key.html
access_key: <string>

# Secret key (40 characters). Use one of `secret_key` or `secret_key_file`.
[ secret_key: <secret> ]

# Secret key file.
[ secret_key_file: <filename> ]

# API endpoint URL. Defaults to https://api.<region>.outscale.com/api/v1 if empty.
[ endpoint: <string> ]

# The port to scrape metrics from.
[ port: <int> | default = 80 ]

# Refresh interval to re-read the targets list.
[ refresh_interval: <duration> | default = 60s ]

# HTTP client settings.
[ <http_config> ]
```

### `<static_config>`

`static_config`를 사용하면 타깃 목록과 그에 대한 공통 레이블 집합을 지정할 수 있습니다. 스크레이프 설정에서 정적 타깃을 지정하는 표준적인 방법입니다.

```yaml
# The targets specified by the static config.
targets:
  [ - '<host>' ]

# Labels assigned to all metrics scraped from the targets.
labels:
  [ <labelname>: <labelvalue> ... ]
```

[레이블 재지정](#relabel_config) 절에서 언급한 특수 레이블을 여기서도 사용해 스크레이프 설정의 해당 설정을 재정의할 수 있습니다. 이러한 설정을 직접 지원하지 않는 서비스 디스커버리 메커니즘과 결합할 때 특히 유용합니다.

### `<relabel_config>`

레이블 재지정은 타깃을 스크레이프하기 전에 타깃의 레이블 집합을 동적으로 다시 쓰는 강력한 도구입니다. 스크레이프 설정마다 여러 레이블 재지정 단계를 설정할 수 있습니다. 이 단계들은 설정 파일에 나타나는 순서대로 각 타깃의 레이블 집합에 적용됩니다.

처음에는 타깃별로 설정된 레이블 외에, 타깃의 `job` 레이블이 해당 스크레이프 설정의 `job_name` 값으로 설정됩니다.

`__address__`, `__scheme__`, `__metrics_path__`, `__scrape_interval__`, `__scrape_timeout__`, `__convert_classic_histograms_to_nhcb__`, `__always_scrape_classic_histograms__`, `__scrape_native_histograms__`, `__unix_socket__` 같은 특수 레이블을 사용해 정의된 타깃을 사용자 정의할 수도 있습니다. 이 레이블들은 스크레이프 설정의 해당 설정을 재정의합니다.

`__address__` 레이블은 타깃의 `<host>:<port>` 주소로 설정됩니다. 일부 서비스 디스커버리 구현은 포트를 알 수 없을 때 레이블 재지정으로 추가할 수 있도록 포트를 생략합니다. Kubernetes 파드 디스커버리는 포트를 선언하지 않은 컨테이너에 대해 이렇게 하며, 이때 `__address__`는 파드 IP뿐입니다. 레이블 재지정이 끝난 뒤, `instance` 레이블이 레이블 재지정 중에 설정되지 않았다면 기본적으로 `__address__`의 값으로 설정됩니다.

`__scheme__`과 `__metrics_path__` 레이블은 `scrape_config`에 지정된 대로 각각 타깃의 스킴과 메트릭 경로로 설정됩니다.

`__param_<name>` 레이블은 `scrape_config`에 정의된 대로, `<name>`이라는 이름으로 전달된 첫 번째 URL 매개변수의 값으로 설정됩니다.

`__scrape_interval__`과 `__scrape_timeout__` 레이블은 `scrape_config`에 지정된 대로 타깃의 간격과 타임아웃으로 설정됩니다.

`__convert_classic_histograms_to_nhcb__` 레이블은 `scrape_config`에 지정된 대로 타깃의 `convert_classic_histograms_to_nhcb` 값(기본값은 설정된 전역 값)으로 설정됩니다. 레이블 재지정 중에 이 레이블을 설정하면 클래식 히스토그램을 사용자 정의 버킷이 있는 네이티브 히스토그램으로 변환할지 여부를 타깃별로 재정의합니다. 값은 불리언으로 해석될 수 있어야 하며, 값이 유효하지 않은 타깃은 버려집니다.

`__always_scrape_classic_histograms__` 레이블은 `scrape_config`에 지정된 대로 타깃의 `always_scrape_classic_histograms` 값(기본값은 설정된 전역 값)으로 설정됩니다. 레이블 재지정 중에 이 레이블을 설정하면 클래식 히스토그램이 네이티브 히스토그램으로도 노출될 때 클래식 히스토그램도 수집할지 여부를 타깃별로 재정의합니다. 값은 불리언으로 해석될 수 있어야 하며, 값이 유효하지 않은 타깃은 버려집니다.

`__scrape_native_histograms__` 레이블은 `scrape_config`에 지정된 대로 타깃의 `scrape_native_histograms` 값(기본값은 설정된 전역 값)으로 설정됩니다. 레이블 재지정 중에 이 레이블을 설정하면 네이티브 히스토그램을 스크레이프할지 여부를 타깃별로 재정의합니다. 값은 불리언으로 해석될 수 있어야 하며, 값이 유효하지 않은 타깃은 버려집니다.

`__unix_socket__` 레이블을 설정하면 스크레이프 클라이언트가 타깃의 `__address__` 대신 지정된 Unix 도메인 소켓 경로를 통해 연결합니다. 소켓에서 사용할 프로토콜을 지정하려면 `__scheme__`을 `http` 또는 `https`로 설정하세요(기본값은 `http`).

레이블 재지정 단계에서는 `__meta_` 접두사가 붙은 추가 레이블을 사용할 수도 있습니다. 이 레이블들은 타깃을 제공한 서비스 디스커버리 메커니즘이 설정하며 메커니즘마다 다릅니다.

`__`로 시작하는 레이블은 타깃 레이블 재지정이 완료된 뒤 레이블 집합에서 제거됩니다.

레이블 재지정 단계에서 (다음 레이블 재지정 단계의 입력으로) 레이블 값을 일시적으로만 저장해야 한다면 `__tmp` 레이블 이름 접두사를 사용하세요. 이 접두사는 Prometheus 자체에서 절대 사용하지 않는다고 보장됩니다.

```yaml
# The source_labels tells the rule what labels to fetch from the series. Any
# labels which do not exist get a blank value ("").  Their content is concatenated
# using the configured separator and matched against the configured regular expression
# for the replace, keep, and drop actions.
[ source_labels: '[' <labelname> [, ...] ']' ]

# Separator placed between concatenated source label values.
[ separator: <string> | default = ; ]

# Label to which the resulting value is written in a replace action.
# It is mandatory for replace actions. Regex capture groups are available.
[ target_label: <labelname> ]

# Regular expression against which the extracted value is matched.
[ regex: <regex> | default = (.*) ]

# Modulus to take of the hash of the source label values.
[ modulus: <int> ]

# Replacement value against which a regex replace is performed if the
# regular expression matches. Regex capture groups are available.
[ replacement: <string> | default = $1 ]

# Action to perform based on regex matching.
[ action: <relabel_action> | default = replace ]
```

`<regex>`는 유효한 [RE2 정규식](https://github.com/google/re2/wiki/Syntax)입니다. `replace`, `keep`, `drop`, `labelmap`, `labeldrop`, `labelkeep` 동작에 필요합니다. 정규식은 양쪽 끝이 고정됩니다. 정규식의 고정을 풀려면 `.*<regex>.*`를 사용하세요.

`<relabel_action>`은 수행할 레이블 재지정 동작을 결정합니다.

* `replace`: `regex`를 연결된 `source_labels`와 매칭합니다. 그런 다음 `target_label`을 `replacement`로 설정하며, `replacement` 안의 매치 그룹 참조(`${1}`, `${2}`, ...)는 해당 값으로 치환됩니다. `regex`가 일치하지 않으면 치환이 일어나지 않습니다.
* `lowercase`: 연결된 `source_labels`를 소문자로 매핑합니다.
* `uppercase`: 연결된 `source_labels`를 대문자로 매핑합니다.
* `keep`: `regex`가 연결된 `source_labels`와 일치하지 않는 타깃을 버립니다.
* `drop`: `regex`가 연결된 `source_labels`와 일치하는 타깃을 버립니다.
* `keepequal`: 연결된 `source_labels`가 `target_label`과 일치하지 않는 타깃을 버립니다.
* `dropequal`: 연결된 `source_labels`가 `target_label`과 일치하는 타깃을 버립니다.
* `hashmod`: `target_label`을 연결된 `source_labels`의 해시에 대한 `modulus`로 설정합니다.
* `labelmap`: `source_labels`에 지정된 것만이 아니라 모든 소스 레이블 이름에 대해 `regex`를 매칭합니다. 그런 다음 일치하는 레이블의 값을 `replacement`로 주어진 레이블 이름으로 복사하며, `replacement` 안의 매치 그룹 참조(`${1}`, `${2}`, ...)는 해당 값으로 치환됩니다.
* `labeldrop`: 모든 레이블 이름에 대해 `regex`를 매칭합니다. 일치하는 레이블은 모두 레이블 집합에서 제거됩니다.
* `labelkeep`: 모든 레이블 이름에 대해 `regex`를 매칭합니다. 일치하지 않는 레이블은 모두 레이블 집합에서 제거됩니다.

`labeldrop`과 `labelkeep`을 사용할 때는 레이블이 제거된 뒤에도 메트릭이 여전히 고유하게 레이블링되도록 주의해야 합니다.

### `<metric_relabel_configs>`

메트릭 레이블 재지정은 수집 전 마지막 단계로 샘플에 적용됩니다. 타깃 레이블 재지정과 같은 설정 형식과 동작을 사용합니다. 메트릭 레이블 재지정은 `up`처럼 자동으로 생성되는 시계열에는 적용되지 않습니다.

이것의 한 가지 용도는 수집 비용이 너무 큰 시계열을 제외하는 것입니다.

`--enable-feature=metadata-relabeling`이 활성화되면, 메트릭 레이블 재지정 중에 메트릭의 메타데이터가 예약된 `__type__`, `__unit__`, `__help__` 레이블을 통해 노출됩니다. 이 레이블들은 읽을 수도 있고(예: 타입이나 단위로 시계열을 버리거나 필터링하기 위해) 수정할 수도 있습니다(예: `replace`를 사용해 메트릭의 타입, 단위, 도움말 텍스트를 설정하거나 재정의하기 위해). 이 레이블 중 하나를 빈 값(`""`)으로 바꾸면 해당 메타데이터 필드가 지워집니다. `labeldrop`과 `labelkeep` 동작은 메트릭 메타데이터를 제거하지 않습니다. `__type__`, `__unit__`, `__help__`는 레이블 재지정 중에만 노출되며, `--enable-feature=type-and-unit-labels`도 활성화되어 있지 않으면 TSDB에 시계열 레이블로 저장되지 않습니다. `--enable-feature=type-and-unit-labels`가 설정되면 `__type__`과 `__unit__`은 시계열에 유지되고 `__help__`는 메타데이터로만 남습니다. 레이블 재지정을 통해 메타데이터를 레이블로 승격할 수 있지만(예: `__` 접두사가 없는 새 레이블을 대상으로 지정), 권장하지 않습니다. 대신 `type-and-unit-labels` 기능을 사용하세요.

### `<alert_relabel_configs>`

경보 레이블 재지정은 경보가 Alertmanager로 전송되기 전에 경보에 적용됩니다. 타깃 레이블 재지정과 같은 설정 형식과 동작을 사용합니다. 경보 레이블 재지정은 외부 레이블 다음에 적용됩니다.

이것의 한 가지 용도는 외부 레이블이 서로 다른 HA 쌍의 Prometheus 서버가 동일한 경보를 보내도록 하는 것입니다.

### `<alertmanager_config>`

`alertmanager_config` 섹션은 Prometheus 서버가 경보를 보낼 Alertmanager 인스턴스를 지정합니다. 이 Alertmanager들과 통신하는 방법을 설정하는 매개변수도 제공합니다.

Alertmanager는 `static_configs` 매개변수를 통해 정적으로 설정하거나, 지원되는 서비스 디스커버리 메커니즘 중 하나를 사용해 동적으로 발견할 수 있습니다.

또한 `relabel_configs`를 사용하면 발견된 엔티티에서 Alertmanager를 선택하고, `__alerts_path__` 레이블을 통해 노출되는 사용 API 경로를 고급 방식으로 수정할 수 있습니다.

```yaml
# Per-target Alertmanager timeout when pushing alerts.
[ timeout: <duration> | default = 10s ]

# The api version of Alertmanager.
[ api_version: <string> | default = v2 ]

# Prefix for the HTTP path alerts are pushed to.
[ path_prefix: <path> | default = / ]

# Configures the protocol scheme used for requests.
[ scheme: <scheme> | default = http ]

# Optionally configures AWS's Signature Verification 4 signing process to sign requests.
# Cannot be set at the same time as basic_auth, authorization, oauth2, azuread or google_iam.
# To use the default credentials from the AWS SDK, use `sigv4: {}`.
sigv4:
  # The AWS region. If blank, the region from the default credentials chain
  # is used.
  [ region: <string> ]

  # The AWS API keys. If blank, the environment variables `AWS_ACCESS_KEY_ID`
  # and `AWS_SECRET_ACCESS_KEY` are used.
  [ access_key: <string> ]
  [ secret_key: <secret> ]

  # Named AWS profile used to authenticate.
  [ profile: <string> ]

  # AWS Role ARN, an alternative to using AWS API keys.
  [ role_arn: <string> ]

  # AWS External ID used when assuming a role.
  # Can only be used with role_arn.
  [ external_id: <string> ]

  # Session name used when assuming a role, mapped to the AWS RoleSessionName.
  # Can only be used with role_arn. Must match the pattern ^[\w+=,.@-]{2,64}$.
  # Requires Prometheus >= 3.15.0.
  [ session_name: <string> ]

  # STS session tags used for cost allocation when assuming a role.
  # Can only be used with role_arn. Tag keys must not be empty and must be
  # <= 128 characters; tag values must be <= 256 characters.
  # Requires Prometheus >= 3.15.0.
  [ tags:
    [ <string>: <string> ... ] ]

  # AWS service name used to scope the SigV4 signing (e.g. "aps" for
  # Amazon Managed Service for Prometheus).
  [ service_name: <string> ]

  # Defines the FIPS mode for the AWS STS endpoint.
  # Requires Prometheus >= 2.54.0
  # Note: FIPS STS selection should be configured via use_fips_sts_endpoint rather than environment variables. (The problem report that motivated this: AWS_USE_FIPS_ENDPOINT no longer works.)
  [ use_fips_sts_endpoint: <boolean> | default = false ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]

# List of AWS service discovery configurations.
aws_sd_configs:
  [ - <aws_sd_config> ... ]

# List of Azure service discovery configurations.
azure_sd_configs:
  [ - <azure_sd_config> ... ]

# List of Consul service discovery configurations.
consul_sd_configs:
  [ - <consul_sd_config> ... ]

# List of DNS service discovery configurations.
dns_sd_configs:
  [ - <dns_sd_config> ... ]

# List of EC2 service discovery configurations.
ec2_sd_configs:
  [ - <ec2_sd_config> ... ]

# List of Eureka service discovery configurations.
eureka_sd_configs:
  [ - <eureka_sd_config> ... ]

# List of file service discovery configurations.
file_sd_configs:
  [ - <file_sd_config> ... ]

# List of DigitalOcean service discovery configurations.
digitalocean_sd_configs:
  [ - <digitalocean_sd_config> ... ]

# List of Docker service discovery configurations.
docker_sd_configs:
  [ - <docker_sd_config> ... ]

# List of Docker Swarm service discovery configurations.
dockerswarm_sd_configs:
  [ - <dockerswarm_sd_config> ... ]

# List of GCE service discovery configurations.
gce_sd_configs:
  [ - <gce_sd_config> ... ]

# List of Hetzner service discovery configurations.
hetzner_sd_configs:
  [ - <hetzner_sd_config> ... ]

# List of HTTP service discovery configurations.
http_sd_configs:
  [ - <http_sd_config> ... ]

 # List of IONOS service discovery configurations.
ionos_sd_configs:
  [ - <ionos_sd_config> ... ]

# List of Kubernetes service discovery configurations.
kubernetes_sd_configs:
  [ - <kubernetes_sd_config> ... ]

# List of Lightsail service discovery configurations.
lightsail_sd_configs:
  [ - <lightsail_sd_config> ... ]

# List of Linode service discovery configurations.
linode_sd_configs:
  [ - <linode_sd_config> ... ]

# List of Marathon service discovery configurations.
marathon_sd_configs:
  [ - <marathon_sd_config> ... ]

# List of AirBnB's Nerve service discovery configurations.
nerve_sd_configs:
  [ - <nerve_sd_config> ... ]

# List of Nomad service discovery configurations.
nomad_sd_configs:
  [ - <nomad_sd_config> ... ]

# List of OCI service discovery configurations.
oci_sd_configs:
  [ - <oci_sd_config> ... ]

# List of OpenStack service discovery configurations.
openstack_sd_configs:
  [ - <openstack_sd_config> ... ]

# List of Outscale service discovery configurations.
outscale_sd_configs:
  [ - <outscale_sd_config> ... ]

# List of OVHcloud service discovery configurations.
ovhcloud_sd_configs:
  [ - <ovhcloud_sd_config> ... ]

# List of PuppetDB service discovery configurations.
puppetdb_sd_configs:
  [ - <puppetdb_sd_config> ... ]

# List of Scaleway service discovery configurations.
scaleway_sd_configs:
  [ - <scaleway_sd_config> ... ]

# List of Zookeeper Serverset service discovery configurations.
serverset_sd_configs:
  [ - <serverset_sd_config> ... ]

# List of STACKIT service discovery configurations.
stackit_sd_configs:
  [ - <stackit_sd_config> ... ]

# List of Triton service discovery configurations.
triton_sd_configs:
  [ - <triton_sd_config> ... ]

# List of Uyuni service discovery configurations.
uyuni_sd_configs:
  [ - <uyuni_sd_config> ... ]

# List of Vultr service discovery configurations.
vultr_sd_configs:
  [ - <vultr_sd_config> ... ]

# List of labeled statically configured Alertmanagers.
static_configs:
  [ - <static_config> ... ]

# List of Alertmanager relabel configurations.
relabel_configs:
  [ - <relabel_config> ... ]

# List of alert relabel configurations.
alert_relabel_configs:
  [ - <relabel_config> ... ]
```

### `<remote_write>`

`write_relabel_configs`는 샘플을 원격 엔드포인트로 보내기 전에 샘플에 적용되는 레이블 재지정입니다. 쓰기 레이블 재지정은 외부 레이블 다음에 적용됩니다. 이를 사용해 전송되는 샘플을 제한할 수 있습니다.

이 기능을 사용하는 방법을 보여 주는 [작은 데모](https://github.com/prometheus/prometheus/tree/v3.17.0/documentation/examples/remote_storage)가 있습니다.

```yaml
# The URL of the endpoint to send samples to.
url: <string>

# protobuf message to use when writing to the remote write endpoint.
#
# * The `prometheus.WriteRequest` represents the message introduced in Remote Write 1.0, which
# will be deprecated eventually.
# * The `io.prometheus.write.v2.Request` was introduced in Remote Write 2.0 and replaces the former,
# by improving efficiency and sending metadata, start timestamp and native histograms by default.
#
# Before changing this value, consult with your remote storage provider (or test) what message it supports.
# Read more on https://prometheus.io/docs/specs/remote_write_spec_2_0/#io-prometheus-write-v2-request
[ protobuf_message: <prometheus.WriteRequest | io.prometheus.write.v2.Request> | default = prometheus.WriteRequest ]

# EXPERIMENTAL: Remote-Write 2.0 mode to use when `protobuf_message` is `io.prometheus.write.v2.Request`.
#
# * `none`: default Remote-Write 2.0 behavior with no additional restrictions.
# * `stateless`: appends `;mode=stateless` to the Content-Type header, defaults `send_native_histograms` to `true`,
#   requires `--enable-feature=metadata-wal-records` or `--enable-feature=type-and-unit-labels`, and drops classic
#   histogram float series, series with unspecified metadata type, and detached exemplars without a matching live sample
#   or histogram in the same shard batch; see `send_exemplars` for current limitations and
#   https://github.com/prometheus/prometheus/issues/20289.
# * `stateless-st`: appends `;mode=stateless-st` to the Content-Type header, includes all `stateless` rules,
#   additionally requires `--enable-feature=st-storage`, and drops cumulative metrics missing a start timestamp.
#
# Support for metadata relabeling (https://github.com/prometheus/proposals/pull/104) is coming to allow relabeling
# untyped series (such as recording rule outputs) to `counter` or `gauge` (relabeling `__type__` already works when
# `--enable-feature=type-and-unit-labels` is enabled).
#
# Read more on https://prometheus.io/docs/specs/prw/remote_write_spec_2_0/#modes
[ mode: <none | stateless | stateless-st> | default = none ]

# Timeout for requests to the remote write endpoint.
[ remote_timeout: <duration> | default = 30s ]

# Custom HTTP headers to be sent along with each remote write request.
# Be aware that headers that are set by Prometheus itself can't be overwritten.
headers:
  [ <string>: <string> ... ]

# List of remote write relabel configurations.
write_relabel_configs:
  [ - <relabel_config> ... ]

# Name of the remote write config, which if specified must be unique among remote write configs.
# The name will be used in metrics and logging in place of a generated value to help users distinguish between
# remote write configs.
[ name: <string> ]

# Enables sending of exemplars over remote write. Note that exemplar storage itself must be enabled for exemplars to be scraped in the first place.
# When `mode` is `stateless` or `stateless-st`, exemplars are attached on a best-effort basis to matching series with
# live samples or histograms in the same shard batch, and detached exemplars are dropped. Because TSDB and Agent write
# samples/histograms and exemplars as separate WAL records, batch flushes at `queue_config.max_samples_per_send` or
# `batch_send_deadline`, shard resharding, WAL replay filtering, or `sample_age_limit` expiration can separate an
# exemplar from its sample and drop it as detached. Classic histograms converted via `convert_classic_histograms_to_nhcb`
# also drop exemplars without an explicit timestamp at scrape time. End-to-end WAL correlation is tracked in
# https://github.com/prometheus/prometheus/issues/20289.
[ send_exemplars: <boolean> | default = false ]

# Enables sending of native histograms, also known as sparse histograms, over remote write.
# When `mode` is `stateless` or `stateless-st`, this is set to `true` and manually setting it to `false` is an error.
[ send_native_histograms: <boolean> | default = false ]

# When enabled, remote-write will resolve the URL host name via DNS, choose one of the IP addresses at random, and connect to it.
# When disabled, remote-write relies on Go's standard behavior, which is to try to connect to each address in turn.
# The connection timeout applies to the whole operation, i.e. in the latter case it is spread over all attempt.
# This is an experimental feature, and its behavior might still change, or even get removed.
[ round_robin_dns: <boolean> | default = false ]

# Optionally configures AWS's Signature Verification 4 signing process to
# sign requests. Cannot be set at the same time as basic_auth, authorization, oauth2, or azuread.
# To use the default credentials from the AWS SDK, use `sigv4: {}`.
sigv4:
  # The AWS region. If blank, the region from the default credentials chain
  # is used.
  [ region: <string> ]

  # The AWS API keys. If blank, the environment variables `AWS_ACCESS_KEY_ID`
  # and `AWS_SECRET_ACCESS_KEY` are used.
  [ access_key: <string> ]
  [ secret_key: <secret> ]

  # Named AWS profile used to authenticate.
  [ profile: <string> ]

  # AWS Role ARN, an alternative to using AWS API keys.
  [ role_arn: <string> ]

  # AWS External ID used when assuming a role.
  # Can only be used with role_arn.
  [ external_id: <string> ]

  # Session name used when assuming a role, mapped to the AWS RoleSessionName.
  # Can only be used with role_arn. Must match the pattern ^[\w+=,.@-]{2,64}$.
  # Requires Prometheus >= 3.15.0.
  [ session_name: <string> ]

  # STS session tags used for cost allocation when assuming a role.
  # Can only be used with role_arn. Tag keys must not be empty and must be
  # <= 128 characters; tag values must be <= 256 characters.
  # Requires Prometheus >= 3.15.0.
  [ tags:
    [ <string>: <string> ... ] ]

  # AWS service name used to scope the SigV4 signing (e.g. "aps" for
  # Amazon Managed Service for Prometheus).
  [ service_name: <string> ]

  # Defines the FIPS mode for the AWS STS endpoint.
  # Requires Prometheus >= 2.54.0
  # Note: FIPS STS selection should be configured via use_fips_sts_endpoint rather than environment variables. (The problem report that motivated this: AWS_USE_FIPS_ENDPOINT no longer works.)
  [ use_fips_sts_endpoint: <boolean> | default = false ]

# Optional AzureAD configuration.
# Cannot be used at the same time as basic_auth, authorization, oauth2, sigv4 or google_iam.
azuread:
  # The Azure Cloud. Options are 'AzurePublic', 'AzureChina', or 'AzureGovernment'.
  [ cloud: <string> | default = AzurePublic ]

  # Azure Managed Identity.  Leave 'client_id' blank to use the default managed identity.
  [ managed_identity:
      [ client_id: <string> ] ]

  # Azure Workload Identity.
  [ workload_identity:
     client_id: <string>
     tenant_id: <string>
     # Path to the projected service account token file. If unset, Prometheus
     # uses the AZURE_FEDERATED_TOKEN_FILE environment variable (set by the
     # Azure Workload Identity webhook); if that is also unset, it falls back
     # to the default below.
     [ token_file_path: <string> | default = "/var/run/secrets/azure/tokens/azure-identity-token" ] ]

  # Azure OAuth.
  [ oauth:
      [ client_id: <string> ]
      [ client_secret: <string> ]
      [ tenant_id: <string> ] ]

  # Azure Certificate-based authentication.
  [ certificate:
      client_id: <string>
      tenant_id: <string>
      certificate_path: <file_name>
      # Optional path to private key file if separate from certificate
      [ certificate_key_path: <file_name> ]
      # Optional password for password-protected certificate files (PFX/PKCS12)
      [ certificate_password: <secret> ]
      # Whether to send the certificate chain in the x5c header
      [ send_certificate_chain: <boolean> | default = false ] ]

  # Azure SDK auth.
  # See https://learn.microsoft.com/en-us/azure/developer/go/azure-sdk-authentication
  [ sdk:
      [ tenant_id: <string> ] ]

  # Optional custom OAuth 2.0 scope to request when acquiring tokens.
  # If not specified, defaults to the appropriate monitoring scope for the cloud:
  # - AzurePublic: https://monitor.azure.com//.default
  # - AzureGovernment: https://monitor.azure.us//.default  
  # - AzureChina: https://monitor.azure.cn//.default
  # Use this to authenticate against custom Azure applications or non-standard endpoints.
  [ scope: <string> ]

# WARNING: Remote write is NOT SUPPORTED by Google Cloud. This configuration is reserved for future use.
# Optional Google Cloud Monitoring configuration.
# Cannot be used at the same time as basic_auth, authorization, oauth2, sigv4 or azuread.
# To use the default credentials from the Google Cloud SDK, use `google_iam: {}`.
google_iam:
  # Service account key with monitoring write permissions.
  credentials_file: <file_name>

# Configures the queue used to write to remote storage.
queue_config:
  # Number of samples to buffer per shard before we block reading of more
  # samples from the WAL. It is recommended to have enough capacity in each
  # shard to buffer several requests to keep throughput up while processing
  # occasional slow remote requests.
  [ capacity: <int> | default = 10000 ]
  # Maximum number of shards, i.e. amount of concurrency.
  [ max_shards: <int> | default = 50 ]
  # Minimum number of shards, i.e. amount of concurrency.
  [ min_shards: <int> | default = 1 ]
  # Maximum number of samples per send.
  [ max_samples_per_send: <int> | default = 2000 ]
  # Maximum time a sample will wait for a send. The sample might wait less
  # if the buffer is full. Further time might pass due to potential retries.
  [ batch_send_deadline: <duration> | default = 5s ]
  # Initial retry delay. Gets doubled for every retry.
  [ min_backoff: <duration> | default = 30ms ]
  # Maximum retry delay.
  [ max_backoff: <duration> | default = 5s ]
  # Retry upon receiving a 429 status code from the remote-write storage.
  # This is experimental and might change in the future.
  [ retry_on_http_429: <boolean> | default = false ]
  # If set, any sample that is older than sample_age_limit
  # will not be sent to the remote storage. The default value is 0s,
  # which means that all samples are sent.
  [ sample_age_limit: <duration> | default = 0s ]
  # EXPERIMENTAL: Optional list of label names used to assign series to shards
  # instead of hashing by internal series reference ID. Evaluated after
  # external_labels and write_relabel_configs are applied. Series sharing the
  # same values for these labels are grouped into buckets of up to
  # max_samples_per_send series, which improves batch locality and Remote Write
  # 2.0 symbol-table deduplication while striping large targets or groups across
  # shards. Series with only a subset of the specified labels are grouped by
  # whichever specified labels are present; series with none of them fall back
  # to sharding by series reference ID.
  [ shard_by_labels: [ <labelname>, ... ] ]

# Configures the sending of series metadata to remote storage
# if the `prometheus.WriteRequest` message was chosen. When
# `io.prometheus.write.v2.Request` is used, metadata is always sent.
#
# Metadata configuration is subject to change at any point
# or be removed in future releases.
metadata_config:
  # Whether metric metadata is sent to remote storage or not.
  [ send: <boolean> | default = true ]
  # How frequently metric metadata is sent to remote storage.
  [ send_interval: <duration> | default = 1m ]
  # Maximum number of samples per send.
  [ max_samples_per_send: <int> | default = 2000 ]

# EXPERIMENTAL: Converts native histograms with custom buckets (NHCB)
# to classic histograms after applying write_relabel_configs. This enables
# using NHCB locally (for cheaper storage and histogram atomicity) while
# sending classic histograms to external systems that do not support
# native histograms yet. Also useful for migration scenarios.
# NHCBs are converted even when send_native_histograms is enabled; that setting
# controls forwarding of other native histograms. Classic series ingested
# alongside NHCBs, for example with always_scrape_classic_histograms, are sent
# too, so the converted series duplicate them; drop one copy with
# write_relabel_configs. Gauge histograms are converted with _count and _sum
# series. Conversion state is not persisted across restarts, so bucket layout or
# sample type changes that span a restart do not produce stale markers for
# retired classic series.
[ convert_nhcb_to_classic: <boolean> | default = false ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
# enable_http2 defaults to false for remote-write.
[ <http_config> ]
```

이 기능을 사용하는 [통합](../../operating/integrations.md#remote-endpoints-and-storage) 목록이 있습니다.

### `<remote_read>`

```yaml
# The URL of the endpoint to query from.
url: <string>

# Name of the remote read config, which if specified must be unique among remote read configs.
# The name will be used in metrics and logging in place of a generated value to help users distinguish between
# remote read configs.
[ name: <string> ]

# An optional list of equality matchers which have to be
# present in a selector to query the remote read endpoint.
required_matchers:
  [ <labelname>: <labelvalue> ... ]

# Timeout for requests to the remote read endpoint.
[ remote_timeout: <duration> | default = 1m ]

# Custom HTTP headers to be sent along with each remote read request.
# Be aware that headers that are set by Prometheus itself can't be overwritten.
headers:
  [ <string>: <string> ... ]

# Whether reads should be made for queries for time ranges that
# the local storage should have complete data for.
[ read_recent: <boolean> | default = false ]

# Whether to use the external labels as selectors for the remote read endpoint.
[ filter_external_labels: <boolean> | default = true ]

# HTTP client settings, including authentication methods (such as basic auth and
# authorization), proxy configurations, TLS options, custom HTTP headers, etc.
[ <http_config> ]
```

이 기능을 사용하는 [통합](../../operating/integrations.md#remote-endpoints-and-storage) 목록이 있습니다.

### `<tsdb>`

`tsdb`를 사용하면 런타임에 다시 불러올 수 있는 TSDB 설정을 구성할 수 있습니다.

```yaml
# Configures how old an out-of-order/out-of-bounds sample can be w.r.t. the TSDB max time.
# An out-of-order/out-of-bounds sample is ingested into the TSDB as long as the timestamp
# of the sample is >= TSDB.MaxTime-out_of_order_time_window.
#
# When out_of_order_time_window is >0, the errors out-of-order and out-of-bounds are
# combined into a single error called 'too-old'; a sample is either (a) ingestible
# into the TSDB, i.e. it is an in-order sample or an out-of-order/out-of-bounds sample
# that is within the out-of-order window, or (b) too-old, i.e. not in-order
# and before the out-of-order window.
#
# When out_of_order_time_window is greater than 0, it also affects experimental agent. It allows
# the agent's WAL to accept out-of-order samples that fall within the specified time window relative
# to the timestamp of the last appended sample for the same series.
[ out_of_order_time_window: <duration> | default = 0s ]

# Configures the trigger point for compacting the stale series from the memory into persistent blocks
# and remove those stale series from the memory.
#
# The threshold is a number between 0.0 and 1.0. It represents the ratio of stale series in the memory
# to the total series in the memory. The stale series compaction is triggered when this ratio crosses
# the configured threshold. It may not trigger the stale series compaction if the usual head compaction
# is about to happen soon.
#
# If set to 0, stale series compaction is disabled.
#
# This is an experimental feature, this behaviour could change or be removed in the future.
[ stale_series_compaction_threshold: <float> | default = 0 ]

# Configures the float chunk encoding to use for new chunks.
# Valid values are 'xor' and 'xor2'. XOR2 gives better disk compression than XOR for
# typical Prometheus workloads and can store start timestamps.
#
# WARNING: chunks encoded with XOR2 cannot be read by older Prometheus versions that do
# not support the encoding, nor by downstream tools and LTS systems that do not support
# it yet (e.g. blocks uploaded by the Thanos sidecar). Once XOR2 chunks have been
# written, downgrading to a version without XOR2 support requires deleting the affected
# blocks from disk manually, otherwise Prometheus returns an error on all queries.
#
# When absent, the encoding is 'xor2' if --enable-feature=xor2-encoding or
# --enable-feature=st-storage is set, and 'xor' otherwise.
# Setting 'xor' is incompatible with --enable-feature=st-storage (XOR chunks do not store
# start timestamps); Prometheus will refuse to start or reload in that case.
# This field is runtime-reloadable.
# When --enable-feature=st-storage is disabled, XOR and XOR2 are compatible
# encodings and in-progress chunks are not cut on an encoding change; the new
# encoding takes effect when the current chunk is next cut for any reason (size, time range, or sample count).
# When --enable-feature=st-storage is enabled, XOR and XOR2 are not compatible
# (XOR chunks do not store start timestamps), so an in-progress chunk is cut
# on the next append after the encoding changes.
# For the equivalent ST-capable encoding for native histograms, see the experimental
# histograms-st-encoding feature flag. The st-storage feature enables that encoding too.
[ chunk_encoding:
  [ floats: <string> ] ]

# Configures data retention settings for TSDB.
#
# Note: When retention is changed at runtime, the retention
# settings are updated immediately, but block deletion based on the new retention policy
# occurs during the next block reload cycle. This happens automatically within 1 minute
# or when a compaction completes, whichever comes first.
[ retention: <retention> ] :
  # How long to retain samples in storage. If neither this option nor the size option
  # is set, the retention time defaults to 15d. Setting this to 0 disables time-based retention.
  # This option takes precedence over the deprecated command-line flag --storage.tsdb.retention.time.
  [ time: <duration> ]

  # Maximum number of bytes that can be stored for blocks. A unit is required,
  # supported units: B, KB, MB, GB, TB, PB, EB. Ex: "512MB". Based on powers-of-2, so 1KB is 1024B.
  # If set to 0 or not set, size-based retention is disabled.
  # This option takes precedence over the deprecated command-line flag --storage.tsdb.retention.size.
  [ size: <size> | default = 0 ]

  # Maximum percent of total disk space allowed for storage of blocks. Alternative to `size` and
  # behaves the same as if size was calculated by hand as a percentage of the total storage capacity.
  # Prometheus will fail to start if this config is enabled, but it fails to query the total storage capacity.
  # The total disk space allowed will automatically adapt to volume resize.
  # If set to 0 or not set, percentage-based retention is disabled.
  #
  # This is an experimental feature, this behaviour could change or be removed in the future.
  [ percentage: <uint> | default = 0 ]
```

### `<exemplars>`

예시(exemplar) 저장소는 아직 실험적인 것으로 간주되며 `--enable-feature=exemplar-storage`로 활성화해야 합니다.

```yaml
# Configures the maximum size of the circular buffer used to store exemplars for all series. Resizable during runtime.
[ max_exemplars: <int> | default = 100000 ]
```

### `<tracing_config>`

`tracing_config`는 OTLP 프로토콜을 통해 Prometheus에서 트레이싱 백엔드로 트레이스를 내보내는 것을 설정합니다. 트레이싱은 현재 **실험적** 기능이며 앞으로 변경될 수 있습니다.

```yaml
# Client used to export the traces. Options are 'http' or 'grpc'.
[ client_type: <string> | default = grpc ]

# Endpoint to send the traces to. Should be provided in format <host>:<port>.
[ endpoint: <string> ]

# Sets the probability a given trace will be sampled. Must be a float from 0 through 1.
[ sampling_fraction: <float> | default = 0 ]

# If disabled, the client will use a secure connection.
[ insecure: <boolean> | default = false ]

# Key-value pairs to be used as headers associated with gRPC or HTTP requests.
headers:
  [ <string>: <string> ... ]

# Compression key for supported compression types. Supported compression: gzip.
[ compression: <string> ]

# Maximum time the exporter will wait for each batch export.
[ timeout: <duration> | default = 10s ]

# TLS configuration.
tls_config:
  [ <tls_config> ]
```

쿼리 로깅과 트레이싱이 모두 활성화되어 있으면, 로그와 트레이스의 상관관계 분석에 사용할 수 있도록 쿼리 로그 파일에 traceID와 spanID가 주입됩니다.
