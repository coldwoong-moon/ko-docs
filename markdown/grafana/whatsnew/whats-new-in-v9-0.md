<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v9-0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v9.0의 새로운 기능

Grafana 오픈 소스 사용자를 위해 매년 열리는 커뮤니티 행사인 GrafanaCon은 전통적으로 Grafana의 최신 소프트웨어 릴리스를 출시하는 자리이기도 합니다. 이 전통을 이어 Grafana v9.0을 발표하게 되어 기쁩니다. 이번 릴리스는 Grafana의 사용 편의성을 높이고, 새롭고 개선된 시각화를 통해 데이터를 더 잘 발견할 수 있게 하며, Grafana Alerting을 기본 환경으로 제공합니다.

Grafana가 크게 중점을 두는 것은 모든 사람이 관측 가능성과 데이터 시각화 및 분석을 더 쉽게 접하고 사용할 수 있게 하는 것입니다. Prometheus와 Loki 같은 인기 데이터 소스에서는 쿼리를 작성하고 이해하기가 어려울 수 있습니다. 그래서 Grafana 9에 이 두 데이터 소스를 위한 새로운 시각적 쿼리 빌더가 포함된다는 소식을 전하게 되어 기쁩니다. 이 시각적 쿼리 빌더는 진입 장벽을 낮추고, 누구나 쿼리를 작성하고 이해하며 기반 쿼리 언어의 동작 방식을 배울 수 있도록 돕습니다.

이번 릴리스에는 강력하고 빠른 완전히 새로운 히트맵 시각화, 접근성이 더 좋아진 탐색 메뉴, 대시보드 검색 개선, 고급 보안 및 인증 기능 등도 포함됩니다.

여기에는 이번 릴리스의 새로운 기능을 요약했습니다. 모든 세부 사항을 보려면 전체 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## Prometheus 쿼리 빌더

Prometheus 쿼리는 작성하거나 이해하기가 쉽지 않습니다. PromQL 쿼리 언어는 매우 복잡하고 고급스러운 언어입니다. 비교적 간단한 쿼리조차 새로운 사용자가 작성하고 읽기는 어렵습니다. 그래서 누구나 Prometheus 쿼리를 작성하고 그 동작 방식을 배울 수 있는 새로운 UI 쿼리 빌더를 도입합니다.

[그림: Prometheus 쿼리 빌더](https://grafana.com/static/img/docs/prometheus/prom_query_builder_light.png)

### 메트릭과 레이블 필터

이 새로운 쿼리 빌더를 사용하면 메트릭을 쉽게 검색하고 선택할 수 있으며 레이블 필터도 만들 수 있습니다. 메트릭과 레이블 필터는 서로에 대한 필터로 작용하므로 어느 쪽을 먼저 선택해도 됩니다. 메트릭 선택기에서는 메트릭 이름의 여러 부분을 동시에 검색할 수 있으며, 각 검색 문자열을 공백으로 구분하면 됩니다.

### 연산

모든 함수, 집계, 이항 연산은 + Operation 버튼으로 추가합니다. 연산은 텍스트 쿼리에 작성되는 뒤집힌 순서가 아니라 실행되는 순서로 표시됩니다. 어떤 함수 매개변수가 어떤 함수로 전달되는지 명확히 볼 수 있고, 매개변수 이름에 대한 정보와 함수 문서도 빌더에 통합되어 있으므로 쿼리를 읽고 이해하기가 훨씬 쉬워집니다.

### 범위 벡터

쿼리 빌더는 범위 선택기를 자동으로 관리하고 추가합니다. 범위 선택기는 범위 벡터가 필요한 연산(rate, delta, increase 등)의 매개변수로 표시됩니다.

### 이항 연산

스칼라를 곱하거나 스칼라로 나누는 것과 같은 간단한 이항 연산은 다른 함수처럼 간단한 연산 상자로 표현됩니다. 빌더는 중첩된 쿼리 표현식에 대한 이항 연산도 지원합니다.

### 코드와 빌더 사이 전환

텍스트 편집 모드(Code)와 UI 빌더 모드 사이를 전환할 수 있습니다. 시각적 빌더 모델은 모든 기능을 갖춘 PromQL 쿼리 파서를 사용하여 텍스트 쿼리에서 도출되므로 텍스트 변경 사항이 그대로 유지됩니다.

## Loki 쿼리 빌더

Loki에도 LogQL이라는 복잡하고 강력한 쿼리 언어가 있습니다. 여러 면에서 PromQL보다 더 복잡하고 기억해야 할 구문도 더 많습니다. 다행히 Grafana v9.0에서 도입하는 새로운 쿼리 빌더를 사용하면 구문을 전혀 몰라도 Loki 쿼리를 작성하고 이해할 수 있습니다. 다음 로그 쿼리 예제를 살펴보세요.

[그림: Loki 쿼리 빌더](https://grafana.com/static/img/docs/loki/loki_query_builder_log_query_light_theme.png)

쿼리 빌더에서 레이블 필터, 줄 필터, 파서, 함수를 추가하고 편집할 수 있습니다. 위 그림은 로그 쿼리를 보여 주지만 메트릭 쿼리도 만들 수 있습니다.

[그림: Loki 쿼리 빌더](https://grafana.com/static/img/docs/loki/loki_query_builder_log_query_light_theme.png)

Loki 쿼리 빌더는 중첩된 이항 연산, 설명 모드, 변경 사항을 유지하면서 텍스트 편집기와 빌더 사이를 전환하는 기능을 포함하여 위의 Prometheus 쿼리 빌더에서 나열한 모든 기능을 지원합니다.

## 새로운 히트맵 패널

기존 히트맵 패널을 새로운 패널 옵션 아키텍처를 사용하는 새롭고 현대적인 패널로 교체합니다.

[그림: 새로운 히트맵 패널](https://grafana.com/static/img/docs/heatmap-panel/heatmap_panel.png)

새로운 히트맵 패널은 이전 버전에 비해 여러 가지가 향상되었습니다.

- 수십, 수백 배 이상 빠릅니다
- 이그젬플러(트레이스) 오버레이 표시를 지원합니다
- Prometheus 희소 히스토그램을 지원합니다
- 색 단계 수 변경을 지원합니다
- 버킷으로 나뉘지 않은 데이터의 경우 더 똑똑하게 버킷 크기를 자동으로 결정합니다
- 0에 가깝지만 정확히 0은 아닌 버킷 값을 필터링하는 기능을 지원합니다

새로운 히트맵은 기본적으로 데이터가 미리 버킷으로 나뉘어 있다고 가정합니다. 따라서 쿼리가 시계열을 반환하면 각 시리즈를 별도의 버킷(y축 눈금)으로 간주합니다. 이 패널은 이전 패널보다 훨씬 빠르므로 각각 수천 개의 데이터 포인트가 있는 많은 시계열도 문제없이 렌더링할 수 있습니다.

[그림: 시계열이 있는 히트맵 패널](https://grafana.com/static/img/docs/heatmap-panel/heatmap_with_time_series_light_theme.png)

## Grafana 9에서는 Grafana Alerting이 기본값

이전 버전의 Grafana에서 업그레이드하면 이제 Grafana Alerting이 기본적으로 켜집니다. 이전 버전의 Grafana에서 레거시 경보를 사용하다가 Grafana 9로 업그레이드하면 경보 규칙이 자동으로 마이그레이션되고 레거시 경보 인터페이스가 Grafana Alerting 인터페이스로 교체됩니다.

Grafana 8에서 통합 경보라고 불렸던 Grafana Alerting은 2021년 6월부터 사용할 수 있었으며, 이제 레거시 경보와 동등한 기능에 더해 여러 추가 이점을 제공합니다. 필요한 경우 레거시 경보로 되돌리는 과정에 대해 자세히 알아보려면 [여기](https://grafana.com/docs/grafana/latest/alerting/set-up/migrating-alerts/#opt-out)를 클릭하세요. Grafana 설정 플래그 GF_UNIFIED_ALERTING_ENABLED를 false로 설정하여 되돌리더라도, 다음 주요 Grafana 릴리스인 Grafana 10에서 레거시 경보를 제거할 예정이라는 점에 유의하세요.

### Grafana 관리형 경보의 경보 상태 기록

Grafana 관리형 경보의 경보 상태 기록은 상태의 원인을 나타냅니다. 규칙 평가 결과가 Error 또는 NoData 조건이 될 때 "Alerting" 또는 "OK" 상태를 사용하도록 경보 규칙을 설정할 수 있습니다. 이 변경은 예를 들어 Alerting, Alerting (NoData), Alerting (Error) 사이의 차이를 추적합니다. 또한 새로운 직렬화된 상태의 필터링, 정렬, 색 지정을 처리하도록 UI를 업데이트합니다.

### Grafana 관리형 경보 알림의 이미지

이제 Grafana Alerting은 Grafana 관리형 경보의 이미지를 캡처하여 알림으로 전달하는 기능을 제공합니다. 이 기능은 Grafana Alerting의 수신 지점 탭에서 설정할 수 있습니다. 이 기능은 레거시 대시보드 경보에서는 사용할 수 있었지만 Grafana Alerting에는 없었습니다. 이 기능을 사용하려면 “Dashboard UID”와 “Panel ID” 어노테이션을 사용하여 경보를 특정 대시보드 패널과 연결해야 합니다.

## 봉투 암호화 정식 출시 및 기본 활성화

이제 Grafana는 봉투 암호화(envelope encryption)를 사용하여 데이터베이스의 비밀 정보를 암호화합니다. 봉투 암호화는 암호화 과정에 간접 계층을 추가합니다. 데이터베이스의 모든 비밀 정보를 단일 키로 암호화하는 대신, Grafana는 데이터 암호화 키(DEK)라는 키 집합을 사용하여 암호화합니다. 이 데이터 암호화 키 자체는 단일 키 암호화 키(KEK)로 암호화됩니다. 따라서 키가 유출된 경우 KEK를 교체하고 DEK를 빠르게 다시 암호화할 수 있습니다. Grafana Enterprise에서는 보안을 강화하기 위해 AWS KMS나 Azure Key Vault 같은 외부 키 관리 서비스(KMS)에 KEK를 저장할 수도 있습니다. 봉투 암호화에 대한 자세한 내용은 [데이터베이스 암호화 문서](../setup-grafana/configure-security/configure-database-encryption/index.md#envelope-encryption)를 참고하세요.

[그림: 봉투 암호화](https://grafana.com/static/img/docs/enterprise/dashboards/envelope-encryption.png)

## 대시보드 미리보기(선택적 베타)

대시보드 미리보기는 사내 [Grafana Labs Hackathon](https://grafana.com/blog/2022/01/14/all-about-the-grafana-labs-hackathon-2.0/?)에서 처음 탄생했으며, 이제 선택적으로 사용할 수 있는 베타로 릴리스할 준비가 되었습니다. 미리보기는 사용 가능한 모든 대시보드의 개요를 제공하며, 대시보드 이름만으로는 충분하지 않을 때 올바른 대시보드를 빠르게 찾도록 도와줍니다.

[그림: 대시보드 미리보기](https://grafana.com/static/img/docs/dashboards/dashboard-previews.png)

## 패널 제목 검색(선택적 베타)

Grafana 9에는 기능 토글 `panelTitleSearch`가 있습니다. 활성화하면 Grafana가 새로운 검색 엔진을 사용합니다. 새로운 검색은 SQL 쿼리 대신 메모리 내 전문(full-text) 인덱스를 사용합니다. 이를 통해 더 나은 검색 환경을 제공하고 패널 제목도 검색할 수 있게 합니다.

## 탐색 모음 확장

Grafana의 기능과 설치된 통합을 더 잘 살펴볼 수 있도록 탐색 모음을 확장할 수 있습니다. 이는 Grafana 탐색 기능의 첫 번째 개선이며, 향후 릴리스에서 더 많은 개선이 이루어질 예정입니다.

[그림: 탐색 모음 확장](https://grafana.com/static/img/docs/expanding-nav-bar-9-0.png)

## 탐색 모음의 별표 표시한 대시보드

앞으로 있을 Grafana 탐색 기능 개선의 일환으로, 이제 탐색 모음에서 별표 표시한 대시보드에 바로 접근할 수 있습니다. 현재 이 기능은 선택 사항이며 savedItems 기능 플래그를 활성화하여 사용할 수 있습니다.

[그림: 별표 표시한 대시보드](https://grafana.com/static/img/docs/dashboards/starred-dashboards-nav-bar.png)

## Explore에서 대시보드로

이제 Explore에서 바로 패널과 대시보드를 만들 수 있습니다. Explore 도구 모음에서 “Add to dashboard” 버튼을 클릭하면 새 대시보드나 기존 대시보드에 패널을 만들 수 있습니다. 생성된 패널에는 해당 창의 모든 쿼리와, Explore에 표시된 현재 결과를 바탕으로 자동으로 선택된 기본 시각화가 포함됩니다. 사용자가 현재의 저장 절차를 거칠 수 있도록 대시보드는 자동으로 저장되지 않습니다. 원하는 경우 Explore의 상태를 유지하기 위해 대시보드를 새 탭에서 열 수 있습니다.

[그림: Explore에서 대시보드로](https://grafana.com/static/img/docs/dashboards/explore-to-dashboard-9-0.png)

## 명령 팔레트

cmd+k(macOS) 또는 ctrl+k(Linux/Windows)를 사용하면 탐색과 다른 작업을 더 쉽게 할 수 있는 명령 팔레트를 불러올 수 있습니다.
## 트레이스 ID가 있는 오류 목록

Grafana의 문제를 디버깅하는 데 도움이 되도록 Grafana에 나타나는 오류 알림에 트레이스 ID가 포함되며, 이러한 알림은 프로필에서 확인할 수 있습니다. 현재 이 기능은 선택 사항이며 다음 두 기능 플래그를 활성화하여 사용할 수 있습니다.

- `tracing` - 오류 메시지에 트레이스 ID를 활성화합니다
- `persistNotifications` - 프로필 아래의 알림 페이지를 활성화합니다

[그림: 트레이스 ID가 있는 오류](https://grafana.com/static/img/docs/dashboards/errors-with-trace-ids.png)

## 쿼리 기록 마이그레이션

쿼리 기록은 Explore에서 실행한 모든 쿼리를 추적하는 패널입니다. 지금까지는 기록이 브라우저 로컬 스토리지에 저장되어 저장 공간이 부족해지거나 여러 브라우저에서 같은 쿼리 기록을 사용할 수 없는 등의 문제가 있었습니다. 이제는 그렇지 않습니다! 브라우저 로컬 스토리지의 모든 항목을 데이터베이스로 마이그레이션합니다. 마이그레이션은 쿼리 기록 패널을 열 때 백그라운드에서 이루어집니다. 이 기능은 custom.ini의 설정 항목 query_history를 사용하여 비활성화할 수 있습니다.

[그림: 쿼리 기록](https://grafana.com/static/img/docs/panels/query-history-9-0.png)

## Enterprise

### 접근 제어

### RBAC 정식 출시

세분화된 접근 제어는 이제 역할 기반 접근 제어, 즉 RBAC라고 부릅니다. 이제 Grafana Enterprise와 Grafana Cloud에서 기본적으로 활성화되어 있으므로 사용자, 팀, 서비스 계정을 위해 Annotations Writer, Users Viewer, Dashboard Permissions Writer 같은 사용자 지정 역할을 만들고 정의할 수 있습니다. RBAC에 대한 자세한 내용은 [문서](../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

[그림: RBAC 정식 출시](https://grafana.com/static/img/docs/enterprise/rbac-ga.png)

## 보고

### 단일 보고서에 여러 대시보드 추가하기

여러 대시보드에 흩어져 있는 정보를 수신자 그룹에 주기적으로 보내려는 경우, 이제 단일 보고서에 여러 대시보드를 추가하여 하나의 이메일로 모두 보낼 수 있습니다. 보고에 대한 자세한 내용은 [보고 문서](../visualizations/dashboards/create-reports/index.md#reporting)를 참고하세요.

### 보고서에 대시보드 이미지 포함하기

보고의 핵심은 편의성, 즉 정보를 최대한 빨리 눈앞에 전달하는 것입니다. 이제 보고서 이메일 안에 대시보드 이미지를 직접 포함할 수 있으므로, 수신자는 첨부된 PDF를 여는 대신 메시지를 여는 즉시 대시보드를 볼 수 있습니다. 이 기능은 SLO, 재무 실적, 또는 한눈에 보는 다른 데이터에 특히 유용합니다. 보고에 대한 자세한 내용은 [보고 문서](../visualizations/dashboards/create-reports/index.md#reporting)를 참고하세요.

[그림: 보고서 포함](https://grafana.com/static/img/docs/dashboards/report-embedded-image.png)

## 호환성을 깨는 변경

다음은 주목할 만한 호환성을 깨는 변경의 일부 목록입니다. 전체 목록은 [릴리스 노트](index.md)를 참고하세요.

### 역할 기반 접근 제어: 정식 릴리스를 위한 변경

세분화된 접근 제어는 이제 "역할 기반 접근 제어"라고 부릅니다. Grafana 9.0 릴리스의 일부로 이 서비스가 정식 출시되며, 다음과 같은 여러 호환성을 깨는 변경이 있습니다.

- 내장 역할은 이제 기본 역할이라고 부릅니다. 기본 역할은 이제 역할이 아니라 권한으로 구성됩니다.
- Terraform builtin_role_assignment 리소스가 사라집니다.
- Grafana 프로비저닝에 새로운 스키마가 있습니다. 자세한 정보는 문서를 참고하세요.
- 기본 역할은 더 이상 권한 상속을 지원하지 않습니다. 이전에는 Viewer 기본 역할의 권한을 수정하면 Editor와 Admin 기본 역할에 전파되었습니다. Grafana 9.0 릴리스부터는 더 이상 그렇지 않습니다.
- 여러 역할 기반 접근 제어 작업의 이름이 변경되었습니다. 레거시 작업 이름을 사용하는 모든 데이터베이스 항목은 새 이름을 사용하도록 마이그레이션되지만, 프로비저닝 파일과 스크립트는 사용자가 업데이트해야 합니다. 또한 이 변경으로 인해 Grafana를 9.0에서 더 낮은 버전으로 다운그레이드하면 일부 역할 기반 접근 제어 권한이 올바르게 확인되지 않습니다.

### Loki: 로그 데이터 형식 변경

Loki 데이터 소스에서 Loki 로그 데이터를 나타내는 데 사용하는 데이터 형식이 더 효율적인 형식으로 변경되었습니다. (참고: 이 변경은 로그 데이터에만 적용되며 숫자 데이터에는 적용되지 않습니다)
로그는 레이블 조합마다 별도의 데이터프레임으로 표현되는 대신, "labels" 필드가 추가된 단일 데이터프레임으로 표현됩니다. Explore에서, 또는 로그 패널을 사용하는 대시보드에서 로그 데이터를 표시하는 것은 변경 없이 계속 동작합니다. 그러나 테이블 시각화 같은 다른 대시보드 패널에서 로그 데이터를 표시할 때는 변경 사항이 보이며 설정을 조정해야 할 수도 있습니다. 예를 들어 "Labels to fields" 변환을 사용했다면 “labels” 필드를 소스로 선택한 “Extract fields” 변환으로 교체해야 합니다.

### Loki: 숫자 데이터에서 NaN 값의 표현 변경

Loki 데이터 소스에서 Grafana가 Loki로부터 숫자 데이터를 받을 때 NaN(숫자가 아님) 값이 포함될 수 있습니다. 일관성과 성능을 위해 Grafana에서 이러한 값을 표현하는 방식을 변경했습니다. 이전 버전에서는 경보 쿼리와 다른 쿼리(대시보드 쿼리나 Explore 쿼리 등)의 동작이 서로 달랐습니다. 경보 쿼리는 NaN 값을 변경하지 않고 유지했지만, 다른 쿼리는 이러한 값을 “null”로 변환했습니다. Grafana 9.0.0부터는 이러한 값을 항상 변경하지 않고 유지합니다. 다시 말해, 이와 관련하여 대시보드와 Explore의 쿼리는 경보 쿼리와 동일하게 동작합니다.

### Elasticsearch: 수명이 종료된 버전에 대한 지원 제거

수명이 종료된 Elasticsearch 버전( https://www.elastic.co/support/eol 기준)에 대한 지원이 제거되었습니다. 즉, Grafana 9.0.0에서는 Elasticsearch 7.10.0보다 오래된 버전을 지원하지 않습니다.

### Elasticsearch: 브라우저 접근 모드 지원 제거

Elasticsearch 데이터 소스에서 브라우저 접근 모드는 Grafana 7.4.0에서 사용 중단되었으며 9.0.0에서 제거되었습니다. 이 모드를 사용했다면 데이터 소스 설정 페이지에서 서버 접근 모드로 전환하세요.

### Prometheus: 숫자 데이터에서 NaN 값의 표현 변경

Prometheus 데이터 소스에서 Grafana가 Prometheus로부터 숫자 데이터를 받을 때 NaN(숫자가 아님) 값이 포함될 수 있습니다. 일관성과 성능을 위해 Grafana에서 이러한 값을 표현하는 방식을 변경했습니다. 이전 버전에서는 경보 쿼리와 다른 쿼리(대시보드 쿼리나 Explore 쿼리 등)의 동작이 서로 달랐습니다. 경보 쿼리는 NaN 값을 변경하지 않고 유지했지만, 다른 쿼리는 이러한 값을 “null”로 변환했습니다. Grafana 9.0.0부터는 모든 쿼리에서 NaN 값을 항상 변경하지 않고 유지합니다.

### 변환: rename by regex에서 더 복잡한 정규식 표현식 허용

rename by regex 변환이 `/<stringToReplace>/g` 형식의 전역 패턴을 허용하도록 개선되었습니다. 사용하는 정규식 일치에 따라 일부 변환이 약간 다르게 동작할 수 있습니다. 일치 문자열을 슬래시(`/`)로 감싸면 이전과 동일한 동작을 보장할 수 있습니다. 예를 들어 `(.*)`는 `/(.*)/`가 됩니다. ([Github Issue #48179](https://github.com/grafana/grafana/pull/48179))

### Clock 패널

[clock 패널](https://grafana.com/grafana/plugins/grafana-clock-panel/)을 Grafana 9와 호환되도록 버전 `2.0.0`으로 업데이트했습니다. 이전 버전 `1.3.1`을 대시보드에서 사용하면 Grafana 9가 [비정상 종료](https://github.com/grafana/clock-panel/issues/106)되므로, Grafana 9로 마이그레이션하기 전에 패널을 업데이트할 것을 권장합니다.

### Polystat 패널

[polystat 패널](https://grafana.com/grafana/plugins/grafana-polystat-panel/)을 Grafana 9와 호환되도록 버전 `1.2.10`으로 업데이트했습니다. 이전 버전인 `1.2.8` 이하는 Grafana 9에서 빈 상태로 렌더링됩니다. Grafana 9로 마이그레이션하기 전이나 직후에 패널을 업데이트할 것을 권장합니다.

### 플러그인: 가장 관련성 높은 호환성을 깨는 변경

- `getColorForTheme`이 제거되었습니다. 대신 `theme.visualization.getColorByName`을 사용하세요 [PR #49519](https://github.com/grafana/grafana/pull/49519)
- `TextDisplayOptions`가 제거되었습니다. 대신 `VizTextDisplayOptions`를 사용하세요 [PR #49705](https://github.com/grafana/grafana/pull/49705)
- 응답이 잘못된 JSON이면 오류를 발생시키도록 `backendSrv.fetch()`의 내부 구현을 변경했습니다. `backendSrv.fetch()`(또는 다른 `backendSrv` 메서드)를 사용하는 호출 위치에서 발생할 수 있는 오류를 처리해야 합니다 [PR #47493](https://github.com/grafana/grafana/pull/47493)
- [grafana-ui](https://www.npmjs.com/package/@grafana/ui)에서 사용 중단된 `getFormStyles` 함수를 제거했습니다. 대신 `GrafanaTheme2`와 `useStyles2` 훅을 사용하세요 [PR #49945](https://github.com/grafana/grafana/pull/49945)
- 사용 중단된 `/api/tsdb/query` 메트릭 엔드포인트를 제거했습니다. 대신 `/api/ds/query`를 사용하세요 [PR #49916](https://github.com/grafana/grafana/pull/49916)

호환성을 깨는 변경의 전체 목록은 아래 링크에서 찾을 수 있습니다. 자세한 내용을 확인하고 플러그인에 영향을 주는 사항이 있는지 살펴보세요.

- /docs/grafana/next/release-notes/release-notes-9-0-0-beta1/
- /docs/grafana/next/release-notes/release-notes-9-0-0-beta2/
- /docs/grafana/next/release-notes/release-notes-9-0-0-beta3/
- /docs/grafana/next/release-notes/release-notes-9-0-0

### 봉투 암호화 기본 활성화

Grafana v8.5는 데이터 소스 자격 증명, 경보 알림 채널 자격 증명, OAuth 토큰 등 Grafana 데이터베이스에 저장되는 비밀 정보를 위해 "봉투 암호화"라는 새로운 종류의 암호화를 `envelopeEncryption`이라는 기능 토글 뒤에 추가했습니다.

v9.0에서는 `envelopeEncryption` 기능 토글이 `disableEnvelopeEncryption`으로 대체되며, Grafana는 기본적으로 봉투 암호화 메커니즘을 사용합니다.

따라서 Grafana v9.0에서 생성하거나 업데이트한 비밀 정보는 Grafana 버전이 v8.5 이상이고 기능 토글 `envelopeEncryption`이 활성화된 경우를 제외하고 이전 Grafana 버전에서 복호화할 수 없습니다. 올바르게 설정하지 않으면 고가용성 구성, 점진적 배포, 또는 이전 Grafana 버전으로 롤백하는 모든 상황에서 문제가 발생할 수 있습니다.

봉투 암호화를 배포하려면 이전 버전에서 `envelopeEncryption`을 활성화할 것을 강력히 권장합니다. 또는 v9.0으로 업그레이드하기 전에 `disableEnvelopeEncryption` 기능 토글을 설정할 수도 있습니다. 그러나 이 기능 토글은 향후 Grafana 릴리스에서 제거될 수 있습니다.

자세한 내용과 발생할 수 있는 문제의 해결 방법은 [문서](../setup-grafana/configure-security/configure-database-encryption/index.md)를 참고하세요.

## Grafana Enterprise 라이선스에 관한 참고 사항

6월 14일에 Grafana 9.0을 릴리스하면 Grafana는 더 이상 뷰어와 편집자-관리자를 다르게 제한하지 않습니다. 즉, Grafana Enterprise 라이선스가 계층형이든 통합형이든 관계없이 Stats & Licensing 페이지에 다음과 같이 표시되는 대신,

[그림: 분리된 라이선스](https://grafana.com/static/img/docs/enterprise/separate-licenses.png)

다음과 같이 표시됩니다.

[그림: 통합된 라이선스](https://grafana.com/static/img/docs/enterprise/combined-licenses.png)

또한 Grafana는 조직 역할(Viewer, Editor, Admin)과 세분화된 역할(Dashboard Editor, Reports Editor 등)을 포함한 역할에 관계없이 모든 사용자를 동일하게 집계합니다. 뷰어 또는 편집자-관리자 한도에 도달해도 별도의 경고 배너가 표시되거나 사용자가 차단되지 않으며, 활성 사용자의 총 통합 한도에 대해서만 적용됩니다.

예를 들어 Grafana Enterprise 라이선스에 활성 관리자 10명과 활성 뷰어 100명에 대한 라이선스가 있다면, v9.0부터는 활성 사용자 110명의 한도를 갖게 됩니다. 해당 사용자의 역할이 무엇인지는 중요하지 않으며 모두 동일하게 집계되고 제한됩니다.

이는 이전보다 더 관대한 정책입니다.
