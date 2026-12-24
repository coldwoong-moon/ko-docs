<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v7-4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v7.4의 새로운 기능

이 주제에는 Grafana v7.4의 릴리스 노트가 담겨 있습니다. 모든 세부 사항은 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 읽어 보세요.

Grafana Play에서 [7.4의 새로운 기능](https://play.grafana.org/d/nP8rcffGk/1-new-features-in-v7-4?orgId=1) 대시보드를 확인해 보세요!

## Grafana OSS 기능

이 기능들은 Grafana 오픈 소스 에디션에 포함되어 있습니다.

### 시계열 패널 시각화(베타)

Grafana 7.4는 차세대 그래프 시각화의 베타 버전을 추가합니다. 새로운 그래프 패널인 *시계열* 시각화는 uPlot 라이브러리를 기반으로 하는 고성능 시각화입니다. 이 새로운 그래프 시각화는 Grafana 7.0에서 도입된 새 패널 아키텍처를 사용하며 필드 옵션, 재정의, 변환과 통합됩니다.

시계열 베타 패널은 현재 그래프 패널에서 사용할 수 있는 기능 대부분을 구현합니다. 올해 하반기에 나올 Grafana 8.0에서는 기능을 거의 모두 지원할 계획입니다.

큰 폭의 성능 개선 외에도, 새로운 시계열 패널은 선 보간 모드, 세 개 이상의 Y축 지원, 소프트 최소 및 최대 축 한도, 데이터 밀도에 따른 자동 포인트 표시, 그라데이션 채우기 모드 같은 새 기능을 구현합니다.

[그림: 시계열 패널](https://grafana.com/static/img/docs/v74/timeseries_panel.png)

이 기능을 위해 다음 문서 주제가 추가되었습니다.

- [시계열 패널](../visualizations/panels-visualizations/visualizations/time-series/index.md)
- [시계열을 선으로 그래프 그리기](../visualizations/panels-visualizations/visualizations/time-series/index.md#line-style)
- [시계열을 막대로 그래프 그리기](../visualizations/panels-visualizations/visualizations/time-series/index.md#bar-alignment)
- [시계열을 포인트로 그래프 그리기](../visualizations/panels-visualizations/visualizations/time-series/index.md#show-points)
- [축 표시 변경하기](../visualizations/panels-visualizations/visualizations/time-series/index.md#axis-options)

### 노드 그래프 패널 시각화(베타)

*노드 그래프*는 방향 그래프나 네트워크를 대시보드뿐 아니라 Explore에서도 시각화할 수 있는 새로운 패널 유형입니다. 방향성 힘 레이아웃(directed force layout)을 사용하여 노드를 효과적으로 배치하므로 복잡한 인프라 맵, 계층 구조, 실행 다이어그램을 표시하는 데 도움이 됩니다.

노드 그래프 베타에 표시되는 모든 정보와 통계는 데이터 소스의 응답에 제공된 데이터를 기반으로 합니다. 이 패널을 사용하는 첫 번째 데이터 소스는 서비스 맵 데이터를 표시하는 AWS X-Ray입니다.

X-Ray 서비스 맵 기능을 사용하는 방법에 대한 자세한 내용은 [X-Ray 플러그인 문서](https://grafana.com/grafana/plugins/grafana-x-ray-datasource)를 참고하세요.

자세한 내용은 [노드 그래프 패널](../visualizations/panels-visualizations/visualizations/node-graph/index.md)을 참고하세요.

### 새로운 변환

Grafana 7.4에는 다음 변환이 추가되었습니다.

#### Sort by 변환

*Sort by* 변환을 사용하면 데이터를 시각화로 보내기 전에 정렬할 수 있습니다.

자세한 내용은 [Sort by](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#sort-by)를 참고하세요.

#### Filter data by value 변환

새로운 *Filter data by value* 변환을 사용하면 Grafana에서 직접 데이터를 필터링하여 쿼리 결과에서 일부 데이터 포인트를 제거할 수 있습니다.

이 변환은 데이터 소스가 값에 따른 필터링을 기본적으로 지원하지 않는 경우에 매우 유용합니다. 공유 쿼리를 사용하는 경우 표시할 값의 범위를 좁히는 데에도 사용할 수 있습니다.

자세한 내용은 [Filter data by value](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#filter-data-by-value)를 참고하세요.

### 새로운 재정의 옵션

이제 Overrides 탭에서 특정 쿼리가 반환한 필드의 프로퍼티를 설정할 수 있습니다.

자세한 내용은 [필드 재정의 소개](../visualizations/panels-visualizations/configure-overrides/index.md)를 참고하세요.

### Exemplar 지원

이제 Grafana 그래프는 Prometheus *exemplar*를 지원합니다. Exemplar는 그래프 시각화에 마름모로 표시됩니다.

> **참고:** Exemplar 지원은 Prometheus 2.25 이상 버전에 추가될 예정입니다.

[그림: Exemplar 예시](https://grafana.com/static/img/docs/v74/exemplars.png)

자세한 내용은 [Exemplar](../fundamentals/exemplars/index.md)를 참고하세요.

### 트레이스에서 로그로

이제 트레이스 뷰의 스팬에서 해당 스팬과 관련된 로그로 바로 이동할 수 있습니다. 이 기능은 Tempo, Jaeger, Zipkin 데이터 소스에서 사용할 수 있습니다.

이 기능에 따라 다음 주제가 업데이트되었습니다.

- [Explore](../visualizations/explore/trace-integration.md)
- [Jaeger](../datasources/jaeger/index.md#configure-trace-to-logs)
- [Tempo](../datasources/tempo/index.md#configure-trace-to-logs)
- [Zipkin](../datasources/zipkin/index.md#configure-trace-to-logs)

### 서버 측 표현식

*서버 측 표현식*은 백엔드 데이터 소스 쿼리가 반환한 데이터를 조작할 수 있는 실험적 기능입니다. 데이터 소스가 백엔드 데이터 소스이거나 **--Mixed--** 데이터 소스인 경우, 표현식을 사용하여 수학 연산과 기타 연산으로 데이터를 조작할 수 있습니다.

주된 용도는 곧 나올 차세대 경보에서 사용하는 [다차원](../fundamentals/timeseries-dimensions/index.md) 데이터 소스이지만, 표현식은 백엔드 데이터 소스와 시각화에도 사용할 수 있습니다.

> **참고:** 이 기능으로 만든 쿼리는 Grafana 8이 출시될 때까지 마이너 버전 업그레이드 시 작동하지 않게 될 수 있습니다. 이 기능은 현재의 Grafana 경보에서 작동하지 않습니다.

자세한 내용은 [표현식 쿼리 작성하기](../visualizations/panels-visualizations/query-transform-data/expression-queries/index.md)를 참고하세요. 이 기능에 따라 [쿼리 소개](../visualizations/panels-visualizations/query-transform-data/index.md#about-queries)도 업데이트되었습니다.

### 경보 알림의 쿼리 레이블 보간

이제 경보 레이블 데이터를 템플릿 변수로 경보 알림에 삽입하여 알림 수신자에게 자세한 정보를 제공할 수 있습니다. 경보 쿼리를 평가할 때 존재하는 레이블은 `${Label}` 구문을 사용하여 경보 규칙 이름과 경보 알림 메시지 필드에 사용할 수 있습니다. 경보가 경보 발생 상태에 있을 때 경보 레이블 데이터가 알림 필드에 자동으로 삽입됩니다. 같은 레이블에 고유한 값이 여러 개 있으면 값이 쉼표로 구분됩니다.

[그림: 경보 알림의 변수 지원](https://grafana.com/static/img/docs/alerting/alert-notification-template-7-4.png)

### 콘텐츠 보안 정책 지원

크로스 사이트 스크립팅(XSS)과 데이터 삽입 공격을 비롯한 특정 유형의 공격을 탐지하고 완화하는 데 도움이 되는 보안 계층인 [콘텐츠 보안 정책(CSP)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) 지원을 추가했습니다.

CSP 지원은 기본적으로 비활성화되어 있으며, 활성화하려면 Grafana 설정에서 `content_security_policy = true`를 설정해야 합니다. 활성화하는 경우 `content_security_policy_template` 설정을 통해 CSP 헤더 템플릿도 검토하고 필요하면 조정해야 합니다.

프런트엔드 코드에서 할 수 있는 일을 제한할 수 있습니다. 무엇을 로드할 수 있는지, 어떤 JavaScript가 실행되는지를 제한하세요. 일부 플러그인과는 호환되지 않습니다.

이 변경에 따라 [content_security_policy](../setup-grafana/configure-grafana/index.md#content_security_policy)와 [content_security_policy_template](../setup-grafana/configure-grafana/index.md#content_security_policy_template)이 [설정](../setup-grafana/configure-grafana/index.md)에 추가되었습니다.

### UI에서 사용자 숨기기

이제 `hidden_users` 설정을 사용하여 UI에서 특정 사용자를 숨길 수 있습니다. 예를 들어 자동화 목적으로 사용하는 사용자를 숨기는 데 이 기능을 사용할 수 있습니다.

이 기능을 위해 [설정](../setup-grafana/configure-grafana/index.md#hidden_users)이 업데이트되었습니다.

### Elasticsearch 데이터 소스 업데이트

Grafana 7.4에는 다음과 같은 개선 사항이 포함되어 있습니다.

- 계열 차분(serial differencing) 파이프라인 집계 지원을 추가했습니다.
- 이동 함수(moving function) 파이프라인 집계 지원을 추가했습니다.
- terms 집계에서 백분위수와 확장 통계에 따른 정렬 지원을 추가했습니다.
- 경보 쿼리의 날짜 히스토그램 자동 간격 처리를 업데이트했습니다.

> **참고:** 브라우저 접근 모드를 사용 중단했습니다. 이 모드는 향후 릴리스에서 제거될 예정입니다.

자세한 내용은 [Elasticsearch 문서](../datasources/elasticsearch/index.md)를 참고하세요.

### Azure Monitor 업데이트

Azure의 서비스 이름과 일치시키고 개념을 Grafana의 나머지 부분에 맞추기 위해, Azure Monitor 쿼리 유형의 이름을 Metrics로, Azure Logs Analytics의 이름을 Logs로 변경했습니다.

이 변경을 반영하여 [Azure Monitor](../datasources/azure-monitor/index.md)가 업데이트되었습니다.

### Google Cloud Monitoring에 MQL 지원 추가

이제 Monitoring Query Language(MQL)를 사용하여 시계열 데이터를 쿼리할 수 있습니다. MQL은 시계열 데이터를 검색하고 필터링하고 조작할 수 있는 표현력이 풍부한 텍스트 기반 인터페이스를 제공합니다.

시각적 쿼리 빌더와 달리 MQL을 사용하면 출력 데이터의 시간 범위와 주기를 제어하고, 데이터를 집계하기 위한 새 레이블을 만들고, 과거 값에 대한 현재 값의 비율을 계산하는 등의 작업을 할 수 있습니다.

MQL은 일련의 연산과 함수를 사용합니다. 연산은 일반적인 파이프 메커니즘으로 서로 연결되며, 한 연산의 출력이 다음 연산의 입력이 됩니다. 연산을 연결하면 복잡한 쿼리를 점진적으로 구성할 수 있습니다.

Cloud Monitoring 쿼리 편집기에서 쿼리 유형 Metrics를 선택하면 시각적 쿼리 빌더와 MQL의 편집기 모드 사이를 전환할 수 있습니다. 자세한 내용은 [Google Cloud Monitoring 문서](../datasources/google-cloud-monitoring/index.md#import-pre-configured-dashboards)를 참고하세요.

이 기여를 해 주신 [mtanda](https://github.com/mtanda) 님께 깊이 감사드립니다!

## Google Cloud Monitoring용 엄선된 대시보드

Google Cloud Monitoring 데이터 소스에는 가장 인기 있는 일부 GCP 서비스를 위해 미리 설정된 대시보드가 함께 제공됩니다. 이 엄선된 대시보드는 GCP 대시보드 샘플 저장소에 있는 비슷한 대시보드를 기반으로 합니다. 이번 릴리스에서는 미리 설정된 대시보드 모음을 확장했습니다.

[그림: 미리 설정된 Google Cloud Monitoring 대시보드](https://grafana.com/static/img/docs/google-cloud-monitoring/curated-dashboards-7-4.png)

대시보드를 맞춤 설정하려면 다른 이름으로 저장하는 것이 좋습니다. 그렇지 않으면 대시보드의 새 버전이 출시될 때 대시보드를 덮어쓰게 됩니다.

자세한 내용은 [Google Cloud Monitoring 문서](../datasources/google-cloud-monitoring/index.md#import-pre-configured-dashboards)를 참고하세요.

### 쿼리 편집기 도움말

이전에 DataSource Start Pages 또는 Cheat Sheets라고 부르던 기능의 이름이 Query Editor Help로 변경되었으며, 이제 Explore뿐 아니라 패널 쿼리 편집기에서도 지원됩니다(데이터 소스에 따라 다름).

이 기능에 따라 [쿼리](../visualizations/panels-visualizations/query-transform-data/index.md#manage-queries)가 업데이트되었습니다.

플러그인에 쿼리 편집기 도움말 컴포넌트를 추가하는 방법에 대한 자세한 내용은 [쿼리 편집기 도움말 컴포넌트 추가하기](https://grafana.com/developers/plugin-tools/how-to-guides/data-source-plugins/add-query-editor-help)를 참고하세요.

### 변수 검사기

변수 목록에는 쿼리와 패널 이름에서 변수가 참조되는지 여부를 나타내는 열이 추가되었습니다. 종속성 그래프를 사용하면 변수 종속성을 쉽게 확인할 수 있습니다. 그래프 안의 변수 이름을 클릭하여 필요에 따라 변수를 업데이트할 수 있습니다.

자세한 내용은 [변수와 그 종속성 검사하기](../visualizations/dashboards/variables/inspect-variable.md)를 참고하세요.

## Grafana Enterprise 기능

이 기능들은 Grafana Enterprise 에디션에 포함되어 있습니다.

### 라이선스 변경 사항

청구를 위해 사용자의 역할을 결정할 때, 대시보드를 편집하고 저장할 수 있는 사용자는 편집자(Editor)로 간주됩니다. 여기에는 조직 수준에서 편집자 또는 관리자(Admin)인 사용자와 [대시보드 권한](../administration/user-management/manage-dashboard-permissions/index.md)을 통해 관리자 또는 편집 권한을 부여받은 사용자가 포함됩니다.

뷰어(Viewer) 또는 편집자의 수가 라이선스 한도에 도달하면, 관리자에게만 라이선스 한도에 도달했음을 알리는 배너가 Grafana에 표시됩니다. 이전에는 모든 사용자에게 배너가 표시되었습니다.

Grafana Enterprise 라이선스 토큰은 매일 자동으로 업데이트되므로 더 이상 라이선스를 수동으로 업데이트할 필요가 없으며, 라이선스에 사용자를 추가하는 과정도 이전보다 원활해졌습니다.

자세한 내용은 [라이선스 제한](../administration/enterprise-licensing/index.md#license-restrictions)을 참고하세요.

### 사용 인사이트를 Loki로 내보내기

이제 사용 인사이트 로그를 Loki로 내보내고 Grafana에서 쿼리할 수 있습니다. 사용 인사이트 로그에는 대시보드 방문, 데이터 소스 조회, 쿼리, 오류 등이 포함됩니다.

자세한 내용은 [사용 인사이트 로그 내보내기](../setup-grafana/configure-security/export-logs.md)를 참고하세요.

### 새로운 감사 로그 이벤트

토큰이 만료되거나 취소되는 시점과 [SAML 단일 로그아웃](../setup-grafana/configure-access/configure-authentication/saml/index.md#single-logout)에 따라 새로운 로그아웃 이벤트가 기록됩니다. 어떤 세션에서 로그아웃되었는지 파악할 수 있도록 모든 감사 로그에 `tokenId` 필드가 추가되었습니다.

또한 상태(success / failure) 레이블과 로거(loki / file / console) 레이블이 있는 감사 로그 쓰기 작업 카운터가 추가되었습니다.

이 변경 사항을 반영하여 [감사](../setup-grafana/configure-security/audit-grafana.md)가 업데이트되었습니다.

### 보고서의 유니코드 지원

이제 유니코드 기반 문자를 위해 기본값이 아닌 다른 글꼴을 선택할 수 있습니다. 그 결과 자동으로 생성된 대시보드 PDF에 예를 들어 중국어나 키릴 문자 텍스트가 포함되어 있어도 이를 표시할 수 있습니다. 글꼴을 추가할수록 보고서의 크기가 커지므로 이 기능은 기본적으로 켜져 있지 않습니다.

이 변경에 따라 [보고](../visualizations/dashboards/create-reports/index.md#rendering-configuration)가 업데이트되었습니다.

### 요청 보안

요청 보안은 Grafana 서버에서 나가는 요청을 제한하는 방법을 도입하며, 사용자가 생성한 요청을 대상으로 합니다.

자세한 내용은 [요청 보안](../setup-grafana/configure-security/configure-request-security.md)을 참고하세요.

## 호환성을 깨는 변경 사항

다음 Grafana 7.4 변경 사항은 이전 기능을 작동하지 않게 할 수 있습니다.

### 플러그인 호환성

AngularJS를 버전 1.6.6에서 1.8.2로 업그레이드했습니다. 이 업그레이드로 인해 일부 오래된 angular 플러그인이 작동하지 않을 수 있으며, 이 경우 약간의 업데이트가 필요합니다. 이는 미리 할당된 바인딩(pre-assigned bindings)이 사용 중단되고 제거되었기 때문입니다. 따라서 사용자 지정 angular 컨트롤러가 컨트롤러 생성자에서 컴포넌트 바인딩을 기대한다면 이 코드를 $onInit 함수로 옮겨야 합니다. AngularJS 코드를 마이그레이션하는 방법에 대한 자세한 내용은 마이그레이션 가이드를 열고 pre-assigning bindings를 검색하세요.

모든 angular 패널 플러그인과 데이터 소스가 작동하지 않게 되는 일을 막기 위해, 생성자가 호출되기 전에 이러한 컨트롤러의 바인딩이 여전히 설정되도록 하는 사용자 지정 angular inject 동작을 마련했습니다. 따라서 오래된 angular 패널과 데이터 소스 플러그인 상당수는 계속 작동합니다.

### 상수 변수 지속성에 관한 혼란 해결

상수 변수 사용에 관한 혼란을 최소화하기 위해 상수 변수를 보이게 만드는 기능을 제거했습니다. 이 변경은 또한 기존에 보이도록 설정된 모든 상수 변수를 텍스트 상자 변수로 마이그레이션합니다. 이 용도에는 텍스트 상자 변수가 더 적절한 변수 유형이라고 생각하기 때문입니다.

## 변경 이력

새 기능, 변경 사항, 버그 수정의 전체 목록은 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.
