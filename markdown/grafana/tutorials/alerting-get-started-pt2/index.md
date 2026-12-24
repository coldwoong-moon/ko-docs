<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/alerting-get-started-pt2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 시작하기 - 다차원 경보와 라우팅 방법

이 튜토리얼은 [Grafana 경보 - 첫 번째 경보를 만들고 받기](https://grafana.com/tutorials/alerting-get-started/) 튜토리얼에서 이어집니다.

이 안내서에서는 Grafana 경보의 더 복잡하지만 똑같이 기본적인 요소인 **경보 인스턴스**와 **알림 정책**을 자세히 살펴봅니다.

[동영상](https://www.youtube.com/watch?v=nI-_MEnFBQs)

각 구성 요소를 소개한 뒤 다음 방법을 배웁니다.

- 두 개 이상의 경보 인스턴스를 반환하는 경보 규칙 설정하기
- 발생 중인 경보 인스턴스를 서로 다른 수신 지점으로 라우팅하는 알림 정책 만들기
- 레이블을 사용하여 경보 인스턴스와 알림 정책 일치시키기

조직에 수신 지점이 두 개 이상 있거나, 경보 규칙이 여러 메트릭을 반환하여 각 경보 인스턴스를 특정 수신 지점으로 라우팅해 따로 처리하려는 경우 경보 인스턴스와 알림 정책을 배우는 것이 유용합니다. 이 튜토리얼에서는 각 개념을 소개한 다음 두 개념을 실제 시나리오에 적용하는 방법을 설명합니다.

## Grafana 스택 설정하기

## 시작하기 전에

이 튜토리얼을 따라 하는 방법은 여러 가지입니다.

- **Grafana Cloud**
    - Grafana Cloud 사용자는 아무것도 설치할 필요가 없습니다. [무료 계정을 만드세요](https://grafana.com/auth/sign-up/create-user).

    [경보 인스턴스](#alert-instances)로 계속 진행하세요.

- **대화형 학습 환경**
    - 또는 대화형 학습 환경 [Grafana 경보 시작하기 - 경보 라우팅](https://killercoda.com/grafana-labs/course/grafana/alerting-get-started-pt2/)에서 이 예제를 사용해 볼 수 있습니다. 모든 종속성이 이미 설치되어 완전히 설정된 환경입니다.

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

## 경보 인스턴스

[경보 인스턴스](../../alerting/fundamentals/index.md#alert-instances)는 경보 규칙 쿼리가 반환한 메트릭과 일치하는 이벤트입니다.

Grafana를 사용하여 웹사이트 트래픽을 모니터링하는 시나리오를 생각해 보겠습니다. 최근 `5`분 같은 특정 기간 안에 페이지 조회 수가 특정 임계값(`1000`회 초과)을 넘으면 경보 인스턴스를 트리거하도록 경보 규칙을 설정했습니다.

쿼리가 두 개 이상의 시계열을 반환하면 각 시계열은 모니터링되는 서로 다른 메트릭이나 측면을 나타냅니다. 이 경우 경보 규칙은 각 시계열에 개별적으로 적용됩니다.

[그림: 경보 규칙의 맥락에서 경보 인스턴스를 표시하며, 규칙이 트리거한 특정 경보와 각 상태를 강조하는 스크린샷](https://grafana.com/media/docs/alerting/alert-instance-flow.jpg)

*경보 규칙의 맥락에서 본 경보 인스턴스*

이 시나리오에서 각 시계열은 경보 규칙에 대해 독립적으로 평가됩니다. 그 결과 각 시계열마다 경보 인스턴스가 만들어집니다. 데스크톱 페이지 조회 수에 해당하는 시계열은 임계값을 충족하므로 경보 알림이 전송되는 **Firing** 상태의 경보 인스턴스가 됩니다. 모바일 경보 인스턴스 상태는 **Normal**로 유지됩니다.

## 알림 정책

[알림 정책](../../alerting/fundamentals/notifications/notification-policies.md)은 경보를 서로 다른 커뮤니케이션 채널로 라우팅하여 경보 노이즈를 줄이고 경보를 보내는 시기와 방법을 제어할 수 있게 합니다. 예를 들어 알림 정책을 사용하여 서버 다운타임에 대한 중요 경보가 온콜 엔지니어에게 즉시 전송되도록 할 수 있습니다. 또 다른 사용 사례는 성능 경보를 개발 팀으로 라우팅하여 검토하고 조치하게 하는 것입니다.

주요 특징은 다음과 같습니다.

- 경보와 정책을 레이블로 일치시켜 경보 알림을 라우팅합니다
- 알림을 보낼 시기를 관리합니다

[그림: 서로 다른 알림 채널을 통한 경보의 설정과 흐름을 포함하여 알림 정책을 사용한 경보 라우팅을 보여 주는 스크린샷](https://grafana.com/media/docs/alerting/get-started-notification-policy-tree-combo.png)

*알림 정책을 사용한 경보 라우팅*

위 다이어그램에서 경보 인스턴스와 알림 정책은 레이블로 일치됩니다. 예를 들어 레이블 `team=operations`는 경보 인스턴스 “**Pod stuck in CrashLoop**”와 “**Disk Usage -80%**”를 특정 수신 지점(operations@grafana.com)으로 경보 알림을 보내는 하위 정책과 일치시킵니다.

## 알림 정책 만들기

각 경보 인스턴스를 특정 수신 지점으로 라우팅하여 경보 규칙이 반환한 메트릭을 따로 처리하려면 알림 정책을 만듭니다.

1. 브라우저에서 Grafana Cloud 계정에 **로그인**합니다.

    OSS 및 대화형 학습 환경 사용자: 로그인하려면 Grafana가 실행 중이어야 하는 [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. **Alerts & IRM > Alerting > Notification policies**로 이동합니다.
1. Default policy에서 **+ New child policy**를 클릭합니다.
1. **Label** 필드에 `device`를 입력하고 **Value** 필드에 `desktop`을 입력합니다.
1. **Contact point** 드롭다운에서 **Webhook**을 선택합니다.

    !!! note

        수신 지점이 없으면 [수신 지점](https://grafana.com/tutorials/alerting-get-started/#create-a-contact-point)을 추가합니다.

1. Continue matching을 활성화합니다.

    하나 이상의 레이블(즉, `device` 레이블)이 일치한 뒤에도 평가가 계속되도록 **Continue matching subsequent sibling nodes**를 켭니다.

1. **Save Policy**를 클릭합니다.

    이 새 하위 정책은 레이블 `device=desktop`과 일치하는 경보를 Webhook 수신 지점으로 라우팅합니다.

1. 다른 경보 인스턴스와 일치시키기 위해 **위 단계를 반복하여 두 번째 하위 정책을 만듭니다**. 레이블에는 `device=mobile`을 사용합니다. 수신 지점에는 Webhook 통합을 사용합니다. 또는 다른 웹훅 엔드포인트나 [다른 통합](../../alerting/configure-notifications/manage-contact-points/index.md#supported-contact-point-integrations)을 사용하여 실험해 보세요.

1. Grafana가 실행 중이어야 하는 [http://localhost:3000](http://localhost:3000)을 방문합니다.
1. **Alerts & IRM > Alerting > Notification policies**로 이동합니다.
1. Default policy에서 **+ New child policy**를 클릭합니다.
1. **Label** 필드에 `device`를 입력하고 **Value** 필드에 `desktop`을 입력합니다.
1. **Contact point** 드롭다운에서 **Webhook**을 선택합니다.

    수신 지점이 없으면 [수신 지점](https://grafana.com/tutorials/alerting-get-started/#create-a-contact-point)을 추가합니다.

1. **Save Policy**를 클릭합니다.

    이 새 하위 정책은 레이블 `device=desktop`과 일치하는 경보를 Webhook 수신 지점으로 라우팅합니다.

1. 다른 경보 인스턴스와 일치시키기 위해 **위 단계를 반복하여 두 번째 하위 정책을 만듭니다**. 레이블에는 `device=mobile`을 사용합니다. 수신 지점에는 Webhook 통합을 사용합니다. 또는 다른 웹훅 엔드포인트나 [다른 통합](../../alerting/configure-notifications/manage-contact-points/index.md#supported-contact-point-integrations)을 사용하여 실험해 보세요.

## 경보 인스턴스를 반환하는 경보 규칙 만들기

이제 만들 경보 규칙은 웹 트래픽 페이지 조회 수를 모니터링하기 위한 것입니다. 목표는 경보 인스턴스가 무엇인지, 레이블 매처와 알림 정책을 사용하여 개별 경보 인스턴스 라우팅을 어떻게 활용하는지 살펴보는 것입니다.

### 경보 규칙 만들기

1. **Alerts & IRM > Alerting > Alert rules**로 이동합니다.
1. **+ New alert rule**을 클릭합니다.

### 경보 규칙 이름 입력하기

경보 알림에 표시되므로 짧고 설명적으로 지정하세요. 예를 들면 `web-traffic`입니다.

### 쿼리와 경보 조건 정의하기

이 절에서는 Grafana 관리형 경보 규칙 생성의 기본 옵션을 사용합니다. 기본 옵션을 사용하면 쿼리, 표현식(데이터를 조작하는 데 사용되며 UI의 `WHEN` 필드에 해당), 경보가 트리거되기 위해 충족해야 하는 조건(기본 모드에서는 임계값)을 정의할 수 있습니다.

Grafana에는 시뮬레이션된 시계열 데이터를 만드는 [테스트 데이터 소스](../../datasources/testdata/index.md)가 포함되어 있습니다. 이 데이터 소스는 이 튜토리얼의 데모 환경에 포함되어 있습니다. Grafana Cloud나 자체 로컬 Grafana 인스턴스에서 작업하는 경우 **Connections** 메뉴를 통해 데이터 소스를 추가할 수 있습니다.

1. 드롭다운 메뉴에서 **TestData** 데이터 소스를 선택합니다.
1. **Scenario**에서 **CSV Content**를 선택합니다.
1. 다음 CSV 데이터를 복사해 넣습니다.

    ```
    device,views
    desktop,1200
    mobile,900
    ```

    위 CSV 데이터는 여러 시계열을 반환하는 데이터 소스를 시뮬레이션하며, 각 시계열에 대해 해당 시계열의 경보 인스턴스가 만들어집니다. 반환된 데이터는 [경보 인스턴스](#alert-instances) 절의 예와 일치합니다.

1. **Alert condition** 섹션에서 다음을 수행합니다.
    - 리듀서 함수(`WHEN`)의 값은 `Last`로, 임계값은 `IS ABOVE 1000`으로 유지합니다. 이 값을 초과하면 경보 규칙이 트리거되어야 합니다.

1. **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

두 개의 시계열이 반환되어야 합니다. `desktop`은 Firing 상태이고 `mobile`은 Normal 상태입니다. 값 `1`과 `0`은 조건이 각각 `true` 또는 `false`임을 의미합니다.

[그림: 쿼리 결과와 관련 경보 세부 정보를 포함하여 두 개의 경보 인스턴스를 반환하는 Grafana 쿼리의 미리보기를 보여 주는 스크린샷](https://grafana.com/media/docs/alerting/firing-instances.png)

*Grafana에서 두 개의 경보 인스턴스를 반환하는 쿼리의 미리보기.*

### 폴더와 레이블 추가하기

1. **Folder**에서 **+ New folder**를 클릭하고 이름을 입력합니다. 예: `web-traffic-alerts`. 이 폴더에는 경보 규칙이 들어갑니다.

### 평가 동작 설정하기

경보 인스턴스의 [수명 주기](../../alerting/fundamentals/alert-rule-evaluation/index.md)에서 경보 조건(임계값)이 충족되지 않으면 경보 인스턴스 상태는 **Normal**입니다. 마찬가지로 조건이 (이 튜토리얼에서는 0인 대기 기간보다 오래) 위반되면 경보 인스턴스 상태가 다시 **Alerting**으로 전환됩니다. 이는 경보 규칙 상태가 **Firing**이고 알림이 전송된다는 의미입니다.

평가 동작을 설정하려면 다음과 같이 합니다.

1. **Evaluation group and interval**에 이름을 입력합니다. 예: `1m-evaluation`.
1. **Evaluation interval**(경보를 평가하는 빈도)을 선택합니다. `1m`을 선택합니다.
1. **pending period**를 `0s`(0초)로 설정하여 조건이 충족되는 순간 경보 규칙이 발생하게 합니다.
1. **Keep firing for**를 `0s`로 설정하여 조건이 더 이상 참이 아니면 경보가 즉시 발생을 멈추게 합니다.

### 알림 설정하기

이 절에서는 경보 인스턴스를 라우팅할 방법을 선택할 수 있습니다. 알림 정책으로 라우팅하려고 하므로 레이블이 경보 인스턴스와 일치하는지 확인해야 합니다.

1. **Advanced options** 버튼을 켜서 일치하는 알림 정책을 표시합니다.
1. **Preview routing**을 클릭합니다. 기존 레이블에 따라 어떤 정책이 경보와 일치하는지 미리보기가 표시됩니다. 각 알림 정책에서 앞서 설정한 레이블 `device=desktop`, `device=mobile`과 일치하는 두 개의 경보 인스턴스가 있어야 합니다.

    이러한 [유형의 레이블](../../alerting/fundamentals/alert-rules/annotation-label.md#label-types)은 데이터 소스 쿼리가 생성하며, 경보 규칙에 수동으로 추가할 필요 없이 알림 정책과 일치시키는 데 활용할 수 있습니다.

    [그림: 경보가 일치되어 특정 알림 채널로 라우팅되는 방식을 자세히 보여 주는, 일치된 알림 정책의 라우팅 미리보기 스크린샷](https://grafana.com/media/docs/alerting/get-started-alert-instace-routing-prev.png)

    *일치된 알림 정책의 라우팅 미리보기*

    !!! note

        두 레이블이 모두 정책과 일치하더라도 Firing 상태의 경보 인스턴스만 경보 알림을 생성합니다.

    두 레이블이 모두 정책과 일치하더라도 Firing 상태의 경보 인스턴스만 경보 알림을 생성합니다.

1. **Save rule and exit**를 클릭합니다.

이제 경보 규칙을 설정했으므로 경보 알림을 확인할 차례입니다.

## 경보 알림 받기

이제 경보 규칙이 설정되었으므로 경보가 트리거되고 해결될 때마다 수신 지점에서 경보 [알림](../../alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states.md#notifications)을 받아야 합니다. 이 예제에서는 알림 정책과 일치하도록 레이블을 설정했으므로 각 경보 인스턴스가 따로 라우팅되어야 합니다. 평가 간격(1분)이 끝나면 웹훅 엔드포인트에서 경보 알림을 받아야 합니다.

[그림: 엔드포인트가 받은 경보 페이로드의 내용과 구조를 표시하며 웹훅 엔드포인트에서 경보 알림 세부 정보를 살펴보는 스크린샷](https://grafana.com/media/docs/alerting/get-started-webhook-alert-isntance.png)

*웹훅 엔드포인트에서 경보 알림 세부 정보 살펴보기*

경보 알림 세부 정보는 데스크톱 기기의 웹사이트 조회 수에 해당하는 경보 인스턴스가 알림 정책을 통해 Webhook 수신 지점으로 올바르게 라우팅되었음을 보여 줍니다. 알림은 인스턴스가 **Firing** 상태임을 보여 주며, 경보 인스턴스를 라우팅할 수 있게 하는 레이블 `device=desktop`도 포함합니다.

경보 규칙의 CSV 데이터를 자유롭게 변경하여 레이블 `device=mobile`과 일치하는 경보 인스턴스의 라우팅을 트리거해 보세요.

## 요약

이 튜토리얼에서는 Grafana 경보가 데이터 소스 쿼리로 생성된 레이블을 사용하여 개별 경보 인스턴스를 라우팅하고 이러한 레이블을 알림 정책과 일치시켜 경보 알림을 특정 수신 지점으로 라우팅하는 방법을 배웠습니다.

문제가 발생하면 [Grafana 커뮤니티 포럼](https://community.grafana.com/)에 질문을 올려 주세요.

## [Grafana 경보: 경보 알림 그룹화하기](https://grafana.com/tutorials/alerting-get-started-pt3/)에서 더 알아보기

!!! tip

    [Grafana 경보 시작하기: 경보 알림 그룹화하기](https://grafana.com/tutorials/alerting-get-started-pt3/)에서는 경보 알림을 효과적으로 그룹화하는 방법을 배웁니다.

[Grafana 경보 시작하기: 경보 알림 그룹화하기](https://grafana.com/tutorials/alerting-get-started-pt3/)에서는 경보 알림을 효과적으로 그룹화하는 방법을 배웁니다.
