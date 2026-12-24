<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/alerting-get-started-pt5/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 시작하기 - 동적 레이블을 사용하여 경보 라우팅하기

Grafana 경보 시작하기 - 동적 라우팅 튜토리얼은 [Grafana 경보 시작하기 - 템플릿](https://grafana.com/tutorials/alerting-get-started-pt4/) 튜토리얼에서 이어집니다.

[동영상](https://www.youtube.com/watch?v=hSejnv1cdYY)

웹 애플리케이션이나 여러 서버를 관리하면서 CPU, 메모리, 디스크 사용량 같은 중요한 메트릭을 추적한다고 상상해 보세요. 모니터링은 필수적이며, 경보를 관리하면 팀이 노이즈에 압도되지 않고 문제에 조치할 수 있습니다.

이 튜토리얼에서는 다음 방법을 배웁니다.

- **쿼리 값에 따른 동적 라우팅**을 위해 알림 정책 활용하기: 알림 정책을 사용하여 동적으로 생성된 레이블을 기반으로 경보를 라우팅합니다. 이렇게 하면 중대한 경보는 온콜 팀에 전달되고 덜 긴급한 경보는 일반 모니터링 채널로 전달됩니다.

## 시작하기 전에

- **대화형 학습 환경**
    - 또는 [대화형 학습 환경에서 이 예제를 사용해 볼](https://killercoda.com/grafana-labs/course/grafana/alerting-get-started-pt5/) 수 있습니다. 모든 종속성이 이미 설치된 완전히 구성된 환경입니다.

- **Grafana OSS**
    - Grafana 스택을 로컬에서 실행하려면 다음 애플리케이션이 설치되어 있는지 확인하세요.
        - Docker Compose(macOS 및 Windows용 Docker for Desktop에 포함)
        - Git

### Grafana 스택 설정하기

Grafana 스택을 사용하여 데이터를 관찰하려면 다음 파일을 다운로드하고 실행합니다.

1. [튜토리얼 환경 저장소](https://github.com/tonypowa/grafana-prometheus-alerting-demo.git)를 복제합니다.

    ```bash
    git clone https://github.com/tonypowa/grafana-prometheus-alerting-demo.git
    ```

1. 저장소를 복제한 디렉터리로 이동합니다.

    ```bash
    cd grafana-prometheus-alerting-demo
    ```

1. Grafana 스택을 빌드합니다.

    ```
    docker compose build
    ```

    ```bash
    docker-compose build
    ```

1. 컨테이너를 시작합니다.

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

## 사용 사례: Prometheus와 Grafana를 사용한 시스템 상태 모니터링 및 경보

이 사용 사례에서는 모니터링 구성의 일부로 시스템의 CPU, 메모리, 디스크 사용량을 모니터링하는 데 중점을 둡니다. 이 예제는 Prometheus와 Grafana를 통해 시스템 메트릭을 수집하고 시각화하는 [Grafana Prometheus 경보 데모](https://github.com/tonypowa/grafana-prometheus-alerting-demo)를 기반으로 합니다.

여러분의 팀은 서버의 정상 상태를 보장할 책임이 있으며, Grafana의 고급 경보 기능을 활용하여 다음을 수행하려고 합니다.

- 쿼리 값에 따라 경보 알림을 받을 대상을 설정합니다.
- 쿼리 값에 따라 경보를 억제합니다.

### 시나리오

제공된 데모 구성에서는 다음을 모니터링합니다.

- CPU 사용량.
- 메모리 소비량.

중대한 경보(예: CPU 사용량 `75%` 초과)와 경고 경보(예: 메모리 사용량 `60%` 초과)가 섞여 있습니다.

이 Flask 기반 Python 스크립트는 다음을 수행하는 서비스를 시뮬레이션합니다.

- **10초**마다 무작위 CPU 및 메모리 사용량 값(10%~100%)을 생성합니다
- 이를 Prometheus 메트릭으로 노출합니다
- 각 메트릭에는 스크레이프 대상을 기반으로 한 기본 인스턴스 레이블이 포함됩니다.
    - `instance="flask-prod:5000"`
    - `instance="flask-staging:5000"`
- 앱 로직에 명시적으로 추가된 사용자 지정 배포 레이블(프로덕션 인스턴스를 동적으로 라우팅하는 추가 예제로 사용됨):
    - `deployment="prod-us-cs30"`
    - `deployment="staging-us-cs20"`

### 목표

템플릿을 사용하여 알림 정책과 일치하는 사용자 지정 레이블을 동적으로 채우고, 그에 따라 경보를 올바른 수신 지점으로 라우팅합니다.

시스템 메트릭(예: CPU, 메모리)을 검사하고 Go 템플릿 언어의 정규 표현식으로 키워드를 추출하여 발생한 각 경보와 연결된 환경을 자동으로 판별합니다.

## 1단계: 알림 정책 만들기

알림 정책은 레이블 매처를 통해 경보 인스턴스를 수신 지점으로 라우팅합니다. 애플리케이션이 반환하는 레이블(예: `job`, `instance`, `deployment`)을 알고 있으므로 이를 사용하여 경보 규칙을 일치시키고 적절한 알림 라우팅을 정의할 수 있습니다.

애플리케이션에 `environment` 레이블이 명시적으로 포함되어 있지는 않지만, 환경을 나타내는 키워드(예: prod 또는 staging)가 포함될 수 있는 `instance`나 `deployment` 같은 다른 레이블을 활용할 수 있습니다.

1. Grafana에 로그인합니다.
    - **Grafana Cloud** 사용자: Grafana Cloud를 통해 로그인합니다.
    - **OSS 사용자**: [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. **Alerts & IRM > Alerting > Notification Policies**로 이동합니다.

1. 하위 정책을 추가합니다.
    - **Default policy**에서 **+ New child policy**를 클릭합니다.
    - **Label**: `environment`.
    - **Operator**: `=`.
    - **Value**: `production`.
    - 이 레이블은 environment 레이블이 `prod`인 경보 규칙과 일치합니다.

1. **수신 지점**을 선택합니다.
    - 수신 지점이 없으면 [수신 지점](../../alerting/configure-notifications/manage-contact-points/index.md#add-a-contact-point)을 추가합니다.

    빠른 테스트를 위해 [webhook.site](https://webhook.site/)의 공개 webhook을 사용하여 경보 알림을 캡처하고 살펴볼 수 있습니다. 이 방법을 선택하는 경우 수신 지점의 드롭다운 메뉴에서 **Webhook**을 선택하세요.

1. 계속 일치시키기를 활성화합니다.
    - 하나 이상의 레이블(즉, *environment* 레이블)이 일치한 후에도 평가가 계속되도록 **Continue matching subsequent sibling nodes**를 켭니다.

1. 저장하고 반복합니다
    - 동일한 단계에 따라 또 다른 하위 정책을 만듭니다.
    - 레이블/값 쌍으로 `environment = staging`을 사용합니다.
    - 다른 수신 지점을 사용해도 됩니다.

이제 레이블이 정의되었으므로 CPU와 메모리 메트릭에 대한 경보 규칙을 만들 수 있습니다. 이러한 경보 규칙은 Prometheus에 수집되고 저장된 메트릭의 레이블을 사용합니다.

## 2단계: CPU와 메모리 사용량을 모니터링하는 경보 규칙 만들기

다음 단계에 따라 경보 규칙을 수동으로 만들고 시각화에 연결합니다.

## CPU 사용량에 대한 경보 규칙 만들기

1. Grafana 사이드바에서 **Alerts & IRM > Alerting > Alert rules**로 이동합니다.
1. **+ New alert rule**을 클릭하여 새 경보를 만듭니다.

### 경보 규칙 이름 입력하기

경보 알림에 표시되므로 짧고 설명적인 이름으로 지정합니다. 예: `cpu-usage`.

### 쿼리와 경보 조건 정의하기

1. 드롭다운 메뉴에서 **Prometheus** 데이터 소스를 선택합니다.
1. 쿼리 섹션에 다음 쿼리를 입력합니다.

    **아직 선택되지 않았다면 Code 모드로 전환하세요**

    ```
    flask_app_cpu_usage{}
    ```

1. **경보 조건** 섹션:
    - 경보의 임계값을 설정하기 위해 **WHEN QUERY IS ABOVE** 값으로 `75`를 입력합니다.
    - **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

    [그림: Grafana에서 경보 인스턴스를 반환하는 쿼리의 미리 보기.](https://grafana.com/media/docs/alerting/flask-app-metrics.png)

    `flask_app_cpu_usage`에 대해 반환된 레이블 중 `instance`와 `deployment` 레이블에는 *prod*와 *staging*이라는 용어가 포함된 값이 있습니다. 나중에 이러한 키워드를 감지하는 템플릿을 만들어, 발생한 경보 인스턴스가 관련 수신 지점(예: alerts-prod, alerts-staging)으로 라우팅되도록 합니다.

### 폴더와 레이블 추가하기

이 섹션에서는 알림 정책에 매핑할 [쿼리 값 기반의 템플릿 레이블](../../alerting/alerting-rules/templates/examples.md#based-on-query-value)을 추가합니다.

1. **Folder**에서 *+ New folder*를 클릭하고 이름을 입력합니다. 예: `app-metrics`. 이 폴더에 경보가 들어 있습니다.
1. **+ Add labels**를 클릭합니다.
1. **Key** 필드: `environment`.
1. **value** 필드에 다음 템플릿을 복사해 넣습니다.

    ```go
    {{- $env := reReplaceAll ".*([pP]rod|[sS]taging|[dD]ev).*" "${1}" $labels.instance -}}
    {{- if eq $env "prod" -}}
    production
    {{- else if eq $env "staging" -}}
    staging
    {{- else -}}
    development
    {{- end -}}
    ```

    이 템플릿은 정규 표현식을 사용하여 instance 레이블(`$labels.instance`)에서 `prod`, `staging` 또는 `dev`를 추출하고 더 읽기 쉬운 레이블(예: "prod"는 "production")로 매핑합니다.

그 결과 경보가 임계값을 초과하면 템플릿은 `instance="flask-prod:5000"`, `instance="flask-staging:5000"` 같은 레이블이나 `deployment="prod-us-cs30"` 같은 사용자 지정 레이블을 확인하고, 사용자 지정 **environment** 레이블에 production, staging 또는 development 값을 할당합니다.

그런 다음 경보 알림 정책이 이 레이블을 사용하여 경보를 적절한 팀으로 라우팅하므로, 알림이 효율적으로 전달되고 불필요한 노이즈가 줄어듭니다.

### 평가 동작 설정하기

1. + **New evaluation group**을 클릭합니다. 이름을 `system-usage`로 지정합니다.
1. **Evaluation interval**(경보가 평가되는 빈도)을 선택합니다. `1m`을 선택합니다.
1. 조건이 충족되는 순간 경보 규칙이 발생하도록 **pending period**를 `0s`(0초)로 설정합니다(시연을 위해 대기 시간을 최소화합니다).
1. 조건이 더 이상 참이 아니면 즉시 경보 발생이 중지되도록 **Keep firing for**를 `0s`로 설정합니다.

### 알림 설정하기

경보 규칙이 발생할 때 알림을 받을 대상을 선택합니다.

1. **Advance options** 버튼을 켭니다.
1. **Preview routing**을 클릭합니다.
    미리 보기에는 `environment` 레이블과 일치하는 알림 정책에 따라 어떤 발생 경보가 수신 지점으로 라우팅되는지 표시되어야 합니다.

    [그림: environment 레이블 매처와 일치하는 알림 정책.](https://grafana.com/media/docs/alerting/dynamic-routing-preview-prod-staging.png)

    environment 레이블 매처는 앞서 만든 알림 정책에 매핑되어야 합니다. 이렇게 하면 발생한 경보 인스턴스가 각 정책과 연결된 적절한 수신 지점으로 라우팅됩니다.

## 3단계: 메모리 사용량에 대한 두 번째 경보 규칙 만들기

1. 기존 경보 규칙을 복제하거나(**More > Duplicate**), 임계값 조건(예: 메모리 사용량 `60%` 초과)을 정의하여 메모리 사용량에 대한 새 경보 규칙을 만듭니다.
1. 이름을 지정합니다. 예: `memory-usage`
1. 쿼리: `flask_app_memory_usage{}`
1. 경보 규칙이 트리거되거나 해결될 때마다 메모리 사용량 어노테이션을 얻으려면 동일한 시각화에 연결합니다.

이제 CPU와 메모리 경보 규칙이 설정되었으므로, 추가한 사용자 지정 레이블 매처를 통해 알림 정책에 연결됩니다. 레이블 값은 `$labels.instance`를 사용하는 environment 템플릿에 따라 동적으로 바뀝니다. 이렇게 하면 환경에 따라 레이블 값이 production, staging 또는 development로 설정됩니다.

## 완료! 이제 경보가 동적으로 라우팅됩니다

Grafana는 쿼리의 `instance` 레이블 값(*prod*나 *staging* 같은 키워드가 포함됨)을 기반으로 템플릿을 사용하여 사용자 지정 **environment** 레이블에 `production`, `staging` 또는 `development` 값을 동적으로 할당합니다. 그러면 이 동적 레이블이 알림 정책의 레이블 매처와 일치하여 경보가 올바른 수신 지점으로 라우팅됩니다.

실제로 작동하는 모습을 보려면 **Alerts & IRM > Alerting > Active notifications**로 이동하세요

이 페이지에는 현재 알림을 트리거하고 있는 그룹화된 경보가 표시됩니다. 경보 그룹을 클릭하면 레이블 집합, 수신 지점, 경보 인스턴스 수를 볼 수 있습니다. **environment** 레이블이 `production` 같은 값으로 동적으로 채워진 것을 확인하세요.

[그림: Active notifications 섹션에서 펼친 경보](https://grafana.com/media/docs/alerting/routing-active-notification-detail.png)

마지막으로 `prod` 또는 `staging`과 연결된 수신 지점에서 알림을 받아야 합니다.

감시하는 키워드가 포함된 다른 레이블과 일치하도록 템플릿을 변경하여 자유롭게 실험해 보세요. 예를 들어 다음을 참조할 수 있습니다.

```go
$labels.deployment
```

템플릿은 [`$labels`](../../alerting/alerting-rules/templates/reference.md#labels)가 참조하는 레이블을 조정하여 대상 키워드(예: prod, staging)를 포착할 수 있을 만큼 유연해야 합니다.

## 결론

알림 정책을 사용하면 쿼리 값에 따라 경보를 라우팅하여 적절한 팀으로 전달할 수 있습니다.

## [Grafana 경보 - 경보를 시각화에 연결하기](https://grafana.com/tutorials/alerting-get-started-pt6/)에서 더 알아보기

!!! tip

    [Grafana 경보 - 경보를 시각화에 연결하기](https://grafana.com/tutorials/alerting-get-started-pt6/)에서는 Prometheus 데이터를 사용하여 경보를 만들고 그래프에 연결합니다.

[Grafana 경보 - 경보를 시각화에 연결하기](https://grafana.com/tutorials/alerting-get-started-pt6/)에서는 Prometheus 데이터를 사용하여 경보를 만들고 그래프에 연결합니다.

이 튜토리얼에서 다룬 관련 주제를 살펴보세요.

- [Grafana 경보 시작하기 - 경보 라우팅](https://grafana.com/tutorials/alerting-get-started-pt2/)에서 경보 라우팅의 작동 방식을 이해합니다.
- [Grafana 경보 시작하기 - 템플릿](https://grafana.com/tutorials/alerting-get-started-pt4/)에서 템플릿의 작동 방식을 알아봅니다.
    - 더 많은 [레이블 템플릿 예제](../../alerting/alerting-rules/templates/examples.md).
