<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드

대시보드를 사용하면 데이터가 어디에 저장되어 있든 쿼리하고, 변환하고, 시각화하고, 이해할 수 있습니다.

---

## 개요

Grafana 대시보드는 하나 이상의 행이나 탭으로 구성되고 배열되어 관련 정보를 한눈에 보여 주는 하나 이상의 [패널](../panels-visualizations/panel-overview/index.md) 모음입니다. 이러한 패널은 데이터 소스의 원시 데이터를 쿼리하고 시각화로 변환하는 구성 요소를 사용하여 만들어집니다.

데이터 소스는 SQL 데이터베이스, Grafana Loki, Grafana Mimir 또는 API 엔드포인트일 수 있습니다. 기본적인 CSV 파일일 수도 있습니다. 데이터 소스 플러그인은 답을 얻고자 하는 쿼리를 받아 데이터 소스에서 데이터를 가져오고, 데이터 소스의 데이터 모델과 Grafana 대시보드의 데이터 모델 사이의 차이를 맞춥니다.

쿼리를 사용하면 전체 데이터를 특정 데이터셋으로 줄여 더 관리하기 쉬운 시각화를 제공할 수 있습니다. 데이터 소스마다 고유한 쿼리 언어가 있으므로 Grafana 대시보드는 이러한 차이를 수용하는 쿼리 편집기를 제공합니다.

패널은 시각화를 표시하고 이를 조작하는 다양한 제어 수단을 제공하는 컨테이너입니다. 패널 옵션을 사용하면 시각화의 여러 측면을 맞춤 설정할 수 있으며, 옵션은 선택한 시각화에 따라 다릅니다. 시각화의 데이터 형식이 요구 사항을 충족하지 않으면 쿼리가 반환한 데이터를 조작하는 변환을 적용할 수 있습니다.

150개가 넘는 데이터 소스 플러그인을 사용하여 모든 데이터 소스를 단일 대시보드로 통합하고 데이터 모니터링과 문제 해결을 간소화할 수 있습니다. Grafana를 사용하면 유연하고 다재다능한 대시보드에서 데이터를 옮기고, 변환하고, 시각화할 수 있습니다.

## 살펴보기

- [대시보드 만들기](build-dashboards/index.md): 첫 번째 대시보드를 만들거나 가져오고 대시보드 설정을 수정하는 방법을 단계별로 안내합니다. 재사용 가능한 라이브러리 패널, 대시보드 링크, 어노테이션, 대시보드 JSON에 대해 알아봅니다.
- [대시보드 관리하기](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/): 대시보드와 폴더 관리, 대시보드용 생성형 AI 기능에 대해 알아봅니다.
- [변수](variables/index.md): 메트릭 쿼리와 패널 제목에 변수를 추가하여 상호작용하는 동적 대시보드를 만듭니다.
- [보고](https://grafana.com/docs/grafana/latest/visualizations/dashboards/create-reports/): Grafana 대시보드에서 PDF 보고서를 자동으로 생성하고 공유합니다.
- [공유](share-dashboards-panels/index.md): 링크, 스냅숏, 임베드, 내보내기를 사용하여 Grafana 대시보드와 패널을 공유합니다.
- [공유 대시보드](share-dashboards-panels/shared-dashboards.md): Grafana 조직에 대한 접근 권한 없이도 누구와나 대시보드를 공유합니다.
