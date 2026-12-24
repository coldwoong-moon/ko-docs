<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/import-dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 가져오기

UI 또는 [HTTP API](https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/)를 사용하여 미리 설정된 대시보드를 Grafana 인스턴스나 Cloud 스택으로 가져올 수 있습니다.

## 대시보드 가져오기

대시보드를 가져오려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 드롭다운 메뉴에서 **Import dashboard**를 선택합니다.
1. 다음 단계 중 하나를 수행합니다.
    - 대시보드 JSON 파일을 업로드합니다.
    - 제공된 필드에 [Grafana.com 대시보드](#discover-dashboards-on-grafanacom) URL이나 ID를 붙여 넣고 **Load**를 클릭합니다.
    - 대시보드 JSON 텍스트를 텍스트 영역에 직접 붙여 넣고 **Load**를 클릭합니다.

1. (선택 사항) 대시보드 이름, 폴더 또는 UID를 변경하고, 대시보드가 메트릭 접두사를 사용하면 지정합니다.
1. 필요하면 데이터 소스를 선택합니다.
1. **Import**를 클릭합니다.

## grafana.com에서 대시보드 찾기

grafana.com의 [대시보드 페이지](https://grafana.com/grafana/dashboards/)는 일반적인 서버 애플리케이션을 위한 대시보드를 제공합니다. 공식 대시보드와 커뮤니티가 만든 대시보드 라이브러리를 둘러보고 가져와 빠르게 시작하세요.

[그림: grafana.com의 미리 설정된 대시보드](https://grafana.com/media/docs/grafana/dashboards/screenshot-gcom-dashboards.png)

자신의 대시보드 중 하나를 내보내 이 라이브러리에 추가할 수도 있습니다. 자세한 내용은 [대시보드와 패널 공유하기](../../share-dashboards-panels/index.md)를 참고하세요.

## 추가 예제

Grafana Cloud 스택에는 **Dashboards**의 **Grafana Cloud** 폴더에 여러 기본 대시보드가 포함되어 있습니다. 직접 설치한 Grafana를 실행하는 경우 `public/dashboards/` 디렉터리에서 더 많은 예제 대시보드를 찾을 수 있습니다.

## 자주 묻는 질문

### 가져올 대시보드는 어디에서 찾을 수 있나요?

Grafana.com은 일반적인 기술과 애플리케이션을 위한 공식 대시보드와 커뮤니티가 만든 대시보드 라이브러리를 제공합니다.
라이브러리를 둘러보고, 대시보드의 URL이나 ID를 복사하고, Grafana 인스턴스로 직접 가져올 수 있습니다.

### 대시보드를 가져올 때 데이터 소스를 선택해야 하는 이유는 무엇인가요?

가져온 많은 대시보드에는 데이터 소스를 참조하는 쿼리가 포함되어 있습니다.
가져오는 동안 Grafana는 대시보드가 데이터를 올바르게 표시할 수 있도록 이러한 참조를 해당 환경에 있는 데이터 소스에 매핑하게 해 줍니다.

### Grafana Cloud와 자체 관리형 Grafana 모두에 대시보드를 가져올 수 있나요?

네.
대시보드 가져오기는 Grafana Cloud와 자체 관리형 Grafana 모두에서 지원됩니다.
Grafana 인스턴스가 어디에서 실행되든 JSON 파일에서 가져오거나, 대시보드 JSON을 붙여 넣거나, Grafana.com의 대시보드 URL이나 ID를 사용하여 대시보드를 가져올 수 있습니다.
