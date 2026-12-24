<!-- 원문: https://grafana.com/docs/grafana/latest/administration/data-source-management/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 관리

Grafana는 시계열 데이터를 위해 데이터 소스라고 하는 다양한 스토리지 백엔드를 지원합니다. 이 문서에서는 관리자가 데이터 소스 권한, 레이블 기반 접근 제어(LBAC), 프로비저닝된 데이터 소스, 쿼리 및 리소스 캐싱을 포함하여 Grafana에서 데이터 소스를 관리하는 방법을 설명합니다.

조직 관리자 역할을 가진 사용자만 데이터 소스를 추가할 수 있습니다. 데이터 소스를 추가하려면 [데이터 소스 추가하기](../../datasources/index.md#add-a-data-source)를 참고하세요. 개별 데이터 소스의 설정과 사용에 대한 자세한 내용은 [데이터 소스](../../datasources/index.md)를 참고하세요.

## 데이터 소스 권한

데이터 소스 권한을 설정하여 특정 사용자가 데이터 소스를 쿼리, 편집 또는 관리하도록 허용하거나 거부할 수 있습니다. 각 데이터 소스의 설정에는 데이터 소스 권한을 특정 사용자, [서비스 계정](https://grafana.com/docs/grafana/latest/administration/service-accounts/), 팀 또는 [기본 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-users-and-permissions)로 제한할 수 있는 **Permissions** 탭이 있습니다.

- `query` 권한은 사용자가 데이터 소스를 쿼리할 수 있게 합니다.
- `edit` 권한은 사용자가 데이터 소스를 쿼리하고, 데이터 소스의 설정을 편집하고, 데이터 소스를 삭제할 수 있게 합니다.
- `admin` 권한은 사용자가 데이터 소스를 쿼리하고 편집하며 데이터 소스에 대한 권한을 변경할 수 있게 합니다.

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

기본적으로 조직의 모든 사용자는 해당 조직의 데이터 소스를 쿼리할 수 있습니다. 예를 들어 `Viewer` 역할을 가진 사용자는 접근 권한이 있는 대시보드에 존재하는 쿼리뿐만 아니라 가능한 모든 쿼리를 데이터 소스에 실행할 수 있습니다. 기본적으로 `Admin` 역할을 가진 사용자만 데이터 소스를 편집할 수 있습니다.

<div class="clearfix"></div>

### 사용자, 서비스 계정, 팀 또는 기본 역할에 데이터 소스 권한 할당하기

사용자, 서비스 계정, 팀, 기본 역할에 데이터 소스 권한을 할당할 수 있습니다. 이러한 권한은 데이터 소스를 쿼리, 편집 또는 관리하는 접근을 허용합니다.

Permissions 탭의 **Role** 옵션은 기본 역할인 **Viewer**, **Editor**, **Admin**으로 제한됩니다. 사용자 지정 역할과 고정 RBAC 역할은 이 목록에 나타나지 않습니다. 사용자 지정 역할이나 고정 역할을 가진 사용자에게 접근 권한을 부여하려면 사용자, 서비스 계정 또는 팀에 권한을 할당하세요. [역할 기반 접근 제어](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/)를 통해 `datasources:query`를 부여할 수도 있습니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Data sources**를 클릭합니다.
1. 권한을 할당하려는 데이터 소스를 선택합니다.
1. Permissions 탭에서 **Add a permission**을 클릭합니다.
1. **User**, **Service Account**, **Team** 또는 **Role**을 선택합니다.
1. 권한을 수정하려는 개체를 선택합니다. **Role**을 선택했다면 기본 조직 역할인 **Viewer**, **Editor** 또는 **Admin**을 선택합니다.
1. **Query**, **Edit** 또는 **Admin** 권한을 선택합니다.
1. **Save**를 클릭합니다.

<div class="clearfix"></div>

### 사용자, 서비스 계정, 팀 또는 기본 역할의 데이터 소스 권한 편집하기

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Data sources**를 클릭합니다.
1. 권한을 편집하려는 데이터 소스를 선택합니다.
1. Permissions 탭에서 업데이트하려는 **User**, **Service Account**, **Team** 또는 **Role** 권한을 찾습니다.
1. **Permission** 드롭다운에서 다른 옵션을 선택합니다.

<div class="clearfix"></div>

### 사용자, 서비스 계정, 팀 또는 기본 역할의 데이터 소스 권한 제거하기

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Data sources**를 클릭합니다.
1. 권한을 제거하려는 데이터 소스를 선택합니다.
1. Permissions 탭에서 제거하려는 **User**, **Service Account**, **Team** 또는 **Role** 권한을 찾습니다.
1. 권한 옆의 **X**를 클릭합니다.

<div class="clearfix"></div>

## 데이터 소스용 LBAC

데이터 소스용 레이블 기반 접근 제어(LBAC)를 사용하면 팀 구성원 자격에 따라 로그, 메트릭, 트레이스에 대한 접근을 제어할 수 있으므로, 사용자는 자신의 팀이 접근할 수 있는 데이터만 쿼리할 수 있습니다. LBAC는 Loki 및 Prometheus 데이터 소스에서 동작하며, 트레이스 지원은 Grafana Cloud에서 공개 미리 보기로 제공됩니다. 자세한 내용은 [데이터 소스용 레이블 기반 접근 제어(LBAC)](https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/)를 참고하세요.

## 프로비저닝된 데이터 소스

설정 파일에서 데이터 소스를 정의하는 [프로비저닝](../provisioning/index.md#data-sources)으로 추가된 데이터 소스와 Grafana Cloud의 Grafana 관리형 데이터 소스는 UI에서 읽기 전용입니다. 데이터 소스 권한과 관계없이 데이터 소스 설정 페이지에서 설정을 변경할 수 없습니다. 이는 [데이터 소스 권한](#data-source-permissions)과는 별개이며, 어떤 권한 수준도 프로비저닝된 데이터 소스를 UI에서 편집 가능하게 만들지 않습니다. 읽기 전용 데이터 소스의 설정 페이지에는 **Save & test** 대신 **Test** 버튼만 표시됩니다.

프로비저닝된 데이터 소스를 변경하려면 관리 방식에 맞는 방법을 사용하세요.

- **자체 관리형 Grafana:** 데이터 소스의 프로비저닝 파일을 편집한 다음 Grafana를 재시작하거나 프로비저닝을 다시 불러옵니다. 자세한 내용은 [Grafana 프로비저닝하기](../provisioning/index.md#data-sources)를 참고하세요.
- **Grafana Cloud 관리형 데이터 소스:** 직접 편집할 수 없습니다. [프로비저닝된 데이터 소스의 편집 가능한 사본 만들기](#create-an-editable-copy-of-a-provisioned-data-source)에 설명된 대로 같은 백엔드를 가리키는 편집 가능한 사본을 만드세요.

### 프로비저닝된 데이터 소스의 편집 가능한 사본 만들기

UI에서 편집할 수 있는 데이터 소스가 필요하면 같은 백엔드에 연결하는 다른 데이터 소스를 수동으로 추가한 다음, 프로비저닝된 데이터 소스와 독립적으로 관리합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 프로비저닝된 데이터 소스와 같은 데이터 소스 유형을 검색하여 선택합니다.
1. **Add new data source**를 클릭합니다.
1. 둘 다 같은 백엔드를 가리키도록 프로비저닝된 데이터 소스와 같은 연결 설정을 입력합니다. 정확한 설정은 데이터 소스 유형에 따라 다릅니다. URL 기반 데이터 소스의 경우 같은 **URL**을 사용합니다.
1. 인증을 설정합니다. Grafana Cloud에서 호스팅하는 백엔드의 경우 사용자 이름으로 Grafana Cloud 사용자 ID를, 비밀번호로 [Cloud Access Policy 토큰](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)을 사용하는 기본 인증을 사용합니다. 토큰의 접근 정책에는 백엔드를 쿼리하는 데 필요한 범위가 포함되어야 합니다.
1. **Save & test**를 클릭합니다.

사본을 만든 후에는 새 데이터 소스를 쿼리하도록 대시보드, 패널, 경보 규칙을 업데이트하세요. 기존 쿼리는 사본을 가리키도록 변경할 때까지 프로비저닝된 데이터 소스를 계속 사용합니다.

!!! note

    사본은 프로비저닝된 데이터 소스와 독립적입니다. 자격 증명 교체나 URL 업데이트처럼 프로비저닝된 데이터 소스에 이후 적용되는 변경 사항은 사본에 전파되지 않습니다. 백엔드 설정이 변경되면 사본을 수동으로 업데이트하세요.

## 쿼리 및 리소스 캐싱

쿼리 및 리소스 캐싱은 데이터 소스 쿼리와 리소스 요청의 결과를 Grafana에 일시적으로 저장합니다. 캐시된 결과가 만료되기 전에 본인이나 다른 사용자가 같은 쿼리나 리소스 요청을 다시 제출하면 Grafana는 데이터 소스에 요청을 보내는 대신 캐시의 결과를 반환합니다. 캐시에서 결과를 제공하면 데이터 소스를 쿼리하는 것보다 빠르고 데이터 소스가 처리해야 하는 요청 수가 줄어듭니다.

Grafana에서 쿼리는 Grafana가 표시하거나 변환하는 구조화된 결과인 데이터 프레임에 대한 요청입니다. 리소스는 Amazon Timestream 플러그인이 AWS에 사용 가능한 데이터베이스 목록을 요청하는 것처럼 플러그인이 수행하는 모든 HTTP 요청입니다. 데이터 소스 쿼리와 리소스에 대한 자세한 내용은 [백엔드 플러그인](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins/)에 대한 개발자 문서를 참고하세요.

캐싱 기능은 대부분의 백엔드 데이터 소스에서 동작합니다. 어떤 데이터 소스가 이를 지원하는지에 대한 자세한 내용은 [쿼리 캐싱과 함께 동작하는 데이터 소스](#data-sources-that-work-with-query-caching)를 참고하세요. Grafana [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/enterprise-configuration/#caching)에서 캐시를 전역으로 활성화하고, 각 데이터 소스에 대해 캐시 기간(TTL, Time to Live)을 개별적으로 설정할 수 있습니다.

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

Grafana는 인메모리, Redis, Memcached 캐시 백엔드를 지원합니다.

!!! note

    캐시된 쿼리를 인메모리로 저장하면 Grafana의 메모리 사용량이 증가할 수 있습니다. 프로덕션 환경에서는 Redis 또는 Memcached 백엔드를 강력히 권장합니다.

시계열 쿼리의 경우 패널이 캐시된 데이터가 있는 데이터 소스를 쿼리하면 패널의 **간격(interval)**에 따라 새 데이터를 가져오거나 캐시된 데이터를 사용합니다. Grafana는 간격을 사용하여 쿼리 시간 범위를 가까운 캐시된 시간 범위로 반올림하며, 이로써 캐시 적중 가능성이 높아집니다. 그 결과 더 넓은 패널과 시간 범위가 더 짧은 대시보드는 더 좁은 패널과 시간 범위가 더 긴 대시보드보다 새 데이터를 더 자주 가져옵니다.

패널의 간격은 [쿼리 옵션](../../visualizations/panels-visualizations/query-transform-data/index.md)에서 확인할 수 있습니다. Grafana는 이를 `time range / max data points`로 계산하며, max data points는 패널의 너비에 따라 달라집니다. 예를 들어 시간 범위가 `last 7 days`인 대시보드에서 `1000 data points`를 가진 넓은 패널은 10분마다 새 데이터를 가져옵니다: `7d / 1000 = 10m`. 이 예제에서 Grafana는 새 데이터를 위해 데이터 소스를 다시 쿼리하기 전까지 최대 10분 동안 이 패널에 캐시된 데이터를 제공합니다.

패널의 [쿼리 옵션](../../visualizations/panels-visualizations/query-transform-data/index.md)에서 **Max data points** 설정을 늘려 패널이 데이터를 더 자주 가져오도록 설정할 수 있습니다.

### 시계열 쿼리와 비시계열 쿼리의 캐싱 차이

Grafana는 데이터 소스 인스턴스, 쿼리, 시간 범위의 세 부분으로 각 캐시 키를 만듭니다. 캐싱이 얼마나 효과적인지는 쿼리가 해당 시간 범위를 어떻게 사용하는지에 달려 있습니다.

- **시계열 쿼리:** 앞에서 설명한 대로 Grafana는 요청된 시간 범위를 패널의 간격으로 반올림합니다. `last 6 hours` 같은 상대 시간 범위는 새로 고칠 때마다 약간씩 이동하는데, 이 반올림이 연속된 요청을 같은 캐시된 시간 범위로 맞추므로 대시보드를 반복해서 불러올 때 캐시에 자주 적중합니다.
- **비시계열 쿼리:** 테이블 결과나 대시보드 시간 범위를 무시하는 SQL 쿼리처럼 패널의 너비나 max data points에 따라 달라지지 않는 쿼리는 간격 반올림의 이점이 거의 없습니다. Grafana는 이후 요청이 같은 캐시 키를 생성할 때만, 즉 설정된 TTL 내에서 쿼리와 시간 범위가 동일할 때만 캐시된 결과를 재사용합니다. Grafana는 캐시된 결과의 부분 집합을 재사용하지 않습니다. `t0`부터 `t1`까지 쿼리한 다음 `t0`부터 `t2`까지 쿼리하면 Grafana는 `t0`부터 `t2`까지 전체 범위에 대해 새 쿼리를 실행합니다.

비시계열 데이터 소스의 경우 TTL이 캐시에서 결과를 제공하는 기간을 제어하는 주요 수단입니다. 결과가 설정된 TTL보다 더 자주 또는 덜 자주 변경되면 패널의 [쿼리 옵션](../../visualizations/panels-visualizations/query-transform-data/index.md)에서 개별 패널의 TTL을 재정의하세요.

### 캐싱의 이점

데이터 소스로 전송되는 쿼리와 요청 수를 줄임으로써 캐싱은 다음과 같은 이점을 제공할 수 있습니다.

- **더 빠른 대시보드:** 특히 인기 있는 대시보드의 로드 시간이 개선됩니다.
- **낮은 데이터 소스 부하:** 백엔드에 도달하는 쿼리가 줄어들어 대시보드 사용량이 많을 때도 응답성을 유지하는 데 도움이 됩니다.
- **API 비용 절감:** 종량제 또는 유료 데이터 소스 API에 대한 요청이 줄어 사용량 기반 요금이 낮아집니다.
- **속도 제한 오류 감소:** 요청량이 줄어 데이터 소스가 Grafana를 속도 제한하거나 조절할 가능성이 낮아집니다.

### 쿼리 캐싱과 함께 동작하는 데이터 소스

쿼리 캐싱은 Grafana [내장 데이터 소스](../../datasources/index.md#built-in-core-data-sources)와 `@grafana/runtime`의 `DataSourceWithBackend` 클래스를 확장하는 [백엔드 데이터 소스 플러그인](https://grafana.com/grafana/plugins/?type=datasource)에서 동작합니다.

!!! note

    CloudWatch 데이터 소스의 Logs Insights는 AWS에 로그를 요청하는 방식 때문에 쿼리 캐싱을 지원하지 않습니다.

데이터 소스가 쿼리 캐싱과 함께 동작하는지 확인하려면 [쿼리 캐싱 활성화 및 설정하기](#enable-and-configure-query-caching)의 단계를 따르세요. Grafana에서 캐싱이 활성화되어 있지만 해당 데이터 소스에 Cache 탭이 표시되지 않으면 그 데이터 소스에서는 쿼리 캐싱을 사용할 수 없습니다.

!!! note

    Elasticsearch, Prometheus, Loki 같은 일부 데이터 소스는 자체적으로 쿼리를 캐시하므로 Grafana *쿼리* 캐싱이 성능을 크게 개선하지는 않습니다. 하지만 *리소스* 캐싱은 도움이 될 수 있습니다. 자세한 내용은 [플러그인 리소스](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins/)를 참고하세요.

### 쿼리 캐싱 활성화 및 설정하기

데이터 소스의 쿼리 캐싱을 활성화하려면 조직 관리자 또는 Grafana 서버 관리자여야 합니다. Grafana 역할과 권한에 대한 자세한 내용은 [사용자와 권한 정보](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/)를 참고하세요.

기본적으로 데이터 소스 쿼리는 캐시되지 않습니다. 단일 데이터 소스의 쿼리 캐싱을 활성화하려면 다음과 같이 합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Data sources**를 클릭합니다.
1. 데이터 소스 목록에서 캐싱을 켜려는 데이터 소스를 클릭합니다.
1. **Cache** 탭으로 이동합니다.
1. **Enable**을 클릭합니다.
1. (선택 사항) 데이터 소스의 쿼리와 리소스 캐싱에 대한 사용자 지정 TTL을 선택합니다. 이 단계를 건너뛰면 Grafana는 기본 TTL을 사용합니다.

개별 대시보드 패널에 대해 데이터 소스에 설정된 TTL을 선택적으로 재정의할 수 있습니다. 이는 설정된 TTL보다 결과가 더 자주 또는 덜 자주 변경되는 쿼리가 있을 때 유용합니다. Edit Panel 뷰에서 캐싱이 활성화된 데이터 소스를 선택하고 **Query options**를 펼친 다음 TTL을 밀리초 단위로 입력합니다.

[그림: 단일 패널의 캐시 TTL 설정](https://grafana.com/media/docs/grafana/per-panel-cache-ttl-9-4.png)

!!! note

    쿼리 캐싱이 활성화되어 있는데 데이터 소스의 설정에 Cache 탭이 표시되지 않으면 해당 데이터 소스에서는 쿼리 캐싱을 사용할 수 없습니다.

쿼리 캐싱의 전역 설정을 구성하려면 [Grafana Enterprise 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/enterprise-configuration/#caching)의 `caching` 섹션을 참고하세요.

### 쿼리 캐싱 비활성화하기

단일 데이터 소스의 쿼리 캐싱을 비활성화하려면 다음과 같이 합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Data sources**를 클릭합니다.
1. 데이터 소스 목록에서 캐싱을 끄려는 데이터 소스를 클릭합니다.
1. Cache 탭에서 **Disable**을 클릭합니다.

전체 Grafana 인스턴스의 쿼리 캐싱을 비활성화하려면 [Grafana Enterprise 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/enterprise-configuration/#caching)의 `caching` 섹션에서 `enabled` 플래그를 `false`로 설정합니다. 그러면 어떤 데이터 소스에도 Cache 탭이 표시되지 않고 Grafana가 데이터 소스 쿼리 캐싱을 중지합니다.

### 캐시 지우기

성능 문제가 발생하거나 반복되는 쿼리의 실행 속도가 느려지면 캐시를 지우는 것을 고려하세요.

!!! note

    이 작업은 캐시가 활성화된 모든 데이터 소스에 영향을 줍니다. Memcached를 사용하는 경우 Grafana는 Memcached 인스턴스의 모든 데이터를 지웁니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Data sources**를 클릭합니다.
1. 데이터 소스 목록에서 캐시를 지우려는 데이터 소스를 클릭합니다.
1. Cache 탭에서 **Clear cache**를 클릭합니다.

### 캐시 없이 요청 보내기

데이터 소스 쿼리 요청에 `X-Cache-Skip: true` 헤더가 포함되어 있으면 Grafana는 캐싱 미들웨어를 건너뛰고 캐시에서 응답을 검색하지 않습니다. 이는 cURL을 사용하여 데이터 소스 쿼리를 디버깅할 때 특히 유용할 수 있습니다.

## 청크 쿼리 응답

!!! note

    이 기능은 실험적이며 기본적으로 비활성화되어 있습니다.

기본적으로 Grafana는 백엔드 데이터 소스 플러그인에서 단일 단항(unary) `QueryData` 응답으로 쿼리 결과를 가져옵니다. 결과 집합이 큰 경우 플러그인은 전송하기 전에 전체 응답을 메모리에 버퍼링해야 하므로 메모리 사용량이 높아지거나 gRPC 메시지 크기 제한 오류가 발생할 수 있습니다.

`datasources.chunkedQueries` [기능 토글](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#feature_toggles)을 활성화하면 대신 `QueryChunkedData`를 호출할 수 있습니다.

```ini
[feature_toggles]
datasources.chunkedQueries = true
```

`datasources.chunkedQueries`가 활성화되면 다음과 같이 동작합니다.

- Grafana는 백엔드 데이터 소스 플러그인에 스트리밍된 청크를 요청하고 이를 표준 쿼리 응답으로 조립합니다. `QueryChunkedData`를 구현하는 플러그인은 메모리를 제한된 범위로 유지하지만, 폴백 플러그인은 여전히 전체 응답을 버퍼링합니다. 두 경우 모두 `grafana-server` 메모리는 조립된 전체 결과 크기에 따라 증가합니다.
- 플러그인이 `QueryChunkedData`를 구현하지 않으면 Grafana는 해당 플러그인에 대해 `QueryData`로 폴백합니다.
- Grafana가 첫 번째 청크를 받은 후 오류가 발생하면 Grafana는 쿼리를 재시도하지 않고 오류를 반환합니다.
- Grafana는 `QueryData`로 폴백하는 플러그인을 포함하여 인스턴스의 모든 백엔드 데이터 소스에 대해 쿼리 캐싱을 우회합니다.
- 플러그인 요청 메트릭, 트레이스, 로그는 `queryData` 대신 `queryChunkedData` 엔드포인트를 보고합니다. `endpoint="queryData"`로 필터링하는 대시보드나 경보 규칙이 `queryChunkedData`와도 일치하도록 업데이트하세요.

## 다음 단계

- [개별 데이터 소스 추가 및 설정하기](../../datasources/index.md)
- [설정 파일로 데이터 소스 프로비저닝하기](../provisioning/index.md#data-sources)
- [역할 기반 접근 제어(RBAC)로 접근 제어하기](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/)
- [Loki 데이터 소스에 LBAC 설정하기](https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/configure-teamlbac-for-loki/)
- [Grafana Enterprise에서 전역 캐싱 설정 구성하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/enterprise-configuration/#caching)
