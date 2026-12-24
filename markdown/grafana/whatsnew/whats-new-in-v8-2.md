<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v8-2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v8.2의 새로운 기능

Grafana 8.2는 Grafana 8.0과 8.1의 토대 위에서 계속 발전합니다. 또한 Grafana 8.2는 모든 사용자에게 Grafana를 더 가까이 가져가기 위한 작업의 시작을 알리며, *모두를 위해* 메트릭을 민주화한다는 지속적인 사명의 일환으로 Grafana의 접근성을 높이는 데 초점을 맞춥니다.

Grafana 8.2에서는 이제 플러그인 카탈로그가 기본적으로 켜져 있습니다. 플러그인 카탈로그를 사용하면 Grafana를 벗어나거나 다시 시작하지 않고도 공식 플러그인과 커뮤니티 플러그인을 찾아 설치할 수 있습니다. 또한 설정 가능한 회계 분기를 포함하도록 시간 선택기를 업데이트했습니다. 이 업데이트로 일반적인 검토 및 예측 주기에 더 밀접하게 맞춘 보고서를 Grafana로 더 쉽게 작성할 수 있습니다.

Grafana Enterprise에는 개편된 Stats and Licensing 페이지, 새로운 역할 기반 접근 제어 권한, 사용량 인사이트와 보고 기능에 더 쉽게 접근할 수 있게 해 주는 개선 사항이 포함되어 있습니다.

여기에서는 이번 릴리스의 새로운 기능을 요약했지만, 발표 블로그 게시물에도 관심이 있을 수 있습니다. 모든 세부 사항을 알고 싶다면 [릴리스 노트](index.md)와 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## OSS

### 커뮤니티 기여

Grafana 8.2에는 GitLab 계정의 OAuth 역할 매핑 지원([#30025](https://github.com/grafana/grafana/pull/30025))과 [prepare time series 변환](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#prepare-time-series)에 포함된 새로운 wide-to-long 함수([#38670](https://github.com/grafana/grafana/pull/38670))를 비롯하여 중요한 커뮤니티 기여가 다수 포함되어 있습니다. 개요 대시보드([#38801](https://github.com/grafana/grafana/pull/38801))와 Azure Resource Graph의 숫자 필드 파싱 지원([#38728](https://github.com/grafana/grafana/pull/38728))을 포함하여 Azure Monitor 데이터 소스에 추가된 기능도 여러 건 제출되었습니다. [정규 표현식 기반 값 매핑](../visualizations/panels-visualizations/configure-value-mappings/index.md#map-a-regular-expression)([#38931](https://github.com/grafana/grafana/pull/38931))과 Grafana 설치를 위한 systemd 유닛의 개선([#38109](https://github.com/grafana/grafana/pull/38109))도 기여에 포함되었습니다. 이 목록은 결코 전부를 망라하거나 포괄하지 않습니다. Grafana에 포함하기 위해 제출된 *모든* 기여에 깊이 감사드립니다.

### 접근성

Grafana의 접근성을 개선하기 위해 신중하지만 중요한 첫걸음을 내디뎠습니다. 꼭 필요했던 키보드 탐색 조정, Grafana 뷰어를 위한 UI 요소의 접근성 레이블 지정, 그리고 모두가 접근할 수 있는 프로젝트를 만드는 데 집중하는 Grafana에 무엇을 기대할 수 있는지 설명하는 Grafana [접근성 선언문](https://grafana.com/accessibility/)이 여기에 포함됩니다.

### 대시보드

Grafana 8.2에서 대시보드의 가장 큰 변화는 시간 선택기에 설정 가능한 회계 연도가 포함된 것입니다. 이 옵션은 회계 분기를 시간 범위로 사용할 수 있게 해 주며, 다른 많은 일반적인 사용 사례는 물론 비즈니스 중심 대시보드와 경영진용 대시보드에 유용할 수 있습니다. 자세한 내용은 [시간 범위 컨트롤 문서](../visualizations/dashboards/use-dashboards/index.md)를 참고하세요.

[그림: 회계 연도 시간 범위 설정](https://grafana.com/static/img/docs/time-range-controls/fiscal_year-8-2.png)

### 플러그인 관리

Grafana 안에서 플러그인을 관리하는 방식을 계속 개선해 왔습니다. 이제 새로운 [플러그인 카탈로그](../setup-grafana/configure-grafana/index.md#plugin_admin_enabled)가 기본적으로 활성화됩니다. 플러그인 카탈로그를 사용하면 Grafana CLI를 사용하거나 Grafana를 다시 시작할 필요 없이 Grafana 안에서 직접 플러그인을 찾고 설치하고 제거할 수 있습니다.

[그림: 플러그인 카탈로그 탐색](https://grafana.com/static/img/docs/plugins/plugins-catalog-browse-8-1.png)

### Grafana Alerting

Grafana 8에서 출시한 새로운 통합 경보 시스템을 계속 강화했습니다. 이번 업데이트에는 Cortex/Loki 네임스페이스, 경보 그룹 이름, 경보 그룹 평가 간격을 편집하는 UI가 추가되었습니다. 경보 알림 수신 지점을 테스트하는 Test 버튼도 추가했습니다. 이 밖에도 Alertmanager 알림의 사용자 지정 그룹화와, 경보 규칙의 생성, 편집, 관리를 개선하는 작지만 중요한 여러 변경 사항 등 살펴볼 것이 더 많습니다. 자세한 내용과 Grafana 인스턴스에서 통합 경보 시스템을 활성화하는 방법은 [경보 문서](../alerting/index.md)를 참고하세요.

### Image Renderer 성능 개선 및 측정

Grafana의 이미지 렌더러를 사용하여 패널과 대시보드의 이미지를 생성할 수 있습니다. Grafana는 이러한 이미지를 경보 알림, PDF 내보내기(Grafana Enterprise), Grafana가 보내는 보고서(Grafana Enterprise)에 사용합니다. 성능을 진단하는 데 도움이 되도록 이미지 렌더러에 메트릭을 추가했으며, 성능과 리소스 사용량의 최적 조합으로 설정할 수 있도록 [문서에 지침을 포함](https://grafana.com/docs/grafana/latest/image-rendering/#rendering-mode)했습니다. 테스트 결과 일반적인 부하에서 이미지 로드 시간이 95번째 백분위수 기준 10초에서 3초 미만으로 단축되었습니다.

## Grafana Enterprise

### 완전히 새로워진 라이선스 및 통계 화면

관리자를 위한 Grafana의 Stats 및 License 섹션을 개편했습니다. 새로운 통합 화면에서는 라이선스의 기간과 사용자 수를 더 쉽게 이해할 수 있고, 라이선스를 갱신하거나 확장해야 하는 시점을 일찍 파악할 수 있습니다. 또한 특정 인스턴스의 대시보드, 데이터 소스, 경보 수 같은 Grafana 통계도 더 쉽게 파악할 수 있습니다. 이 화면에는 Grafana에서 사용자의 라이선스 역할에 영향을 줄 수 있는 대시보드 및 폴더 권한의 대화형 목록도 포함되어 있습니다. Grafana Enterprise에 대한 자세한 내용은 [웹사이트](https://grafana.com/products/enterprise/grafana/)에서, 특히 라이선스에 대한 자세한 내용은 [문서](../administration/enterprise-licensing/index.md)에서 알아보세요.

[그림: 통계 및 라이선스](https://grafana.com/static/img/docs/enterprise/8_2_stats_licensing_screen.png)

### 새로운 역할 기반 접근 제어 권한

이제 역할 기반 접근 제어가 데이터 소스 및 프로비저닝 권한에도 적용됩니다. 어떤 역할(Viewer, Editor, Admin)이 Grafana에서 데이터 소스와 데이터 소스 권한을 관리할 수 있는지, 그리고 어떤 역할이 대시보드, 데이터 소스, 기타 프로비저닝된 리소스의 프로비저닝 설정을 다시 로드할 수 있는지 결정할 수 있습니다. 앞으로의 릴리스에서 대시보드와 API 키 같은 더 많은 Grafana 서비스에 역할 기반 접근 제어를 계속 추가할 예정입니다. 역할 기반 접근 제어에 대한 자세한 내용은 [릴리스 게시물](https://grafana.com/blog/2021/06/23/new-in-grafana-enterprise-8.0-fine-grained-access-control-for-reporting-and-user-management/)과 [문서](../administration/roles-and-permissions/access-control/index.md)에서 알아보세요.

[그림: 통계 및 라이선스](https://grafana.com/static/img/docs/enterprise/8_2_data_source_permissions.png)

### 사용량 인사이트 로그를 서버 로그로 내보내기

사용량 인사이트 로그에는 다른 방법으로는 Grafana에서 추적할 수 없는 사용자의 대시보드 방문, 쿼리, 프런트엔드 오류에 대한 귀중한 정보가 들어 있습니다. 이제 이러한 로그를 일반 서버 로그와 함께 내보내 문제가 있는 대시보드와 데이터 소스를 식별하고 사용자의 Grafana 환경을 개선할 수 있습니다. 이전에는 이러한 메트릭을 Loki로만 직접 내보낼 수 있었습니다. 자세한 내용은 [로그 내보내기 문서](../setup-grafana/configure-security/export-logs.md)에서 알아보세요

[그림: 통계 및 라이선스](https://grafana.com/static/img/docs/enterprise/8_2_export_usage_insights.png)

### 대시보드 Share 대화 상자에서 보고서 만들기

보고서는 인사이트를 이메일 받은 편지함으로 직접 전달하는 강력한 방법을 제공합니다. 이제 Share 버튼을 사용하여 모든 대시보드에서 직접 보고서를 만들 수 있습니다. 이는 Grafana에서 보고서를 만드는 권한을 Editor나 Viewer에게 부여하는 데 사용할 수 있는 역할 기반 접근 제어와 함께 사용할 때 특히 유용합니다. 자세히 알아보려면 [보고 문서](../visualizations/dashboards/create-reports/index.md)를 참고하세요.

[그림: 대시보드 Share 대화 상자에서 보고서 만들기](https://grafana.com/static/img/docs/enterprise/enterprise-report-from-share-8-2.png)
