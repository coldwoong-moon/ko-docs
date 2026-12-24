<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/alerting-get-started-pt3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 시작하기 - 경보 알림 그룹화하기

이 튜토리얼은 [Grafana 경보 시작하기 - 경보 라우팅](https://grafana.com/tutorials/alerting-get-started-pt2/) 튜토리얼에서 이어집니다.

[동영상](https://www.youtube.com/watch?v=WZ8gqKIQ5Oc)

Grafana 경보의 그룹화는 관련된 경보 인스턴스를 간결한 단일 알림으로 결합하여 알림 노이즈를 줄입니다. 온콜 엔지니어가 쏟아지는 알림을 정리하는 대신 인시던트 해결에 집중할 수 있으므로 유용합니다.

그룹화는 알림 정책의 레이블을 사용하여 설정합니다. 이러한 레이블은 경보 인스턴스가 생성하거나 사용자가 설정한 레이블을 참조합니다.

알림 정책을 사용하면 각 경보 인스턴스 그룹에 대해 알림을 보내는 빈도도 정의할 수 있습니다.

이 튜토리얼에서는 다음을 수행합니다.

- 경보 규칙 그룹화의 동작 방식을 배웁니다.
- 그룹화를 처리하는 알림 정책을 만듭니다.
- 실제 시나리오의 경보 규칙을 정의합니다.
- 그룹화된 경보 알림을 받아 검토합니다.

## Grafana 스택 설정하기

## 시작하기 전에

이 튜토리얼을 따라 하는 방법은 여러 가지입니다.

- **Grafana Cloud**
    - Grafana Cloud 사용자는 아무것도 설치할 필요가 없습니다. [무료 계정을 만드세요](https://grafana.com/auth/sign-up/create-user).

    [경보 규칙 그룹화의 동작 방식](#how-alert-rule-grouping-works)으로 계속 진행하세요.

- **대화형 학습 환경**
    - 또는 대화형 학습 환경 [Grafana 경보 시작하기 - 그룹화](https://killercoda.com/grafana-labs/course/grafana/alerting-get-started-pt3/)에서 이 예제를 사용해 볼 수 있습니다. 모든 종속성이 이미 설치되어 완전히 설정된 환경입니다.

- **Grafana OSS**
    - Grafana 스택을 로컬에서 실행하려면 다음 애플리케이션이 설치되어 있는지 확인하세요.

    - [Docker Compose](https://docs.docker.com/get-docker/)(macOS 및 Windows용 Docker for Desktop에 포함됨)
    - [Git](https://git-scm.com/)

### Grafana 스택 설정하기(OSS 사용자)

Grafana 스택을 사용한 데이터 관찰을 시연하기 위해 다음 파일을 다운로드하여 실행합니다.

1. [튜토리얼 환경 저장소](https://www.github.com/grafana/tutorial-environment)를 복제합니다.

    ```
    git clone https://github.com/grafana/tutorial-environment.git
    ```

1. 저장소를 복제한 디렉터리로 이동합니다.

    ```
    cd tutorial-environment
    ```

1. Grafana 스택을 실행합니다.

    ```
    docker compose up -d
    ```

    ```bash
    docker-compose up -d
    ```

    `docker compose up -d`를 처음 실행하면 Docker가 튜토리얼에 필요한 모든 리소스를 다운로드합니다. 인터넷 연결 상태에 따라 몇 분 정도 걸릴 수 있습니다.

    !!! note

        시스템에서 이미 Grafana, Loki 또는 Prometheus가 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려고 하므로 오류가 표시될 수 있습니다. 이런 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

    참고:

    시스템에서 이미 Grafana, Loki 또는 Prometheus가 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려고 하므로 오류가 표시될 수 있습니다. 이런 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

## 경보 규칙 그룹화의 동작 방식

경보 알림 그룹화는 **레이블**과 **타이밍 옵션**으로 설정합니다.

- **레이블**은 경보 규칙을 알림 정책에 매핑하고 그룹화를 정의합니다.
- **타이밍 옵션**은 알림을 보내는 시기와 빈도를 제어합니다.

[그림: 레이블과 그룹을 포함한 알림 정책 구성 요소에 대한 다이어그램](https://grafana.com/media/docs/alerting/alerting-notification-policy-diagram-with-labels-v3.png)

### 레이블 유형

**예약된 레이블**(기본):

- Grafana가 자동으로 생성합니다. 예: `alertname`, `grafana_folder`.
- 예: `alertname="High CPU usage"`.

**사용자 설정 레이블**:

- 경보 규칙에 수동으로 추가합니다.
- 예: `severity`, `priority`.

**쿼리 레이블**:

- 데이터 소스 쿼리가 반환합니다.
- 예: `region`, `service`, `environment`.

### 타이밍 옵션

**Group wait**: 첫 번째 알림을 보내기 전의 시간입니다.
**Group interval**: 한 그룹의 알림 사이의 시간입니다.
**Repeat interval**: 변경되지 않은 그룹의 알림을 다시 보내기 전의 시간입니다.

**레이블 값이 같은** 경보는 함께 그룹화되며 타이밍 옵션이 알림 빈도를 결정합니다.

자세한 내용은 다음을 참고하세요.

- [경보 그룹화](../../alerting/fundamentals/notifications/group-alert-notifications.md)
- [경보 레이블](../../alerting/fundamentals/alert-rules/annotation-label.md#label-types)

## 경보 그룹화가 동작하는 실제 예제

### 시나리오: 분산 애플리케이션 모니터링하기

여러 리전에서 CPU 사용량, 메모리 사용률, 네트워크 지연 시간 같은 메트릭을 모니터링하고 있다고 가정합니다. 이러한 경보 규칙 중 일부에는 `region: us-west`와 `region: us-east` 같은 레이블이 포함됩니다. 이러한 리전에서 여러 경보 규칙이 트리거되면 알림이 쏟아질 수 있습니다.

### 그룹화를 관리하는 방법

경보 규칙 알림을 그룹화하려면 다음과 같이 합니다.

1. **레이블 정의**: `region`, `metric` 또는 `instance` 레이블을 사용하여 경보를 분류합니다.
1. **알림 정책 설정**:
    - **쿼리 레이블** "region"별로 경보를 그룹화합니다.
    - 예:
        - `region: us-west`의 경보 알림은 서부 해안 팀으로 갑니다.
        - `region: us-east`의 경보 알림은 동부 해안 팀으로 갑니다.
1. 알림 빈도를 제어하기 위해 알림을 보내는 **타이밍 옵션**을 지정합니다.
    - 예:
        - **Group interval**: 같은 경보 그룹의 업데이트를 보내는 빈도를 결정하는 설정입니다. 기본적으로 이 간격은 5분이지만 필요에 따라 더 짧거나 길게 사용자 지정할 수 있습니다.

## 경보 규칙 그룹화 설정하기

### 알림 정책

위 예제에 따라 region 레이블이 있는 경보 인스턴스를 특정 수신 지점으로 라우팅하는 [알림 정책](../../alerting/fundamentals/notifications/notification-policies.md)을 만듭니다. 목표는 리전마다 하나의 통합된 알림을 받는 것입니다. 그룹화의 동작 방식을 시연하기 위해 동부 해안 팀의 경보 알림은 그룹화하지 않습니다. 타이밍과 관련해서는 해당 리전에 특정 일정을 정의합니다. 이 설정은 상위 정책의 설정을 재정의하여 특정 레이블(즉, 리전)의 동작을 세밀하게 조정합니다.

1. Grafana에 로그인합니다.
    - **Grafana Cloud** 사용자: Grafana Cloud를 통해 로그인합니다.
    - **OSS 사용자**: [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. **Notification Policies**로 이동합니다.
    - **Alerts & IRM > Alerting > Notification Policies**로 이동합니다.

1. 하위 정책을 추가합니다.
    - Default policy에서 **+ New child policy**를 클릭합니다.
    - **Label**: `region`
    - **Operator**: `=`
    - **Value**: `us-west`

        이 레이블은 region 레이블이 us-west인 경보 규칙과 일치합니다.

1. **Contact point**를 선택합니다.
    - **Webhook**을 선택합니다.

    수신 지점이 없으면 [수신 지점](../../alerting/configure-notifications/manage-contact-points/index.md#add-a-contact-point)을 추가합니다.

1. Continue matching을 활성화합니다.
    - 하나 이상의 레이블(즉, region 레이블)이 일치한 뒤에도 평가가 계속되도록 **Continue matching subsequent sibling nodes**를 켭니다.

1. 그룹화 설정을 재정의합니다.
    - **Override grouping**을 켭니다.
    - **Group by**: 레이블로 `region`을 추가합니다. 기존 레이블은 제거합니다.

        **Group by**는 같은 그룹화 레이블을 공유하는 경보를 단일 알림으로 통합합니다. 예를 들어 `region=us-west`인 모든 경보가 하나의 알림으로 결합되어 관리하기 쉬워지고 경보 피로가 줄어듭니다.

1. 사용자 지정 타이밍을 설정합니다.
    - **Override general timings**를 켭니다.
    - **Group interval**: `2m`. 이렇게 하면 같은 경보 그룹의 후속 알림이 2분 간격으로 전송됩니다. 기본값은 5분이지만 여기서는 시연을 위해 더 빠른 피드백을 제공하고자 2분을 선택했습니다.

        **타이밍 옵션**은 알림을 보내는 빈도를 제어하며, 시기적절한 경보와 노이즈 최소화 사이의 균형을 맞추는 데 도움이 됩니다.

1. 저장하고 반복합니다.
    - `region = us-east`에 대해 위 단계를 반복하되 그룹화와 타이밍 옵션은 재정의하지 않습니다. 수신 지점으로 다른 웹훅 엔드포인트를 사용합니다.

    [그림: 경보 알림을 라우팅하고 그룹화하는 두 개의 중첩된 알림 정책](https://grafana.com/media/docs/alerting/notificaiton-policies-region.png)

    이러한 중첩 정책은 region 레이블이 us-west 또는 us-east인 경보 인스턴스를 라우팅해야 합니다. us-west 리전 팀만 그룹화된 경보 알림을 받아야 합니다.

    !!! note

        레이블 매처는 `AND` 논리 연산자로 결합됩니다. 즉, 규칙이 정책에 연결되려면 모든 매처가 충족되어야 합니다. 같은 레이블 키(예: region)를 서로 다른 값(예: us-west와 us-east)과 함께 사용하려고 하면 단일 키가 동시에 여러 값을 가지는 것은 논리적으로 불가능하므로 조건이 일치하지 않습니다.

        하지만 `region!=us-east && region=!us-west`는 일치할 수 있습니다. 예를 들어 `region=eu-central`인 레이블 집합과 일치합니다.
        또는 동일한 레이블 키에는 정규 표현식 매처(예: `region=~us-west|us-east`)를 사용하세요.

1. Grafana가 실행 중이어야 하는 [http://localhost:3000](http://localhost:3000)을 방문합니다.
1. **Alerts & IRM > Alerting > Notification policies**로 이동합니다.
1. Default policy에서 **+ New child policy**를 클릭합니다.
    - Default policy에서 **+ New child policy**를 클릭합니다.
    - **Label**: `region`
    - **Operator**: `=`
    - **Value**: `us-west`

    이 레이블은 region 레이블이 us-west인 경보 규칙과 일치합니다

1. **Contact point**를 선택합니다.
    - **Webhook**을 선택합니다.

    수신 지점이 없으면 수신 지점을 추가합니다.

1. Continue matching을 활성화합니다.
    - 하나 이상의 레이블(즉, region 레이블)이 일치한 뒤에도 평가가 계속되도록 **Continue matching subsequent sibling nodes**를 켭니다.

1. 그룹화 설정을 재정의합니다.
    - **Override grouping**을 켭니다.
    - **Group by**: `region`.

        **Group by**는 같은 그룹화 레이블을 공유하는 경보를 단일 알림으로 통합합니다. 예를 들어 `region=us-west`인 모든 경보가 하나의 알림으로 결합되어 관리하기 쉬워지고 경보 피로가 줄어듭니다.

1. 사용자 지정 타이밍을 설정합니다.
    - **Override general timings**를 켭니다.
    - **Group interval**: `2m`. 이렇게 하면 같은 경보 그룹의 후속 알림이 2분 간격으로 전송됩니다. 기본값은 5분이지만 여기서는 시연을 위해 더 빠른 피드백을 제공하고자 2분을 선택했습니다.

        **타이밍 옵션**은 알림을 보내는 빈도를 제어하며, 시기적절한 경보와 노이즈 최소화 사이의 균형을 맞추는 데 도움이 됩니다.

1. 저장하고 반복합니다.
    - `region = us-east`에 대해 다른 웹훅이나 다른 수신 지점으로 반복합니다.

        **참고**: 레이블 매처는 `AND` 논리 연산자로 결합됩니다. 즉, 규칙이 정책에 연결되려면 모든 매처가 충족되어야 합니다. 같은 레이블 키(예: region)를 서로 다른 값(예: us-west와 us-east)과 함께 사용하려고 하면 단일 키가 동시에 여러 값을 가지는 것은 논리적으로 불가능하므로 조건이 일치하지 않습니다.

        하지만 `region!=us-east && region=!us-west`는 일치할 수 있습니다. 예를 들어 `region=eu-central`인 레이블 집합과 일치합니다. 또는 동일한 레이블 키에는 정규 표현식 매처(예: `region=~us-west|us-east`)를 사용하세요.

## 경보 규칙 만들기

이 절에서는 애플리케이션 모니터링 예제를 기반으로 경보 규칙을 설정합니다.

1. **Alerts & IRM > Alerting > Alert rules**로 이동합니다.
2. **+ New alert rule**을 클릭합니다.

### 경보 규칙 이름 입력하기

경보 알림에 표시되므로 짧고 설명적으로 지정하세요. 예를 들면 `High CPU usage - Multi-region`입니다.

### 쿼리와 경보 조건 정의하기

이 절에서는 Grafana 관리형 경보 규칙 생성의 기본 옵션을 사용합니다. 기본 옵션을 사용하면 쿼리, 표현식(데이터를 조작하는 데 사용되며 UI의 `WHEN` 필드에 해당), 경보가 트리거되기 위해 충족해야 하는 조건(기본 모드에서는 임계값)을 정의할 수 있습니다.

Grafana에는 시뮬레이션된 시계열 데이터를 만드는 [테스트 데이터 소스](../../datasources/testdata/index.md)가 포함되어 있습니다. 이 데이터 소스는 이 튜토리얼의 데모 환경에 포함되어 있습니다. Grafana Cloud나 자체 로컬 Grafana 인스턴스에서 작업하는 경우 **Connections** 메뉴를 통해 데이터 소스를 추가할 수 있습니다.

1. 드롭다운 메뉴에서 **TestData** 데이터 소스를 선택합니다.
1. **Scenario**에서 **CSV Content**를 선택합니다.
1. 다음 CSV 데이터를 복사해 넣습니다.
    - 데이터 소스로 **TestData**를 선택합니다.
    - **Scenario**를 **CSV Content**로 설정합니다.
    - 다음 CSV 데이터를 사용합니다.

        ```csv
        region,cpu-usage,service,instance
        us-west,35,web-server-1,server-01
        us-west,81,web-server-1,server-02
        us-east,79,web-server-2,server-03
        us-east,52,web-server-2,server-04
        us-west,45,db-server-1,server-05
        us-east,77,db-server-2,server-06
        us-west,82,db-server-1,server-07
        us-east,93,db-server-2,server-08
        ```

    반환된 데이터는 여러 시계열을 반환하는 데이터 소스를 시뮬레이션하며, 각 시계열에 대해 해당 시계열의 경보 인스턴스가 만들어집니다.

1. **Alert condition** 섹션에서 다음을 수행합니다.
    - 리듀서 함수(`WHEN`)의 값은 `Last`로, 임계값은 `IS ABOVE 75`로 유지합니다. 이 값을 초과하면 경보 규칙이 트리거되어야 합니다.

1. **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

    Firing 상태의 시계열 5개가 반환되어야 합니다. us-west 리전의 발생 중인 인스턴스 두 개와 us-east 리전의 인스턴스 세 개입니다.

    [그림: 경보 인스턴스를 반환하는 쿼리의 미리보기.](https://grafana.com/media/docs/alerting/regions-alert-instance-preview.png)

### 폴더와 레이블 추가하기

1. **Folder**에서 **+ New folder**를 클릭하고 이름을 입력합니다. 예: `Multi-region alerts`. 이 폴더에는 경보 규칙이 들어갑니다.

### 평가 동작 설정하기

모든 경보 규칙은 평가 그룹에 할당됩니다. 경보 규칙을 기존 평가 그룹에 할당하거나 새로 만들 수 있습니다.

1. **Evaluation group and interval**에 이름을 입력합니다. 예: `Multi-region group`.
1. **Evaluation interval**(경보를 평가하는 빈도)을 선택합니다. `1m`을 선택합니다.
1. **pending period**를 `0s`(0초)로 설정하여 조건이 충족되는 순간 경보 규칙이 발생하게 합니다(시연을 위한 대기 시간을 최소화합니다).
1. 조건이 더 이상 참이 아니면 즉시 경보 발생이 중지되도록 **Keep firing for**를 `0s`로 설정합니다.

### 알림 설정하기

경보 규칙이 발생할 때 알림을 받을 대상을 선택합니다.

1. **Use notification policy**를 선택합니다.
1. **Preview routing**을 클릭하여 올바르게 일치하는지 확인합니다.

    [그림: region 레이블 매처를 사용한 경보 인스턴스 라우팅의 미리보기](https://grafana.com/media/docs/alerting/region-notification-policy-routing-preview.png)

    미리보기에는 앞에서 설정한 레이블 매처 덕분에 데이터 소스의 region 레이블이 앞서 만든 알림 정책과 성공적으로 일치하는 것이 표시되어야 합니다.

1. **Save rule and exit**를 클릭합니다.

### 두 번째 경보 규칙 만들기

위 단계를 반복하여 높은 메모리 사용량에 대해 경보를 보내는 두 번째 경보 규칙을 만듭니다.

1. **More > Duplicate**를 클릭하여 경보 규칙을 복제합니다.
1. 이름을 `High Memory usage - Multi-region`으로 지정합니다.
1. 아래 CSV 데이터를 사용하여 메모리 사용량을 반환하는 데이터 소스를 시뮬레이션합니다.

    ```
    region,memory-usage,service,instance
    us-west,42,cache-server-1,server-09
    us-west,88,cache-server-1,server-10
    us-east,74,api-server-1,server-11
    us-east,90,api-server-1,server-12
    us-west,53,analytics-server-1,server-13
    us-east,81,analytics-server-2,server-14
    us-west,77,analytics-server-1,server-15
    us-east,94,analytics-server-2,server-16
    ```

1. Save rule and exit를 클릭합니다.

## 그룹화된 경보 알림 받기

이제 경보 규칙이 설정되었으므로 경보가 트리거될 때마다 수신 지점에서 경보 알림을 받아야 합니다.

설정된 경보 규칙이 여러 리전에서 75%를 초과하는 CPU나 메모리 사용량을 감지하면 1분마다 메트릭을 평가합니다. 조건이 지속되면 알림이 함께 그룹화되며, 첫 번째 경보를 보내기 전에 30초의 Group wait가 적용됩니다. 같은 경보 그룹의 후속 알림은 2분 간격으로 전송되어(US-west 경보 인스턴스만) 그룹화된 경보 알림의 빈도가 높아집니다. US-east 인스턴스의 후속 알림은 기본 간격인 5분마다 전송되어야 합니다. 조건이 오랜 기간 계속되면 4시간의 Repeat interval에 따라 문제가 지속되는 경우에만 경보가 다시 전송됩니다.

그 결과 알림 정책은 세 개의 알림을 라우팅해야 합니다. us-west 리전의 CPU 및 메모리 경보 인스턴스를 모두 묶은 그룹화된 알림 하나와 us-east 리전의 경보 인스턴스가 있는 별도의 알림 두 개입니다.

그룹화된 알림의 예:

```json
{
  "receiver": "US-West-Alerts",
  "status": "firing",
  "alerts": [
    {
      "status": "firing",
      "labels": {
        "alertname": "High CPU usage - Multi-region",
        "grafana_folder": "Multi-region alerts",
        "instance": "server-05",
...
  {
    "status": "firing",
      "labels": {
        "alertname": "High Memory usage - Multi-region",
        "grafana_folder": "Multi-region alerts",
        "instance": "server-10",
      },

...}
```

*us-west 수신 지점용 단일 알림으로 그룹화된 CPU 및 메모리 경보 인스턴스의 세부 정보.*

```json
{
  "receiver": "US-East-Alerts",
  "status": "firing",
  "alerts": [
    {
      "status": "firing",
      "labels": {
        "alertname": "High CPU usage - Multi-region",
        "grafana_folder": "Multi-region alerts",
        "instance": "server-03",
        "region": "us-east",
        "service": "web-server-2"
...}}}
```

*us-east 수신 지점용 별도의 알림으로 그룹화된 CPU 경보 인스턴스의 세부 정보.*

```json
{
  "receiver": "US-East-Alerts",
  "status": "firing",
  "alerts": [
    {
      "status": "firing",
      "labels": {
        "alertname": "High memory usage - Multi-region",
        "grafana_folder": "Multi-region memory alerts",
        "instance": "server-12",
        "region": "us-east"
...}}}
```

*us-east 수신 지점용 별도의 알림으로 그룹화된 메모리 경보 인스턴스의 세부 정보.*

## 결론

**알림 정책**을 설정하고 *region* 같은 **레이블**을 사용하면 특정 기준에 따라 경보 알림을 그룹화하여 적절한 팀으로 라우팅할 수 있습니다. group wait, group interval, repeat interval을 포함한 **타이밍 옵션**을 세밀하게 조정하면 노이즈를 더욱 줄이고 온콜 엔지니어에게 부담을 주지 않으면서 알림을 조치 가능한 상태로 유지할 수 있습니다.

## [Grafana 경보: 경보 알림을 템플릿으로 만들기](https://grafana.com/tutorials/alerting-get-started-pt4/)에서 더 알아보기

!!! tip

    [Grafana 경보 시작하기: 경보 알림을 템플릿으로 만들기](https://grafana.com/tutorials/alerting-get-started-pt4/)에서는 템플릿을 사용하여 사용자 지정된 간결한 알림을 만드는 방법을 배웁니다.

[Grafana 경보 시작하기: 경보 알림을 템플릿으로 만들기](https://grafana.com/tutorials/alerting-get-started-pt4/)에서는 템플릿을 사용하여 사용자 지정된 간결한 알림을 만드는 방법을 배웁니다.
