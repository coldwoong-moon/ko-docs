<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v9/whats-new-in-v9-4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v9.4의 새로운 기능

Grafana 9.4에 오신 것을 환영합니다! 검색과 탐색, 대시보드와 시각화, 인증과 보안의 변경 사항을 계속해서 알아보세요. 이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요.

## 검색과 탐색

검색과 탐색에 다음과 같은 변경 사항을 적용했습니다.

### 명령 팔레트 개선 사항

_Grafana의 모든 에디션에서 정식 출시됩니다._

Grafana를 더 효율적으로 탐색할 수 있도록 명령 팔레트가 업데이트되었습니다. 이제 모든 페이지와 최근 대시보드를 검색하고 접근할 수 있어, 키보드에서 손을 떼지 않고 작업을 더 쉽게 수행할 수 있습니다.

명령 팔레트를 실행하려면 Mac에서는 키보드 단축키 `cmd + K`를, Linux/Windows에서는 `ctrl + K`를 사용하세요.

명령 팔레트에 대해 자세히 알아보려면 [검색](../../administration/search/index.md)을 참고하세요.

[그림: Grafana 명령 팔레트](https://grafana.com/media/docs/grafana/screenshot-grafana-94-command-palette.png)

### 새로운 탐색

_Grafana Cloud에서 정식 출시되며, Grafana의 모든 에디션에서 `topnav` [기능 토글](../../setup-grafana/configure-grafana/index.md#feature_toggles)을 사용하여 미리 볼 수 있습니다._

필요한 데이터에 더 쉽게 접근할 수 있도록 Grafana의 탐색이 새로운 디자인과 개선된 구조로 업데이트되었습니다. 이 업데이트를 통해 기능 간을 빠르게 이동하며 시스템의 상태를 완전히 파악할 수 있습니다.

새로운 탐색은 Grafana Cloud의 모든 사용자에게 점진적으로 배포되고 있습니다. Grafana Open Source와 Enterprise를 사용하는 경우 `topnav` [기능 토글](../../setup-grafana/configure-grafana/index.md#feature_toggles)을 사용하여 이 기능을 활성화할 수 있습니다.

> **참고:** Grafana 문서는 아직 탐색 변경 사항을 반영하도록 업데이트되지 않았습니다.

> **참고:** 플러그인 개발자는 새로운 탐색 레이아웃에서 원활하게 작동하도록 플러그인을 업그레이드하려면 [마이그레이션 안내서](https://grafana.com/developers/plugin-tools/migration-guides/update-from-grafana-versions/migrate-9_3_x-to-9_4_x#new-navigation-layout-is-supported)를 참고하세요.

[그림: Grafana의 새로운 탐색](https://grafana.com/media/docs/grafana/navigation-9-4.png)

## 대시보드와 시각화

대시보드와 시각화에 다음과 같은 변경 사항을 적용했습니다. 대시보드에 대한 자세한 내용은 [대시보드 문서](../../visualizations/dashboards/index.md)에서 알아보세요.

### 대시보드 패널 재디자인

_Grafana의 모든 에디션에서 `newPanelChromeUI` [기능 토글](../../setup-grafana/configure-grafana/index.md#feature_toggles)을 사용하여 미리 볼 수 있습니다_.

대시보드 패널에는 많은 정보가 포함되어 있으며, 그중 일부는 대시보드에서 찾거나 접근하기 어렵습니다. 재디자인된 패널에서는 주요 요소를 추가하고 옮겨서 접근성을 개선하고 패널의 상태를 더 쉽게 이해할 수 있게 했습니다.

패널의 정보 구조를 다시 검토하고, 상호작용 지점을 추가하고, 시각적 복잡함을 줄였습니다. 먼저 헤더가 없는 패널에 대한 지원을 개선하고, 사용자가 설정한 세부 정보와 데이터에서 비롯된 정보를 구분한 다음, 모든 필수 구성 요소를 패널의 헤더에 포함했습니다. 이 모든 요소는 왼쪽에서 오른쪽으로 한 행에 배치되므로 겹치거나 사용할 수 없는 구성 요소가 없습니다.

Grafana의 새 패널은 React 기반 패널에서만 사용할 수 있으며, Angular 기반 패널은 재디자인되지 않았습니다. 예를 들어 Angular 기반 패널에는 여전히 이전의 Graph 및 Table 시각화가 있습니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-panel-header-redesign-whats-new-9-4.mp4)

하지만 계획된 작업이 더 있습니다. 패널의 접근성과 헤더가 없는 패널을 앞으로 더욱 개선할 예정입니다.

### Dashboards와 Explore의 새로운 데이터 소스 연결 페이지

_`datasourceOnboarding` [기능 토글](../../setup-grafana/configure-grafana/index.md#feature_toggles)을 사용하여 미리 볼 수 있습니다._

대시보드를 만들거나 데이터를 탐색하기 시작할 때 아직 연결된 데이터 소스가 없으면, 첫 번째 연결을 설정하도록 안내하는 페이지가 표시됩니다.

관리자는 가장 인기 있는 데이터 소스 중 하나를 선택하거나 전체 목록을 볼 수 있습니다. 편집자에게는 데이터 소스를 설정하려면 관리자에게 문의하라는 안내가 표시됩니다. 두 경우 모두 데이터 소스를 설정하지 않고 계속 진행하여 샘플 데이터를 대신 사용하는 옵션도 있습니다.

[그림: 대시보드 생성 시 데이터 소스 연결 페이지의 관리자 보기](https://grafana.com/media/docs/grafana/screenshot-datasource-connection-onboarding-whats-new-9-4.png)

### 로그 세부 정보 재디자인

_Grafana의 모든 에디션에서 정식 출시됩니다._

로그 줄의 **Details** 섹션을 업데이트했습니다. 이전에는 필터링, 통계 표시, 표시 여부 전환 같은 일부 상호작용이 **Labels**와 **Detected fields**로 나뉘어 있었습니다. 최근 변경으로 이 두 섹션이 결합되어 모든 필드에서 상호작용을 사용할 수 있습니다.

[그림: 상호작용이 포함된 로그 세부 정보 재디자인](https://grafana.com/static/img/logs/log-details-whats-new-9-4.png)

로그 보기에 대한 자세한 내용은 [로그 패널 문서](../../visualizations/panels-visualizations/visualizations/logs/index.md)에서 알아보세요.

### Loki 데이터 소스 쿼리 유효성 검사

_Grafana의 모든 에디션에서 정식 출시됩니다._

쿼리를 작성하는 동안 쿼리의 유효성을 검사하고 오류를 시각적으로 표시하는 기능을 추가했습니다. 이러한 피드백을 받기 위해 쿼리를 실행할 필요가 없습니다. 이 기능은 변수가 있거나 없는 한 줄 및 여러 줄 쿼리를 지원합니다.

[그림: Loki 쿼리 유효성 검사](https://grafana.com/media/docs/grafana/logs-loki-query-validation-whats-new-9-4.png)

로그 보기에 대한 자세한 내용은 [로그 패널 문서](../../visualizations/panels-visualizations/visualizations/logs/index.md)에서 알아보세요.

### Explore의 Loki 로그 샘플

_Grafana의 모든 에디션에서 정식 출시됩니다._

이제 Explore의 Loki 메트릭 쿼리에서 표시된 결과에 기여한 로그 줄의 샘플을 볼 수 있습니다. 이 로그를 보려면 그래프 또는 테이블 패널 아래의 접힌 **Logs sample** 패널을 클릭하세요. 로그 줄과 상호작용하거나 로그 쿼리를 수정하려면 "Open logs in split view" 버튼을 클릭하세요. 그러면 분할 보기에서 로그 쿼리가 실행됩니다.

[그림: Explore의 로그 샘플](https://grafana.com/media/docs/grafana/logs-sample-whats-new-9-4.png)

## 캔버스 패널

_Grafana의 모든 에디션에서 **베타**로 제공_

캔버스는 Grafana의 강력함과 사용자 지정 요소의 유연성을 결합한 새로운 패널입니다. 캔버스 시각화는 정적 및 동적 레이아웃 안에 요소를 명시적으로 배치할 수 있는 확장 가능한 양식 기반 패널입니다. 이를 통해 표준 Grafana 패널로는 불가능한 방식으로 사용자 지정 시각화를 디자인하고 데이터를 겹쳐 표시할 수 있으며, 이 모든 작업을 Grafana의 UI 안에서 할 수 있습니다. 널리 쓰이는 UI 및 웹 디자인 도구를 사용해 본 적이 있다면 캔버스 패널 디자인이 매우 친숙하게 느껴질 것입니다.

Grafana v9.4에서는 연결(화살표)을 만드는 기능을 추가했습니다. 연결을 사용하면 요소를 서로 연결하여 더 복잡한 시각화를 만들 수 있습니다. 데이터 링크 지원과 완전히 새로운 서버 요소도 추가했습니다. 캔버스 패널에 대해 자세히 알아보려면 [캔버스](../../visualizations/panels-visualizations/visualizations/canvas/index.md)를 참고하세요.

[동영상](https://grafana.com/media/docs/grafana/canvas-connections-9-4-0.mp4)

## 인증과 보안

_모든 인증 업데이트는 Grafana의 모든 에디션에서 정식 출시됩니다._

인증과 보안에 다음과 같은 변경 사항을 적용했습니다.

### 서비스 계정 만료일

새로 생성되는 모든 서비스 계정 토큰에 만료일 제한을 요구할 수 있는 설정 옵션을 추가했습니다.

이 변경은 기존 토큰에 영향을 주지 않습니다. 하지만 새로 생성되는 토큰에는 설정 옵션 `token_expiration_day_limit`를 초과하지 않는 만료일이 필요합니다. 이 옵션은 기본적으로 비활성화되어 있습니다.

서비스 계정에 대한 자세한 내용은 [서비스 계정 문서](../../administration/service-accounts/index.md)에서 알아보세요.

### 조직 역할 동기화를 건너뛰는 OAuth 공급자 설정

Grafana는 다양한 인증 공급자와 통합되지만, 설정된 모든 공급자가 아니라 개별 공급자에 대해 조직 역할 동기화를 우회할 수 있는 기능에 대한 요청을 받아 왔습니다. 이제 Grafana를 사용하여 조직 역할을 관리하려는 사용자가 이 옵션을 사용할 수 있습니다.

이 옵션을 사용하면 인증 공급자 섹션의 `skip_org_role_sync`에서 설정된 특정 OAuth 공급자의 동기화를 건너뛸 수 있습니다. 이전에는 사용자가 `oauth_skip_org_role_sync_update` 옵션을 사용하여 일부 공급자에 대해서만 이 작업을 할 수 있었지만, 이 옵션은 설정된 모든 공급자를 포함했습니다.

Oauth에 대한 자세한 내용은 [Oauth 설정 안내서](../../setup-grafana/configure-access/configure-authentication/generic-oauth/index.md)에서 알아보세요.

### Grafana OnCall 플러그인의 RBAC 지원

Grafana 플러그인에 RBAC 지원을 배포하고 있으며, Grafana OnCall은 RBAC를 완전히 지원하는 첫 번째 플러그인입니다.
이전에는 Grafana OnCall이 플러그인 안의 권한 부여를 위해 Grafana 기본 역할(예: Viewer, Editor, Admin)에 의존했습니다.

Grafana OnCall에서 RBAC를 지원하기 전에는 조직의 사용자에게 모든 항목을 보거나, 모든 항목을 편집하거나, 관리자(편집 접근 권한과 몇 가지 추가 동작을 허용)가 되는 것만 허용할 수 있었습니다. 이 새로운 기능을 통해 조직은 Grafana OnCall 안에서 세분화된 접근 제어를 활용할 수 있습니다.

예를 들어 조직의 사용자에게 Viewer 기본 역할을 할당하고(사용자에게는 여전히 기본 역할이 할당되어야 합니다) 새로운 Grafana OnCall RBAC 역할인 **Schedules Editor**도 할당할 수 있습니다. 이렇게 할당하면 사용자는 Grafana OnCall의 모든 항목을 보고 OnCall 일정을 편집할 수 있습니다.

역할 기반 접근 제어에 대한 자세한 내용은 [RBAC 문서](../../administration/roles-and-permissions/access-control/index.md)에서 알아보세요.

### SAML 자동 로그인

SAML 인증에 자동 로그인 지원을 추가했으며, `auto_login` 설정 옵션으로 켤 수 있습니다. 또한 모든 인증 공급자의 설정 방식을 통일했습니다. 특정 OAuth 공급자의 자동 로그인을 활성화하려면 `oauth_auto_login` 대신 새로운 `auto_login` 옵션을 사용하세요.

SAML 설정에 대한 자세한 내용은 [SAML 설정 안내서](../../setup-grafana/configure-access/configure-authentication/saml/index.md)에서 알아보세요.

## 감사와 사용 인사이트: Loki 멀티테넌시 지원

_이 기능은 Enterprise 고객이 사용할 수 있습니다_

이 기능은 테넌트 ID를 지정하여 멀티테넌시 모드의 Loki로 분석 이벤트와 감사 로그를 푸시하는 지원을 추가합니다. 자세한 내용은 [감사](../../setup-grafana/configure-security/audit-grafana.md) 및 [사용 인사이트](../../setup-grafana/configure-security/export-logs.md) 문서에서 알아보세요.

## 보고서: 보고서 PDF에서 대시보드 확대 및 축소

_이 기능은 Enterprise 고객이 사용할 수 있습니다_

확대/축소는 PDF 문서의 패널 크기를 변경할 수 있는 보고서의 새로운 기능입니다. 축소하여 테이블에 더 많은 열을 표시하거나, 확대하여 패널을 크게 만들 수 있습니다.
대시보드 페이지에서 PDF를 직접 공유할 때 보고서 편집기에서 각 보고서의 배율을 수정할 수 있습니다.

[그림: 보고서 형식 페이지의 배율 기능](https://grafana.com/media/docs/grafana/FormatReportScheduler9.4.png)

[그림: 공유 기능의 배율 기능](https://grafana.com/media/docs/grafana/FormatReportShare9.4.png)

보고서에 대한 자세한 내용은 [문서](../../visualizations/dashboards/create-reports/index.md)에서 알아보세요

## 경보

새로운 수신 지점과 검색 옵션부터 Alerting과 OnCall 간의 개선된 워크플로에 이르기까지 Grafana 경보를 크게 개선했습니다. 모든 세부 정보는 [경보 문서](../../alerting/index.md)를 참고하세요.

### 경보: 경보 규칙

경보 규칙에 다음과 같은 변경 사항을 적용했습니다.

#### 발생 중인 경보에서 인시던트 선언하기

발생 중인 경보에서 인시던트를 선언하여 경보에서 인시던트로 이어지는 워크플로를 간소화합니다.

[그림: 발생 중인 경보에서 인시던트 선언하기](https://grafana.com/media/docs/alerting/declare-incident.png)

#### 경보 규칙과 알림 템플릿 복사하기

기존 경보 규칙이나 템플릿을 재사용할 수 있도록, 경보 규칙 목록 보기에서 경보 규칙의 사본을 만들고 수신 지점 페이지에서 템플릿의 사본을 만들 수 있습니다.

[그림: 경보 규칙과 알림 템플릿 복사하기](https://grafana.com/media/docs/alerting/copy-alert-rules.png)

#### 프로비저닝된 경보의 쿼리 정의 보기

경보 규칙 세부 정보 페이지에서 프로비저닝된 경보의 읽기 전용 쿼리 정의를 볼 수 있습니다. 규칙 정의를 찾아 "as-code" 저장소를 뒤지지 않고도 경보 규칙 쿼리가 올바른지 빠르게 확인하세요.

[그림: 프로비저닝된 경보의 쿼리 정의 보기](https://grafana.com/media/docs/alerting/view-query-definitions.png)

#### 프로비저닝 API 또는 파일에서 사용할 경보 규칙 내보내기

UI에서 경보 규칙을 만들고 조정한 다음 YAML 또는 JSON으로 내보내 프로비저닝 API나 파일에서 사용하세요. 검토하거나 사용하기 위해 전체 규칙 그룹을 내보낼 수도 있습니다. 이 기능은 UI와 프로비저닝 API 모두에서 지원됩니다.

[그림: 경보 규칙 내보내기](https://grafana.com/media/docs/alerting/export-alert-rules.png)

#### 경보 규칙 평가 일시 중지하기

경보를 조정하는 동안 불필요한 경보가 쏟아지지 않도록 경보 규칙 평가를 일시 중지하세요. 일시 중지하면 경보 규칙 평가가 중지되고 경보 인스턴스가 생성되지 않습니다. 이는 알림 전달은 중지하지만 경보 규칙 평가와 경보 인스턴스 생성은 계속 허용하는 음소거 시간과 다릅니다.

[그림: 경보 규칙 평가 일시 중지하기](https://grafana.com/media/docs/alerting/pause-alerts.png)

#### 경보 그룹 보기에서 경보의 평가 간격 보기

경보 목록 페이지의 그룹 보기에서 평가 간격을 더 쉽게 볼 수 있습니다. 또한 이제 이 보기에는 기록 규칙과 정상 상태의 경보 규칙이 항상 표시되며, 경보 규칙 상태가 서로 다른 색상으로 강조 표시됩니다.

[그림: 그룹 보기에서 평가 간격 보기](https://grafana.com/media/docs/alerting/view-evaluation-interval.png)

#### 경보 규칙 검색 개선

대량의 경보를 관리할 때 확장된 경보 규칙 검색 기능을 사용하여 폴더, 평가 그룹, 규칙을 필터링하세요. 또한 레이블, 상태, 유형, 건전성(health) 같은 프로퍼티로 경보 규칙을 필터링할 수 있습니다.

[그림: 경보 규칙 검색 개선](https://grafana.com/media/docs/alerting/search-improvements.png)

#### 경보 쿼리에 사용되는 데이터의 양과 해상도 조정하기

경보 쿼리에서 반환되는 데이터 포인트의 최대 개수를 조정하여 비용을 낮추고 성능을 개선하세요.

#### 경보 규칙 평가 간격 편집하기

새 그룹 안에서 경보 규칙의 평가 간격을 편집하는 작업을 간소화합니다. 평가 간격을 편집하기 전에 더 이상 경보 규칙과 그룹을 저장할 필요가 없습니다.

### 경보: 수신 지점

경보 수신 지점에 다음과 같은 변경 사항을 적용했습니다.

#### Grafana OnCall 수신 지점 보기

OnCall 워크플로를 연결하기가 더 쉬워졌습니다. 경보 알림과 OnCall 구현 간의 통합을 간소화하기 위해 OnCall이 수신 지점으로 추가되었습니다.

[그림: Grafana OnCall 수신 지점 보기](https://grafana.com/media/docs/alerting/on-call-contact-point.png)

### 경보 이메일 템플릿

템플릿을 훨씬 더 쉽게 만들고 더 자유롭게 사용자 지정할 수 있도록 이메일 템플릿의 디자인과 기능을 개선했습니다. 이메일 템플릿 프레임워크는 MJML을 활용하여 최종 이메일 HTML 출력을 정의하고 컴파일합니다. 이메일 템플릿의 Sprig 함수는 사용자 지정하기 더 좋은 템플릿 함수를 제공합니다.

[그림: 이메일 템플릿 재디자인](https://grafana.com/static/img/docs/alerting/alert-templates-whats-new-v9.3.png)

#### 수신 지점 수신자로 Discord 지원 추가

Grafana Cloud 경보 규칙의 수신 지점 수신자로 Discord를 추가했습니다.

[그림: Discord 지원 추가](https://grafana.com/media/docs/alerting/support-discord.png)

### 경보: 관리

경보 관리에 다음과 같은 변경 사항을 적용했습니다.

#### 경보 랜딩 페이지

경보를 빠르게 시작하는 데 도움이 되는 새로운 랜딩 페이지를 도입합니다. 경보의 작동 방식을 한눈에 볼 수 있는 정보와 주요 개념을 소개하는 동영상도 제공합니다.

[그림: 경보 랜딩 페이지](https://grafana.com/media/docs/alerting/landing-page.png)

#### AWS Aurora와의 호환성

Grafana Alerting은 이제 AWS Aurora와 호환되지만, 이에 대한 기술 지원은 제공하지 않습니다.

## Enterprise 데이터 소스

모든 [Enterprise 데이터 소스](../../introduction/grafana-enterprise.md#enterprise-data-sources)를 개선하여 작은 버그를 수정하고 라이브러리를 업데이트했습니다. 또한 많은 새 기능과 추가 API에 대한 지원을 추가했습니다. 추가 정보는 각 데이터 소스의 문서와 변경 로그를 참고하세요.

### DataDog 데이터 소스

SLO/SLI 값, RUM 데이터, 이벤트, 모니터 그룹 상태를 포함한 많은 새 쿼리 유형에 대한 지원을 추가했습니다.

### Dynatrace 데이터 소스

더 빨라지도록 Metric Selector를 업데이트하고 관리 영역(management zone)별 필터링 지원을 추가했습니다. 로그 쿼리와 Dynatrace 감사 로그 쿼리에 대한 지원도 추가했습니다.

### GitLab 데이터 소스

감사 이벤트, 사용자, 병합 요청 승인, 필드 태그, 환경, 파이프라인을 포함한 많은 새 쿼리 유형에 대한 지원을 추가했습니다.

### Honeycomb 데이터 소스

파생 열과 Honeycomb Environments에 대한 지원을 추가했습니다.

### NewRelic 데이터 소스

트레이스 검색, 로그 검색, NRQL 히스토그램 쿼리에 대한 지원을 추가했습니다.

### Salesforce 데이터 소스

JWT 인증에 대한 지원을 추가했습니다.

### Snowflake 데이터 소스

사용자 지정 세션 매개변수에 대한 지원을 추가했습니다.

## Postgres, MySQL, MSSQL 데이터 소스

`database` 프로퍼티는 이제 데이터 소스 설정의 `jsonData` 키 아래에 있습니다. 이 변경은 하위 호환되며 기존 설정은 계속 작동합니다.

## 업그레이드하기 전에

이 버전의 Grafana와 관련하여 알려진 호환성을 깨는 변경 사항은 없습니다.
