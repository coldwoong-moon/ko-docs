<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/loki/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Loki 데이터 소스

Grafana Loki는 Grafana Labs가 만든, 수평으로 확장할 수 있고 가용성이 높은 멀티 테넌트 로그 집계 시스템입니다. 다른 로깅 시스템과 달리 Loki는 Prometheus가 사용하는 것과 같은 레이블 모델인 레이블 형태로 로그에 대한 메타데이터만 인덱싱합니다. Loki는 로그 내용 자체를 압축하여 Amazon S3나 Google Cloud Storage 같은 오브젝트 스토리지 또는 로컬 파일 시스템에 청크로 저장합니다. Grafana의 Loki 데이터 소스를 사용하면 이러한 로그를 쿼리하고 시각화하며, 통합 대시보드에서 메트릭, 트레이스, 기타 데이터와의 상관관계를 파악할 수 있습니다.

Grafana는 Loki를 기본적으로 지원하므로 플러그인을 설치할 필요가 없습니다.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | ---------------------------------------------------------- |
| 로그 | 예 |
| 메트릭 | 예. LogQL 메트릭 쿼리를 사용하여 로그에서 메트릭을 도출합니다. |
| 트레이스 | 아니요 |
| 경보 | 예 |
| 어노테이션 | 예 |

## 시작하기

다음 문서는 Loki 데이터 소스를 시작하는 데 도움이 됩니다.

- [Loki 데이터 소스 설정하기](configure/index.md)
- [Loki 쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [Loki 어노테이션](annotations/index.md)
- [Loki 경보](alerting/index.md)
- [Loki 문제 해결하기](troubleshooting/index.md)

Loki 자체에 대해 더 알아보려면 다음 Loki 문서를 참고하세요.

- [Loki 시작하기](https://grafana.com/docs/loki/latest/get-started/)
- [Loki 설치하기](https://grafana.com/docs/loki/latest/setup/install/)
- [Loki 모범 사례](https://grafana.com/docs/loki/latest/best-practices/)
- [LogQL 쿼리 언어](https://grafana.com/docs/loki/latest/query/)

## 추가 기능

Loki 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 로그를 쿼리하고 실시간으로 테일링합니다.
- [Grafana Logs Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/logs/)을 사용하여 LogQL 쿼리를 작성하지 않고 Loki 로그를 탐색합니다.
- 매우 다양한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md)를 만듭니다.
- [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)을 추가하여 쿼리 결과를 조작합니다.
- 로그에 대한 [경보](../../alerting/index.md)를 설정합니다.
- [어노테이션](../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)을 추가하여 로그 이벤트를 그래프에 겹쳐 표시합니다.
- [쿼리 캐싱](../../administration/data-source-management/index.md#query-and-resource-caching)으로 성능을 최적화합니다.

Loki 데이터 소스가 작동하는 모습을 보려면 Grafana Play의 다음 데모 대시보드를 살펴보세요.

[Grafana Play: Loki NGINX 서비스 메시 - JSON 버전](https://play.grafana.org/d/T512JVH7z/)

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Loki 데이터 소스를 쿼리하려면 `gcx datasources loki` 명령을 사용합니다.

```sh
# Run a LogQL query that returns log lines
gcx datasources loki query -d <DATASOURCE_UID> '{job="varlogs"} |= "error"' --since 1h

# Run a metric LogQL query that returns time series
gcx datasources loki metrics -d <DATASOURCE_UID> 'rate({job="varlogs"}[5m])' --since 1h

# List all labels, or the values for a single label
gcx datasources loki labels -d <DATASOURCE_UID>
gcx datasources loki labels -d <DATASOURCE_UID> --label job

# List log streams matching a selector
gcx datasources loki series -d <DATASOURCE_UID> --match '{job="varlogs"}'
```

_`<DATASOURCE_UID>`_ 부분을 Loki 데이터 소스의 UID로 바꾸세요. `gcx` 컨텍스트에 `datasources.loki`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `query` 명령은 로그 줄을 반환하고, `metrics`는 메트릭 LogQL 쿼리에서 시계열을 반환하며, `series`에는 `--match` 스트림 선택기가 하나 이상 필요합니다.

## 관련 자료

- [Loki 문서](https://grafana.com/docs/loki/latest/)
- [LogQL 쿼리 언어](https://grafana.com/docs/loki/latest/query/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
