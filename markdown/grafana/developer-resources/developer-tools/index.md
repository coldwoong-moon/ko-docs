<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/developer-tools/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana의 개발자 도구

다음 문서를 보려면 [Grafana 개발자 포털](https://grafana.com/developers)을 참고하세요.

- [Grafana 플러그인 개발 도구](https://grafana.com/developers/plugin-tools)
- [Grafana 데이터 구조](https://grafana.com/developers/dataplane/)
- [Grafana React 컴포넌트 라이브러리](https://developers.grafana.com)
- [Grafana Scenes 라이브러리](https://grafana.com/developers/scenes)

## 플러그인 개발

다음과 같이 Grafana의 기능을 확장하는 자체 Grafana 플러그인을 개발할 수 있습니다.

- 데이터를 시각화하는 패널 플러그인
- 새 데이터베이스나 기타 데이터 소스에 연결하는 데이터 소스 플러그인
- 바로 사용할 수 있는 통합 경험을 제공하는 앱 플러그인

모든 정보는 [Grafana 플러그인 도구](https://grafana.com/developers/plugin-tools)를 참고하세요.

## Grafana의 데이터 구조

Grafana는 각각 고유한 데이터 모델을 가진 다양한 데이터 소스를 지원합니다. 이를 관리하기 위해 Grafana는 각 데이터 소스의 쿼리 결과를 **데이터 프레임**이라는 하나의 통합 데이터 구조로 통합합니다. 또한 **데이터 플레인**은 데이터 프레임의 타입과 데이터 프레임에 담긴 내용에 대한 정보를 나타내는 프로퍼티 계층을 데이터 프레임에 추가합니다.

자세히 알아보려면 [Grafana 데이터 구조 문서](https://grafana.com/developers/dataplane/)를 참고하세요.

### 데이터 플레인을 사용하는 데이터 소스 목록

2025년 10월 기준으로 다음 데이터 소스는 적어도 일부 응답에서 데이터 플레인 데이터를 전송합니다.

- Prometheus(Amazon 및 Azure 변형 포함)
- Loki
- Azure Monitor
- Azure Data Explorer
- BigQuery
- ClickHouse
- Cloudflare
- Databricks
- Influx
- MySQL
- New Relic
- Oracle
- Postgres
- Snowflake
- Victoria metrics

데이터 플레인의 예시를 보려면 [GitHub의 데이터 플레인 예시 데이터](https://github.com/grafana/dataplane/tree/main/examples/data)를 참고하세요.
