<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/graphite/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Graphite 데이터 소스

Graphite는 숫자 메트릭을 저장하는 오픈 소스 시계열 데이터베이스입니다. Grafana에는 Graphite 지원이 내장되어 있으므로 플러그인을 설치하지 않고도 메트릭을 쿼리하고, 대시보드를 만들고, 경보를 설정할 수 있습니다.

Graphite 데이터 소스에는 메트릭 쿼리를 작성하기 위한 쿼리 편집기가 포함되어 있으며 템플릿 변수, 어노테이션, 태그 기반 쿼리, Grafana 경보를 지원합니다.

Grafana에 데이터 소스를 추가하는 방법은 [관리 문서](../../administration/data-source-management/index.md)를 참고하세요.

## 지원되는 기능

Graphite 데이터 소스는 다음 기능을 지원합니다.

| 기능 | 지원 여부 |
| ----------- | --------- |
| 메트릭 | 예 |
| 로그 | 아니요 |
| 트레이스 | 아니요 |
| 경보 | 예 |
| 어노테이션 | 예 |

## 시작하기

다음 문서는 Graphite 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [Graphite 데이터 소스 설정하기](configure/index.md)
- [Graphite 쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [어노테이션](annotations/index.md)
- [경보](alerting/index.md)
- [문제 해결](troubleshooting/index.md)

## 추가 기능

Graphite 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 데이터를 쿼리합니다.
- 다양한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md)를 만듭니다.
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과를 조작합니다.
- 동적이고 재사용 가능한 대시보드를 위해 [템플릿 변수](../../visualizations/dashboards/variables/index.md) 설정하기

## Grafana 메트릭을 Graphite로 보내기

Grafana는 자체 내부 메트릭을 Graphite 백엔드에 보고할 수 있습니다. Grafana 설정 파일의 `[metrics.graphite]` 섹션에서 `address`를 Carbon 호스트와 포트로 설정합니다(예: `localhost:2003`). 내부 메트릭 설정의 전체 목록은 [Grafana 모니터링 설정하기](../../setup-grafana/set-up-grafana-monitoring.md)를 참고하세요.

## Graphite와 Loki 통합

[Explore](../../visualizations/explore/index.md)에서 데이터 소스 선택을 변경하면 Graphite 쿼리가 Loki 쿼리로 변환됩니다.
Grafana는 Graphite 데이터 소스 설정에 제공된 매핑에 따라 Graphite 쿼리에서 Loki 레이블 이름과 값을 추출합니다. Grafana는 추가 설정 없이도 `seriesByTag()`로 태그를 사용하는 쿼리를 자동으로 변환합니다.

## 사전 구축된 대시보드

Graphite 데이터 소스에는 Graphite 배포를 모니터링하는 데 도움이 되는 사전 구축된 대시보드가 함께 제공됩니다.

- **Graphite Carbon Metrics**는 Carbon이 Graphite 스택에 대해 보고하는 내부 메트릭을 시각화합니다.
- **Metrictank**는 Graphite와 호환되는 멀티 테넌트 시계열 엔진인 MetricTank를 모니터링하는 데 도움이 됩니다.

사전 구축된 대시보드를 가져오려면 Graphite 데이터 소스의 **Dashboards** 탭으로 이동하여 원하는 대시보드 옆의 **Import**를 클릭합니다.

## 관련 자료

- [Graphite에 대해 자세히 알아보기](https://graphiteapp.org/)
- [Graphite 문서](https://graphite.readthedocs.io/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
