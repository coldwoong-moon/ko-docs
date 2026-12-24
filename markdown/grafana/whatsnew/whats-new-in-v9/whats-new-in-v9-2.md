<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v9/whats-new-in-v9-2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v9.2의 새로운 기능

대시보드와 경보를 만들고 공유하는 데 도움이 되는 다양한 개선 사항을 담은 묵직한 마이너 릴리스, Grafana v9.2에 오신 것을 환영합니다.
공개 대시보드의 진행 상황, 새로운 패널 도움말 메뉴, Grafana Enterprise의 사용자 지정 브랜딩, 접근 제어 개선 사항을 알아보세요.
세부 사항을 자세히 살펴보려면 전체 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## 패널 도움말 메뉴

_Grafana 오픈 소스에서 베타로 제공._

대시보드 패널 문제는 데이터 처리 문제부터 렌더링이나 설정 문제까지 온갖 이유로 발생할 수 있습니다.
패널의 쿼리 응답 데이터와 패널 설정을 가져와 Grafana Labs에 문제를 보고하고 도움을 요청할 때 드는 소통 시간을 줄이세요.
이는 지원팀이 문제를 최대한 빨리 재현하고, 진단하고, 수정하는 데 도움이 됩니다.
자세한 내용은 [문서](../../troubleshooting/send-panel-to-grafana-support/index.md)를 참고하세요.

자세한 내용은 [GitHub 이슈 #55005](https://github.com/grafana/grafana/issues/55005)와 문서의 ["Grafana Labs 지원팀에 패널 보내기"](../../troubleshooting/send-panel-to-grafana-support/index.md)를 참고하세요.

[그림: 패널의 쿼리 응답 데이터와 패널 설정 가져오기](https://grafana.com/static/img/docs/panels/panel-help-9-2.gif)

## 캔버스 패널

_Grafana 오픈 소스에서 베타로 제공._

Grafana의 강력함과 사용자 지정 요소의 유연성을 결합한 새로운 패널인 캔버스 패널을 소개합니다.
캔버스 시각화는 정적 및 동적 레이아웃 안에 요소를 명시적으로 배치할 수 있는 확장 가능한 폼 기반 패널입니다. 이를 통해 표준 Grafana 패널로는 불가능한 방식으로 사용자 지정 시각화를 설계하고 데이터를 오버레이하는 작업을 모두 Grafana UI 안에서 할 수 있습니다. 널리 쓰이는 UI 및 웹 디자인 도구를 사용해 보았다면 캔버스 패널 디자인이 매우 친숙하게 느껴질 것입니다.

예를 들어 이미지 레이어를 배치한 다음 Grafana 데이터 소스가 업데이트하는 텍스트를 오버레이하고, 데이터에 따라 조건부로 색상이 바뀌는 아이콘을 표시할 수 있습니다.

사용자 지정 대화형 데이터 기반 시각화를 만드는 도구로서 캔버스 패널을 더욱 강력하게 만들기 위해 향후 릴리스에 추가 기능과 디자인 요소를 계획하고 있습니다. 캔버스 패널에 대한 자세한 내용은 [문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md)를 참고하세요.

[동영상](https://grafana.com/static/img/docs/canvas-panel/canvas-beta-overview-9-2-0.mp4)

## Google Analytics 4 속성 지원

_Grafana 오픈 소스에서 정식 출시._

이제 Google Analytics 4(GA4)를 사용하여 Grafana 사용량을 추적할 수 있습니다.
GA4로 추적을 활성화하려면 Grafana 설정 파일에 속성의 측정 ID를 지정하세요.
자세한 내용은 [문서](../../setup-grafana/configure-grafana/index.md#google_analytics_4_id)를 참고하세요.

Google Analytics 4는 2023년(무료 계정은 7월 1일, Google Analytics 360은 10월 1일)에 조회 처리를 중단하는 Universal Analytics를 대체합니다.
Grafana에서 Universal Analytics를 계속 사용하면서 두 유형의 속성 모두에 분석 데이터를 보낼 수 있습니다.

## Prometheus Alertmanager v0.24 기반으로 업데이트된 Alertmanager

_모든 에디션에서 정식 출시._

이제 Grafana 관리형 경보 규칙에 사용되는 Alertmanager는 Prometheus Alertmanager의 최신 릴리스인 v0.24를 기반으로 합니다.
Grafana Alertmanager와 함께 사용할 수 있는 여러 Alertmanager를 계속 통합하고 있으며, 이 주제에 대한 소식은 향후 Grafana 릴리스에서 제공할 예정입니다.

자세한 내용은 [GitHub 풀 리퀘스트 #53555](https://github.com/grafana/grafana/pull/53555)를 참고하세요.

## 실행 오류나 타임아웃 시 기본적으로 Error 상태를 반환하는 Grafana Alerting 경보 규칙

_모든 에디션에서 정식 출시._

이전에는 Grafana Alerting으로 만든 오류 규칙에 실행 오류나 타임아웃이 발생하면 Alerting 상태로 전환되었습니다.
이제 새로운 오류 규칙은 실행에 실패하거나 타임아웃이 발생하면 기본적으로 `Error` 상태로 전환됩니다.
이 기본값을 `Alerting` 또는 `OK`로 변경할 수 있습니다.

이 변경은 기존 경보 규칙을 업데이트하지 않습니다.

이 변경에 대한 자세한 내용은 [GitHub 풀 리퀘스트 #55345](https://github.com/grafana/grafana/pull/55345)를 참고하세요.
경보 상태에 대한 자세한 내용은 [Alerting 문서](../../alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states.md)를 참고하세요.

## 외부 Alertmanager를 데이터 소스로 설정하기

_모든 에디션에서 정식 출시._

릴리스 9.2부터 Alerting 페이지의 Admin 탭에서 외부 Alertmanager의 URL을 설정하는 기능은 사용 중단됩니다. 향후 릴리스에서 제거될 예정입니다.

이제 외부 Alertmanager는 기본 Grafana 탐색 메뉴의 Grafana Configuration을 사용하여 데이터 소스로 설정해야 합니다. 이를 통해 외부 Alertmanager의 수신 지점과 알림 정책을 Grafana 안에서 관리할 수 있으며, 이전에 외부 Alertmanager를 URL로 설정할 때 노출되던 HTTP 기본 인증 자격 증명도 암호화됩니다.

## 공개 대시보드

_Grafana 오픈 소스, Enterprise, Cloud에서 실험적 기능으로 제공._
_공개 대시보드를 활성화하려면 기능 플래그를 활성화하거나 지원팀에 이 기능을 요청해야 합니다._

[공개 대시보드](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)는 Grafana v9.1에서 실험적 기능으로 출시되었습니다.
큰 기대를 모은 이 기능에 대해 훌륭한 피드백을 많이 받았으며, 개선에 도움을 주신 모든 분께 감사드립니다.
팀은 공개 대시보드를 다듬는 데 힘써 왔으며, 커뮤니티 보고와 관련된 버그를 상당수 해결했습니다.
공개 대시보드를 사용해 보고 있다면 [GitHub의 공개 토론](https://github.com/grafana/grafana/discussions/49253)에서 사용 경험을 알려 주세요.
버그 수정 외에도 다음과 같은 새로운 기능을 소개하게 되어 기쁩니다.

### 표현식 지원

공개 대시보드에서 [표현식](../../visualizations/panels-visualizations/query-transform-data/expression-queries/index.md)을 사용하는 기능을 추가했습니다.

[그림: 공개 대시보드에서 표현식 사용하기](https://grafana.com/static/img/docs/dashboards/public-dashboards-expressions-9-2.png)

### 공개 대시보드 사용 인사이트

_Grafana Enterprise에서 실험적 기능으로 제공._

이제 사용 인사이트에 "Public Dashboards" 탭이 있습니다. 이 탭은 공개 대시보드를 보고 있는 사람 수와 실행된 쿼리 수를 추적하고 오류 수를 집계합니다.

[그림: 공개 대시보드의 사용 인사이트](https://grafana.com/static/img/docs/dashboards/public-dashboards-usage-insights-9-2.png)

### RBAC를 사용하여 모든 사용자가 대시보드를 공개로 공유할 수 있게 하기

_RBAC는 Grafana Enterprise와 Cloud에서 사용할 수 있습니다._

추가 역할과 사용자에게 새 공개 대시보드를 게시할 권한을 부여하는 "Public Dashboard writer"라는 새로운 역할을 도입했습니다.
기본적으로 관리자만 대시보드를 공개로 공유할 수 있습니다.

[그림: 사용자를 위한 Public Dashboard writer 역할](https://grafana.com/static/img/docs/dashboards/public-dashboards-writer-role-9-2.png)

## 개편된 Google Cloud 모니터링 UI

_Grafana 오픈 소스와 Grafana Cloud Free, Pro, Advanced에서 정식 출시._

Google Cloud 모니터링 데이터 소스 UI를 최신 Grafana UI 디자인에 맞게 업데이트했습니다.
이 새로운 인터페이스는 여러 데이터 소스 사이를 전환할 때 더 일관된 경험을 제공합니다.
또한 쿼리 빌더 항목을 더 논리적으로 묶으므로 쿼리를 작성하기가 더 쉽습니다.
Cloud 모니터링의 경우 쿼리 빌더의 그룹이 Google Cloud 콘솔의 그룹과 더 비슷하게 구성됩니다.

[그림: Google Cloud 모니터링의 쿼리 빌더 그룹](https://grafana.com/static/img/docs/queries/gcloud-data-source-query-grouping-9-2.png)

## 앱 플러그인: 보안 필드 처리 개선

플러그인 개발자는 특정 필드를 보안 필드로 표시하여 Grafana 데이터베이스에서 해당 필드를 암호화할 수 있습니다.
이는 데이터 소스 비밀번호나 API 키 같은 민감한 필드에 중요합니다.
이전에는 플러그인 개발자가 어떤 필드가 보안 필드로 표시되었는지 수동으로 추적해야 했습니다.
이를 간소화하기 위해 플러그인 플랫폼을 확장했습니다. 덕분에 개발자는 신경 쓸 일이 하나 줄고 모든 사용자의 데이터 보안은 향상됩니다.
이 기능을 사용하는 방법에 대한 자세한 내용은 [GitHub 풀 리퀘스트 #55313](https://github.com/grafana/grafana/pull/55313)과 [플러그인 예제](https://github.com/grafana/grafana-plugin-examples) 저장소를 참고하세요.

## 변환: INNER JOIN

[변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 사용하면 메트릭 계열이나 GitHub 이슈 같은 데이터 소스의 원시 데이터를 선택한 시각화에 알맞은 형식으로 만들 수 있습니다.
[Join 변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#join-by-field)을 확장하여 OUTER JOIN에 더해 INNER JOIN도 지원합니다. 이는 SQL JOIN과 비슷하게 작동합니다.

[그림: Google Cloud 모니터링의 쿼리 빌더 그룹](https://grafana.com/static/img/docs/transformations/transform-outer-join-9-2.png)

또한 이제 OUTER JOIN과 Grouping to Matrix 변환의 선택 필드에서 `x`를 클릭하면 예상대로 값을 지울 수 있습니다.

## Loki 데이터 소스의 템플릿 변수 쿼리를 만드는 간소화된 UI

_Grafana 오픈 소스에서 정식 출시._

대시보드에서 Loki 데이터 소스의 템플릿 변수 쿼리를 만드는 방식을 크게 간소화하고 개선했습니다.
템플릿 쿼리 구문을 신경 쓰지 않고도 드롭다운을 사용하여 쿼리 유형, 레이블, 스트림 선택기를 선택할 수 있습니다.
자세한 내용은 [Loki 데이터 소스 문서](../../datasources/loki/index.md#query-variable)를 참고하세요.

[그림: Loki의 템플릿 변수 쿼리 만들기](https://grafana.com/static/img/docs/queries/loki-template-variable-queries-9-2.png)

## 인증과 권한 부여

### 비어 있거나 Admin 사용자가 없는 팀 허용

_모든 에디션에서 정식 출시._

이제 사용자가 없는 빈 팀을 그대로 두거나 팀에 Member만 둘 수 있습니다.
이는 Active Directory나 Okta 같은 싱글 사인온 제공자에서 팀과 사용자를 동기화하거나, 팀을 권한 모음으로 사용하는 경우에 도움이 됩니다.
이전에는 팀에 Admin 사용자가 한 명 이상 있어야 했습니다.

[그림: Admin 사용자 없이 팀 만들기](https://grafana.com/static/img/docs/manage-users/member-only-team-9-2.png)

### 더 사용하기 쉬워진 역할 기반 접근 제어

_Grafana Enterprise와 Grafana Cloud에서 정식 출시._

#### 팀을 만들고 편집할 때의 역할 선택기

이제 새 팀을 만들거나 기존 팀을 편집할 때 팀의 역할과 권한을 선택할 수 있으므로 팀에 권한을 더 효율적으로 부여할 수 있습니다.
이전에는 모든 팀의 목록을 볼 때만 역할을 할당할 수 있었습니다.

[그림: 팀을 만들 때 역할 할당하기](https://grafana.com/static/img/docs/manage-users/team-role-assignment-during-creation-9-2.png)

#### RBAC: 사용자 지정 역할을 그룹으로 구성하기

Grafana에서 사용자 지정 역할을 많이 만드는 경우(예: 특정 대시보드나 폴더를 편집하기 위한 여러 역할 또는 회사의 특정 팀을 위한 역할), 이제 이를 그룹으로 구성하여 더 효율적으로 이동하고, 탐색하고, 사용자 지정 역할을 할당할 수 있습니다.
사용자 지정 역할에 대한 자세한 내용은 [문서](../../developer-resources/api-reference/http-api/api-legacy/access_control.md#create-a-new-custom-role)를 참고하세요.

[그림: 사용자 지정 역할을 RBAC 그룹으로 구성하기](https://grafana.com/static/img/docs/manage-users/rbac-groups-9-2.png)

#### RBAC: 고정 역할과 사용자 지정 역할을 사용자, 팀, 서비스 계정에 할당하는 Terraform 리소스

이제 Terraform의 Grafana role_assignment 리소스를 사용하여 고정 역할과 사용자 지정 역할을 사용자, 팀, 서비스 계정에 할당할 수 있습니다.
이를 통해 Terraform을 사용하는 경우 버전 관리가 가능하고 반복 가능한 방식으로 사용자 권한을 프로비저닝할 수 있습니다.
자세한 내용은 Grafana Terraform 제공자의 [문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/role_assignment)를 참고하세요.

## SAML 역할 매핑 개선

_Grafana Enterprise, Grafana Cloud Pro, Advanced에서 정식 출시._

### Grafana의 모든 조직에 사용자 매핑하기

이제 매핑에서 Grafana 조직으로 `*`를 사용하여 특정 SAML 조직의 모든 사용자를 기존의 모든 Grafana 조직에 추가할 수 있습니다.
자세한 내용은 문서의 ["SAML 인증 설정하기"](../../setup-grafana/configure-access/configure-authentication/saml/index.md#configure-organization-mapping)를 참고하세요.

### 조직 역할 동기화 건너뛰기

Grafana Enterprise, Grafana Cloud Pro, Advanced에서 정식 출시.

SAML ID 제공자로 사용자를 관리하지만 역할과 권한은 Grafana UI나 API를 통해 할당하려는 경우, 이제 SAML 제공자와의 사용자 조직 및 역할 동기화를 건너뛰는 설정 옵션을 활성화할 수 있습니다.

SAML을 설정할 때 `skip_org_role_sync` 설정 옵션을 사용하면 SAML 역할과의 동기화를 방지하고 Grafana 안에서 사용자 역할을 편집할 수 있습니다.

자세한 내용은 [SAML 설정 문서](../../setup-grafana/configure-access/configure-authentication/saml/index.md)를 참고하세요.

## OAuth에서 서버 관리자 권한 할당하기

이제 GitLab, GitHub, AzureAD, Okta, Generic OAuth 통합에서 OAuth 그룹과 역할을 서버 관리자에 매핑할 수 있습니다.
이 기능을 활성화하려면 원하는 OAuth 통합 섹션에서 `allow_assign_grafana_admin` 설정 옵션을 `true`로 설정하세요.
자세한 내용은 각 OAuth 클라이언트의 [인증 설정 문서](../../setup-grafana/configure-access/configure-authentication/index.md)를 참고하세요.

## Prometheus labels API의 match 매개변수 지원

Prometheus v2.24 이상을 실행하는 Prometheus 사용자는 [`label_values` 함수](../../datasources/prometheus/index.md#query-variable)에 [series 엔드포인트](https://prometheus.io/docs/prometheus/latest/querying/api/#finding-series-by-label-matchers) 대신 [labels 엔드포인트](https://prometheus.io/docs/prometheus/latest/querying/api/#querying-label-values)를 사용할 수 있습니다.
이는 템플릿을 사용하는 카디널리티가 높은 Prometheus 인스턴스의 로드 시간을 줄여 줍니다.

이 엔드포인트의 이점을 활용하려면 먼저 Prometheus 데이터 소스의 [설정](../../datasources/prometheus/index.md)에서 Prometheus 유형과 버전을 설정해야 합니다.

## 새로운 Prometheus 스트리밍 파서

Grafana v9.2에서는 `prometheusStreamingJSONParser` [기능 토글](../../setup-grafana/configure-grafana/index.md#feature_toggles)을 활성화하여 성능이 더 좋고 메모리 효율적인 Prometheus용 스트리밍 JSON 클라이언트를 사용할 수 있습니다.
Grafana v9.3에서는 이 클라이언트를 기본값으로 만들 예정입니다.

Prometheus가 `NaN` 값을 반환할 때 이 새로운 클라이언트는 최근 Grafana 버전처럼 값을 `null`이나 `0`으로 바꾸지 않고 그대로 둡니다.
이 새로운 Prometheus 스트리밍 파서를 Grafana 관리형 경보와 함께 사용하면 이러한 동작 변경으로 인해 경보가 트리거될 수 있습니다.
이를 방지하려면 Reduce 표현식에서 "Drop non-numeric values" 옵션을 선택하여 `NaN` 값을 버리세요.
