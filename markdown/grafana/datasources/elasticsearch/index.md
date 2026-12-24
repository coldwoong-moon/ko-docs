<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/elasticsearch/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Elasticsearch 데이터 소스

[Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/elasticsearch-intro.html)는 다양한 사용 사례에 쓰이는 검색 및 분석 엔진입니다. Grafana에는 Elasticsearch 데이터 소스가 미리 설치되어 제공되므로, 플러그인을 설치하지 않고도 Elasticsearch에 저장된 로그나 메트릭을 쿼리하고 시각화하며 로그 이벤트로 그래프에 어노테이션을 추가할 수 있습니다. 이 데이터 소스는 Grafana 릴리스와 독립적으로 업데이트할 수 있는 독립형 플러그인으로 패키징되어 있습니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

!!! note

    Amazon OpenSearch Service(Amazon Elasticsearch Service의 후속 서비스)를 사용하는 경우 대신 [OpenSearch 데이터 소스](https://grafana.com/docs/plugins/grafana-opensearch-datasource/latest/)를 사용하세요.

## 주요 기능

Elasticsearch 데이터 소스는 다음을 지원합니다.

- **메트릭 쿼리:** 버킷 및 메트릭 집계를 사용하여 숫자 데이터를 집계하고 시각화합니다.
- **로그 쿼리:** Lucene 쿼리 구문으로 로그 데이터를 검색, 필터링, 탐색합니다.
- **원시 DSL 쿼리:** Code 모드에서 네이티브 Elasticsearch Query DSL을 작성합니다.
- **ES|QL 쿼리:** Elasticsearch의 파이프 기반 쿼리 언어를 사용하여 데이터를 쿼리합니다.
- **어노테이션:** 대시보드 그래프에 Elasticsearch 이벤트를 겹쳐 표시합니다.
- **경보:** Elasticsearch 쿼리 결과를 기반으로 경보를 만듭니다.

## 시작하기 전에

Elasticsearch 데이터 소스를 설정하기 전에 다음이 필요합니다.

- Elasticsearch 인스턴스(v7.17+, v8.x 또는 v9.x)
- Grafana에서 Elasticsearch 서버로의 네트워크 접근
- 읽기 권한이 있는 적절한 사용자 자격 증명 또는 API 키

## 지원되는 Elasticsearch 버전

이 데이터 소스는 다음 Elasticsearch 버전을 지원합니다.

- ≥ v7.17
- v8.x
- v9.x
- Elastic Cloud Serverless

Elasticsearch 데이터 소스에 대한 Grafana 유지 관리 정책은 [Elastic 제품 지원 종료 날짜](https://www.elastic.co/support/eol)를 따릅니다. Grafana는 지원되는 버전에서만 올바른 기능을 보장합니다. 지원이 종료된(EOL) Elasticsearch 버전을 사용하는 경우에도 쿼리를 실행할 수 있지만 쿼리 빌더에 경고가 표시됩니다. Grafana는 EOL 버전에 대해 기능을 보장하거나 수정 사항을 제공하지 않습니다.

## 시작하기

다음 문서는 Elasticsearch 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [데이터 소스 설정하기](configure/index.md)
- [쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [어노테이션](annotations/index.md)
- [경보](alerting/index.md)
- [문제 해결](troubleshooting/index.md)

## 플러그인 업데이트

Grafana v13.0부터 Elasticsearch 데이터 소스는 독립형 플러그인이며, Grafana OSS와 Enterprise 모두에 미리 설치되어 있습니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

!!! note

    Grafana Cloud에서는 플러그인이 자동으로 업데이트됩니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트:** Grafana를 다시 시작하지 않고 **Plugins and data** > **Plugins**에서 언제든지 업데이트합니다.

독립형 플러그인에는 Grafana 12.2.0 이상이 필요합니다. Grafana 12.1 이하에 번들로 포함된 Elasticsearch 데이터 소스는 이전과 같이 계속 작동합니다. 이러한 버전은 외부화의 영향을 받지 않습니다.

Grafana 12.2.x부터 12.4.x까지를 실행하는 사용자가 Grafana 13.0으로 업그레이드하기 전에 최신 기능을 원한다면 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. Grafana 12.2.x부터 12.4.x까지에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.elasticsearch]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = elasticsearch
; Or install a specific version:
; preinstall_sync = elasticsearch@<version>
```

## 추가 자료

Elasticsearch 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 Elasticsearch 데이터에 사용자가 작성한 쿼리를 실행합니다.
- 동적 대시보드를 위해 [템플릿 변수](template-variables/index.md)를 설정하고 사용합니다.
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과를 처리합니다.
- [대시보드를 만들어](../../visualizations/dashboards/build-dashboards/index.md) Elasticsearch 데이터를 시각화합니다.

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Elasticsearch 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources elasticsearch` 명령을 사용합니다.

```sh
# List the indices and fields available to the data source
gcx datasources elasticsearch list-indices -d <DATASOURCE_UID>
gcx datasources elasticsearch list-fields -d <DATASOURCE_UID> --index grafana-logs

# Search documents with a Lucene query
gcx datasources elasticsearch query -d <DATASOURCE_UID> 'app:frontend AND level:error' --since 1h

# Aggregate documents over time, split into series by a field
gcx datasources elasticsearch metrics -d <DATASOURCE_UID> 'level:error' --group-by app.keyword --since 6h
```

_`<DATASOURCE_UID>`_ 부분을 Elasticsearch 데이터 소스의 UID로 바꾸세요. `gcx` 컨텍스트에 `datasources.elasticsearch`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `query` 명령은 Lucene 구문으로 문서를 검색하고(최신순 로그 뷰를 보려면 `--mode logs`를 추가), `metrics`는 시간 버킷 집계를 실행하며(`--agg`, `--field`, `--group-by`), `list-indices`와 `list-fields`는 인덱스 패턴과 필드 이름을 찾는 데 도움을 줍니다.

## 관련 데이터 소스

- [OpenSearch](https://grafana.com/docs/plugins/grafana-opensearch-datasource/latest/) - Amazon OpenSearch Service용입니다.
- [Loki](../loki/index.md) - Grafana의 로그 집계 시스템입니다.
