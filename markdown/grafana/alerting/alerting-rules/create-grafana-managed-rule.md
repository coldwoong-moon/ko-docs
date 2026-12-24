<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-grafana-managed-rule/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 관리형 경보 규칙 설정하기

!!! caution

    미리 프로비저닝된 Loki 및 Prometheus 데이터 소스 관리형 경보는 Grafana Cloud에서 사용 중단되었으며 새 스택에서 만들 수 없습니다.
    새 Grafana Cloud 스택은 기본적으로 Grafana 관리형 경보(GMA)를 사용합니다. 데이터 소스 관리형 경보(DMA)는 새 스택에 프로비저닝되지 않습니다. 기존 스택은 영향을 받지 않습니다.

    이는 Grafana Labs가 관리하는 기본 Loki 및 Prometheus Grafana Cloud 데이터 소스와 Cloud Alertmanager에 적용되며, 이들은 사용할 수 없고 Grafana가 해당 데이터 소스를 프로비저닝하지도 않습니다. 자체 Mimir, Loki 또는 Alertmanager 데이터 소스를 추가하면 데이터 소스 관리형 경보를 계속 사용할 수 있습니다.

    Cloud 사용자는 가져오기 도구를 사용하여 DMA 규칙을 GMA 규칙으로 가져올 수 있습니다. 방법에 대한 정보는 [데이터 소스 관리형 경보를 Grafana 관리형 경보로 가져오기 문서](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/)를 참고하세요.

# Grafana 관리형 경보 규칙 설정하기

Grafana 관리형 경보 규칙은 Grafana에서 경보 규칙을 만드는 기본 방법입니다.

Grafana 관리형 규칙은 Prometheus Alerting에서 모델을 이어받고 다중 데이터 소스 쿼리, 표현식 기반 변환, 고급 경보 조건, 알림의 이미지, 사용자 지정 상태 등 더 큰 유연성으로 이를 확장합니다.

Grafana 관리형 경보 규칙을 만들거나 편집하려면 아래 방법을 따르세요.

!!! tip

    주요 경보 기능에 대한 빠른 시작 튜토리얼은 [Grafana 경보 시작하기 튜토리얼](https://grafana.com/docs/grafana/latest/alerting/examples/tutorials/)을 참고하세요.

## 시작하기 전에

Grafana 관리형 경보 규칙을 만들기 전에 다음 요구 사항과 옵션을 검토하세요.

### 지원되는 데이터 소스

Grafana 관리형 경보 규칙은 데이터 소스의 `plugin.json` 파일에 `{"backend": true, "alerting": true}`가 설정된 백엔드 데이터 소스를 쿼리할 수 있습니다.

경보 규칙을 만들기 전에 쿼리하려는 데이터 소스가 호환되고 올바르게 설정되어 있는지 확인하세요.

경보 규칙을 지원하는 공개 데이터 소스는 [Grafana 플러그인 디렉터리](https://grafana.com/grafana/plugins/data-source-plugins/?features=alerting)에서 찾을 수 있습니다.

### Grafana Cloud의 경보 규칙 제한

Grafana Cloud에서 만들 수 있는 Grafana 관리형 경보 규칙 수는 Grafana Cloud 플랜에 따라 다릅니다.

- Free Forever 플랜: 무료 경보 규칙을 최대 500개 만들 수 있으며, 각 경보 규칙에는 경보 인스턴스가 최대 1000개 있을 수 있습니다.
- 모든 유료 플랜: 경보 규칙의 소프트 제한은 2000개이며 경보 인스턴스를 무제한으로 지원합니다. 제한을 늘리려면 [Cloud portal](https://grafana.com/docs/grafana-cloud/account-management/support/)에서 지원 티켓을 여세요.

### 권한

규칙을 저장하는 폴더에 **Edit** 권한이 있는 사용자만 Grafana 관리형 경보 규칙을 편집하거나 삭제할 수 있습니다. 관리자만 삭제된 Grafana 관리형 경보 규칙을 복원할 수 있습니다.

### 프로비저닝

UI에서 만든 경보 리소스를 삭제하면 더 이상 가져올 수 없습니다.

경보 규칙을 백업하고 관리하려면 설정 파일, Terraform, Alerting API 또는 `gcx` 같은 옵션을 사용하여 [경보 리소스를 프로비저닝](https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/)할 수 있습니다.

### Default와 Advanced 옵션 비교 {#default-versus-advanced-options}

Grafana 경보는 다양한 경보 요구 사항을 지원하는 여러 설정 옵션을 제공합니다.

경보 규칙 만들기를 단순화하기 위해 일부 설정은 **Default**와 **Advanced** 설정 보기를 표시합니다.

- [쿼리와 조건 정의하기](#define-query-and-condition)
- [알림 설정하기](#configure-notifications)

기본 쿼리 조건을 만들고 경보를 수신 지점으로 직접 라우팅하려면 **Default**를 사용합니다. 더 복잡한 쿼리를 정의하거나 알림 정책을 사용하여 경보를 라우팅하려면 **Advanced**를 사용합니다.

언제든지 옵션을 전환할 수 있습니다. 경보 규칙을 만들면 Grafana는 마지막 선택을 기억하고 다음 규칙의 기본값으로 사용합니다.

## 경보 규칙 이름 설정하기

1. **Alerts & IRM** -> **Alert rules** -> **+ New alert rule**을 클릭합니다.
1. 경보 규칙을 식별할 이름을 입력합니다.

    이 이름은 경보 규칙 목록에 표시됩니다. 이 규칙에서 만들어지는 모든 경보 인스턴스의 `alertname` 레이블이기도 합니다.

## 쿼리와 조건 정의하기 {#define-query-and-condition}

측정하려는 데이터를 가져오는 쿼리와 경보 규칙이 발생하기 전에 충족해야 하는 조건을 정의합니다.

데이터 소스에 따라 쿼리 편집기는 **Builder**와 **Code** 옵션을 제공합니다. **Builder**는 시각적 인터페이스로 쿼리를 구성하는 데 도움을 줍니다. **Builder** 옵션은 쿼리 언어 경험이 적은 경우에 유용하며, **Code**는 더 세밀하게 제어할 수 있도록 쿼리를 직접 작성하게 합니다. 쿼리 편집기 도구 모음의 **Builder**와 **Code** 탭을 사용하여 전환합니다.

**Default** 옵션을 사용하면 쿼리 하나와 경보 조건 하나를 설정할 수 있습니다. **Advanced** 옵션을 사용하면 더 복잡한 규칙 정의를 위해 여러 쿼리와 표현식을 사용할 수 있습니다.

??? note "Default 옵션"

    1. 데이터 소스를 선택합니다.
    1. [쿼리](../fundamentals/alert-rules/queries-conditions.md)를 추가합니다.
    1. [경보 조건](../fundamentals/alert-rules/queries-conditions.md#alert-condition)을 추가합니다.

        **When** 입력에는 리듀서 함수가 포함되며 마지막 입력은 임계값입니다.

    1. **Preview**를 클릭하여 확인합니다.

??? note "Advanced 옵션"

    1. 데이터 소스를 선택합니다.
    1. **Options** 드롭다운 메뉴에서 [시간 범위](../../visualizations/dashboards/use-dashboards/index.md#time-units-and-relative-ranges)를 지정합니다.

        Grafana 경보는 `now-24hr: now`처럼 고정된 상대 시간 범위만 지원합니다.
        `2021-12-02 00:00:00 to 2021-12-05 23:59:592` 같은 절대 시간 범위나 `now/d to: now` 같은 반상대 시간 범위는 지원하지 않습니다.

    1. 쿼리를 추가합니다.

        여러 [쿼리](../fundamentals/alert-rules/queries-conditions.md)를 추가하려면 **Add query**를 클릭합니다.

        모든 경보 규칙은 기본적으로 Grafana가 관리합니다. 데이터 소스 관리형 경보 규칙으로 전환하려면 **Switch to data source-managed alert rule**을 클릭합니다.

    1. 하나 이상의 [표현식](../fundamentals/alert-rules/queries-conditions.md#expression-queries)을 추가합니다.

        a. 각 표현식에 대해 단일 경보 규칙을 만들려면 **Classic condition**을 선택하고, 시리즈마다 별도의 경보를 생성하려면 **Math**, **Reduce**, **Resample** 옵션 중에서 선택합니다.

        Prometheus를 사용하는 경우 인스턴트 벡터와 내장 함수를 사용할 수 있으므로 추가 표현식을 더할 필요가 없습니다.

        b. **Preview**를 클릭하여 표현식이 성공하는지 확인합니다.

    1. [복구 임계값](../fundamentals/alert-rules/queries-conditions.md#recovery-threshold)을 추가하려면 **Custom recovery threshold** 토글을 활성화하고 경보가 복구되는 시점, 즉 `Alerting`이나 `Pending` 상태에서 `Normal` 상태로 전환되는 시점을 정의하는 값을 입력합니다.

        복구 임계값은 하나만 추가할 수 있으며 경보 조건의 일부여야 합니다.

    1. [경보 조건](../fundamentals/alert-rules/queries-conditions.md#alert-condition)으로 설정하려는 쿼리나 표현식에서 **Set as alert condition**을 클릭합니다.

언제든지 **Default**와 **Advanced** 옵션을 전환할 수 있습니다.

**Advanced**에서 **Default**로 전환하면 변환할 수 없는 쿼리와 표현식이 생길 수 있습니다. 이 경우 기본 설정으로 계속 재설정할지 묻는 경고 메시지가 표시됩니다.

Grafana 인스턴스에서 [Default와 Advanced 옵션 비교](#default-versus-advanced-options) 기능이 활성화되어 있지 않으면 **Advanced 옵션** 방법을 따르세요.

## 폴더와 레이블 설정하기

폴더와 레이블 집합으로 경보 규칙을 구성합니다.

**Labels** 섹션에서 경보 규칙과 알림을 구성하기 위해 레이블을 추가할지 선택할 수 있습니다. 자세한 내용은 [경보 규칙 레이블](../fundamentals/alert-rules/annotation-label.md#labels)을 참고하세요.

1. 폴더를 선택하거나 **+ New folder**를 클릭합니다.

1. 필요한 경우 레이블을 추가합니다.

    드롭다운에서 기존 키-값 쌍을 선택하여 사용자 지정 레이블을 추가하거나 새 키나 값을 입력하여 새 레이블을 추가합니다.

## 경보 평가 동작 설정하기

[경보 규칙 평가](../fundamentals/alert-rule-evaluation/index.md)를 사용하여 경보 규칙을 평가하는 빈도와 상태를 변경하는 속도를 결정합니다.

이를 위해서는 경보 규칙이 올바른 평가 그룹에 있는지 확인하고 사용 사례에 가장 적합한 대기 기간을 설정해야 합니다.

1. 평가 그룹을 선택하거나 **+ New evaluation group**을 클릭합니다.

    새 평가 그룹을 만드는 경우 그룹의 간격을 지정합니다.

    같은 그룹 안의 모든 규칙은 같은 시간 간격에 걸쳐 동시에 평가됩니다.

1. [대기 기간](../fundamentals/alert-rule-evaluation/index.md#pending-period)을 입력합니다.

    대기 기간은 경보 규칙이 발생하기 전까지 조건을 위반한 상태로 있을 수 있는 기간입니다.

    조건이 충족되면 경보는 **Pending** 상태가 됩니다.
    지정된 기간 동안 조건이 활성 상태로 유지되면 경보는 **Firing** 상태로 전환되고, 그렇지 않으면 **Normal** 상태로 돌아갑니다.

1. 선택적으로 [Keep firing for](../fundamentals/alert-rule-evaluation/index.md#keep-firing-for) 기간을 설정합니다.

    위반된 임계값 표현식이 더 이상 결과를 반환하지 않은 후 경보가 발생 상태로 유지되는 최소 시간을 설정할 수 있습니다. 그러면 여기에서 설정한 기간 동안 경보가 "Recovering" 상태로 설정됩니다. Recovering 상태는 플래핑 경보의 노이즈를 줄이는 데 사용할 수 있습니다. 위반 임계값이 해소된 직후 경보 발생을 중지하려면 "none"을 선택합니다.

1. 필요한 경우 경보 알림 일시 중지를 켭니다.

    경보를 조정하는 동안 불필요한 경보를 방지하기 위해 경보 규칙 평가를 일시 중지할 수 있습니다.
    일시 중지하면 경보 규칙 평가가 중지되고 경보 인스턴스가 만들어지지 않습니다.
    이는 알림 전달은 중지하지만 경보 규칙 평가와 경보 인스턴스 생성은 계속 허용하는 [음소거 시간](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/mute-timings/)과 다릅니다.

1. **Configure no data and error handling**에서 두 가지 시나리오에 대한 경보 동작과 경보 상태를 정의할 수 있습니다.
    - 평가가 **No data**를 반환하거나 모든 값이 null인 경우.
    - 평가가 **Error**나 타임아웃을 반환하는 경우.

    ### 데이터 없음 및 오류 처리 설정하기 {#configure-no-data-and-error-handling}

    평가가 데이터를 반환하지 않을 때의 동작을 설정합니다.

    - **Set No Data state**(기본값)

        대기 기간이 `0`이면 경보 인스턴스는 즉시 **No Data**로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 데이터를 반환하지 않으면 **No Data**로 전환됩니다.

        **No Data** 상태로 들어가면 경보 규칙은 경보 규칙 이름, UID, 데이터 소스 UID의 레이블이 있는 새 `DatasourceNoData` 경보 인스턴스를 만듭니다.

    - **Set Alerting state**

        대기 기간이 `0`이면 경보 인스턴스는 즉시 **Alerting**으로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 데이터를 반환하지 않거나 임계값을 위반하면 **Alerting**으로 전환됩니다.

    - **Set Normal state**

        경보 인스턴스는 즉시 **Normal** 상태로 전환됩니다.

    - **Keep last state**

        경보 인스턴스는 현재 상태를 유지합니다.

    평가가 오류를 반환할 때의 동작도 설정할 수 있습니다.

    - **Set Error state**(기본값)

        대기 기간이 `0`이면 경보 인스턴스는 즉시 **Error**로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 오류를 반환하면 **Error**로 전환됩니다.

        **Error** 상태로 들어가면 경보 규칙은 경보 규칙 이름, UID, 데이터 소스 UID의 레이블이 있는 새 `DatasourceError` 경보 인스턴스를 만듭니다.

    - **Set Alerting state**

        대기 기간이 `0`이면 경보 인스턴스는 즉시 **Alerting**으로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 오류를 반환하거나 임계값을 위반하면 **Alerting**으로 전환됩니다.

    - **Set Normal state**

        경보 인스턴스는 즉시 **Normal** 상태로 전환됩니다.

    - **Keep last state**

        경보 인스턴스는 현재 상태를 유지합니다.

    자세한 내용은 [경보 인스턴스 상태](../fundamentals/alert-rule-evaluation/stale-alert-instances.md)와 [No Data 또는 Error 상태 수정하기](../fundamentals/alert-rule-evaluation/nodata-and-error-states.md#modify-the-no-data-or-error-state)를 참고하세요.

1. **Configure no data and error handling**에서 [Missing series evaluations to resolve](../fundamentals/alert-rule-evaluation/stale-alert-instances.md#configure-missing-series-evaluations-to-resolve)도 설정할 수 있습니다. 이는 경보 인스턴스가 오래된 것으로 간주되기 전에 데이터 없이 지나야 하는 연속 평가 간격 수입니다.

## 알림 설정하기 {#configure-notifications}

경보 규칙이 발생할 때 누가 알림을 받을지 설정합니다.

**Default** 옵션을 사용하면 이 경보 규칙의 알림을 처리할 [수신 지점](../fundamentals/notifications/contact-points.md)을 선택할 수 있습니다. **Advanced** 옵션은 [알림 정책](../fundamentals/notifications/notification-policies.md)을 통해 알림을 라우팅합니다.

??? note "Default 옵션"

    1. 기존 [수신 지점](../fundamentals/notifications/contact-points.md)을 선택합니다.

        이 경보 규칙의 모든 알림은 이 수신 지점으로 자동 전송되며 알림 정책은 사용되지 않습니다.

    1. 선택적으로 그룹화나 타이밍 옵션 같은 추가 알림 설정을 구성합니다.

??? note "Advanced 옵션"

    이 옵션을 사용하면 이 경보 규칙의 모든 알림은 레이블을 기반으로 경보를 라우팅하는 [알림 정책 트리](../fundamentals/notifications/notification-policies.md)가 관리합니다.

    기본 정책에서 다른 정책으로 라우팅을 변경하려면 **Change**를 클릭합니다.

    이 경보 규칙의 알림을 어떤 알림 정책이 처리할지 미리 볼 수 있습니다.

    1. 이전 경보 규칙 설정을 구성한 후 **Preview routing**을 클릭합니다.

        Grafana는 경보 레이블과 쿼리 레이블에 따라 알림을 처리할 알림 정책을 표시합니다.

    1. 정책과 라우팅 세부 정보를 보려면 **View route**를 클릭합니다.

언제든지 **Default**와 **Advanced** 옵션을 전환할 수 있습니다.

Grafana 인스턴스에서 [Default와 Advanced 옵션 비교](#default-versus-advanced-options) 기능이 활성화되어 있지 않으면 **Advanced 옵션** 방법을 따르세요.

## 알림 메시지 설정하기

[어노테이션](../fundamentals/alert-rules/annotation-label.md#annotations)을 사용하여 경보에 대응하는 데 도움이 되는 정보를 경보 메시지에 추가합니다.

어노테이션은 기본적으로 알림 메시지에 포함되며, 텍스트나 [템플릿](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/)을 사용하여 쿼리의 동적 데이터를 표시할 수 있습니다.

Grafana는 여러 선택적 어노테이션을 제공합니다.

1. 선택 사항: 요약을 추가합니다.

    무슨 일이 왜 발생했는지에 대한 짧은 요약입니다.

1. 선택 사항: 설명을 추가합니다.

    경보 규칙이 무엇을 하는지에 대한 설명입니다.

1. 선택 사항: 런북 URL을 추가합니다.

    경보의 런북을 보관하는 웹페이지입니다.

1. 선택 사항: 사용자 지정 어노테이션을 추가합니다.

    경보를 해결하는 데 도움이 될 수 있는 추가 정보를 더합니다.

1. 선택 사항: **Link dashboard and panel**.

    경보 조사를 쉽게 하기 위해 [경보 규칙을 패널에 연결](link-alert-rules-to-panels.md)합니다.

1. **Save rule**을 클릭합니다.
