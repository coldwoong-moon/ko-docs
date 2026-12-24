<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/alerting-get-started-pt4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 시작하기 - 경보 알림을 템플릿으로 만들기

이 튜토리얼은 [Grafana 경보 시작하기 - 알림 그룹화하기](https://grafana.com/tutorials/alerting-get-started-pt3/) 튜토리얼에서 이어집니다.

[동영상](https://www.youtube.com/watch?v=9CSrQGKeZwQ)

이 튜토리얼에서는 다음을 배웁니다.

- Grafana 경보의 두 가지 템플릿 유형인 레이블 및 어노테이션 템플릿과 알림 템플릿.
- summary와 description 어노테이션으로 경보 규칙을 설정하는 방법.
- 경보 규칙 어노테이션과 통합되는 알림 템플릿을 만드는 방법.
- 내장 알림 템플릿을 사용하여 여러 경보 인스턴스를 그룹화하고 형식을 지정하는 방법.
- 알림 템플릿 페이로드에서 경보 인스턴스를 활용하여 경보 알림을 미리 보는 방법.

## Grafana 스택 설정하기

## 시작하기 전에

이 튜토리얼을 따라 하는 방법은 여러 가지입니다.

> 참고: 이 튜토리얼에서 다루는 Grafana 경보의 일부 템플릿 기능은 현재 Grafana Cloud에서 사용할 수 있지만 아직 오픈 소스(OSS) 버전에는 출시되지 않았습니다.

- **Grafana Cloud**
    - Grafana Cloud 사용자는 아무것도 설치할 필요가 없습니다. [무료 계정을 만드세요](https://grafana.com/auth/sign-up/create-user).

    [템플릿의 작동 방식](#how-templating-works)으로 계속 진행하세요.

- **대화형 학습 환경**
    - 또는 대화형 학습 환경에서 이 예제를 사용해 볼 수 있습니다. [Grafana 경보 시작하기 - 템플릿](https://killercoda.com/grafana-labs/course/grafana/alerting-get-started-pt4/). 모든 종속성이 이미 설치된 완전히 구성된 환경입니다.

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

## 템플릿의 동작 방식

Grafana에서는 [템플릿](../../alerting/fundamentals/templates.md)을 사용하여 경보 규칙에 대한 특정 데이터를 동적으로 가져올 수 있습니다. 그 결과 더 유연하고 유익한 경보 알림 메시지를 만들 수 있습니다. 경보 규칙의 레이블과 어노테이션 또는 알림 템플릿을 템플릿으로 만들 수 있습니다. 둘 다 Go 템플릿 언어를 사용합니다.

[그림: 템플릿의 동작 방식](https://grafana.com/media/docs/alerting/how-notification-templates-works.png)

### 경보 규칙의 레이블과 어노테이션을 템플릿으로 만들기

[레이블과 어노테이션](../../alerting/alerting-rules/templates/index.md)은 템플릿이 적용되는 핵심 필드입니다. 어노테이션에서 템플릿을 사용하는 주요 장점 중 하나는 쿼리의 동적 데이터를 포함할 수 있어, 트리거된 조건과 관련된 실시간 정보를 경보에 반영할 수 있다는 것입니다. 어노테이션에서 템플릿을 사용하면 인스턴스 이름과 메트릭 값을 포함하는 등 각 경보 인스턴스의 내용을 사용자 지정할 수 있으므로 알림이 더 유익해집니다.

### 알림 템플릿

템플릿의 진정한 강점은 동적 경보 데이터로 알림의 형식을 지정하는 데 있습니다. [알림 템플릿](../../alerting/configure-notifications/template-notifications/index.md)을 사용하면 어노테이션에서 세부 정보를 가져와 명확하고 일관된 메시지를 만들 수 있습니다. 또한 여러 수신 지점에서 동일한 형식을 간단히 재사용할 수 있어 시간과 노력을 절약할 수 있습니다.

알림 템플릿을 사용하면 각 알림에서 정보가 표시되는 방식을 사용자 지정할 수 있습니다. 예를 들어 템플릿으로 발생 중이거나 해결된 경보의 세부 정보를 구성하고 형식을 지정하여, 수신자가 단일 알림 안에서 각 경보의 상태를 한눈에 더 쉽게 이해하도록 할 수 있습니다.

이 알림 템플릿은 각 경보 인스턴스의 summary와 description 어노테이션을 가져와 "firing"과 "resolved" 같은 별도의 섹션으로 구성합니다. 이렇게 하면 사용자는 개별 경보 알림의 긴 목록 대신, 관련된 모든 세부 정보가 함께 그룹화된 잘 구성된 메시지 하나를 받을 수 있습니다.

이 방법은 알림 노이즈를 줄이려는 경우, 특히 경보의 여러 인스턴스가 동시에 발생하는 상황(예: 여러 인스턴스의 높은 CPU 사용량)에서 유용합니다. 템플릿을 활용하여 관련된 모든 세부 정보를 포함하는 통합되고 읽기 쉬운 알림을 만들 수 있습니다.

## 1단계: 레이블과 어노테이션을 템플릿으로 만들기

템플릿의 작동 방식을 소개했으니 이제 다음 단계로 넘어가겠습니다. summary와 description 어노테이션이 있는 경보 규칙을 만드는 과정을 안내합니다. 이 과정에서 CPU 사용량과 인스턴스 이름을 포함하고, 나중에 알림 템플릿에서 사용합니다.

### 경보 규칙 만들기

1. Grafana에 로그인합니다.
    - **Grafana Cloud** 사용자: Grafana Cloud를 통해 로그인합니다.
    - **OSS 사용자**: [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. summary와 description 어노테이션이 포함된 경보 규칙을 만듭니다.
    - **Alerts & IRM > Alerting > Alert rules**로 이동합니다.
    - **+ New alert rule**을 클릭합니다.
    - **경보 규칙 이름**을 입력합니다. 이름을 `High CPU usage`로 지정합니다
1. **Define query an alert condition** 섹션:
    - 드롭다운 메뉴에서 TestData 데이터 소스를 선택합니다.

        [TestData](../../datasources/testdata/index.md)는 데모 환경에 포함되어 있습니다. Grafana Cloud나 자체 로컬 Grafana 인스턴스에서 작업하는 경우 Connections 메뉴를 통해 데이터 소스를 추가할 수 있습니다.

    - **Scenario**에서 **CSV Content**를 선택합니다.
    - 다음 CSV 데이터를 복사해 넣습니다.

        ```
        region,cpu-usage,service,instance
        us-west,88,web-server-1,server-01
        us-west,81,web-server-1,server-02
        us-east,79,web-server-2,server-03
        us-east,52,web-server-2,server-04
        ```

        이 데이터 세트는 여러 시계열을 반환하는 데이터 소스를 시뮬레이션하며, 각 시계열은 별도의 경보 인스턴스를 생성합니다.

1. **경보 조건** 섹션:
    - 리듀서 함수(`WHEN`)의 값은 Last로 유지하고, 75%를 초과하는 CPU 사용량을 나타내는 `IS ABOVE 75`를 임계값으로 유지합니다. 이 값을 초과하면 경보 규칙이 트리거되어야 합니다.
    - **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

    Firing 상태의 시계열 3개와 Normal 상태의 시계열 1개가 반환되어야 합니다.

    [그림: 경보 인스턴스를 반환하는 쿼리의 미리 보기](https://grafana.com/media/docs/alerting/part-4-firing-instances-preview.png)

1. Add folders and labels 섹션:
    - **Folder**에서 **+ New folder**를 클릭하고 이름을 입력합니다. 예: `System metrics`. 이 폴더에 경보 규칙이 들어 있습니다.

        참고: 여기에서 레이블을 템플릿으로 만들 수도 있지만, 이 튜토리얼에서는 대신 summary와 어노테이션 필드를 템플릿으로 만드는 데 중점을 둡니다.

1. **Set evaluation behaviour** 섹션:
    - **Evaluation group and interval**에 이름을 입력합니다. 예: `High usage`.
    - **Evaluation interval**(경보가 평가되는 빈도)을 선택합니다. `1m`을 선택합니다.
    - 조건이 충족되는 순간 경보 규칙이 발생하도록 **pending period**를 0s(0초)로 설정합니다(시연을 위해 대기 시간을 최소화합니다).
    - 조건이 더 이상 참이 아니면 즉시 경보 발생이 중지되도록 **Keep firing for**를 `0s`로 설정합니다.
1. **Configure notifications** 섹션:

    경보 규칙이 발생할 때 알림을 받을 대상을 선택합니다.

    - **Contact point**를 선택합니다. 수신 지점이 없으면 *View or create contact points*를 클릭합니다.

1. **Configure notification message** 섹션:

    이 단계에서는 경보 알림을 유익하고 이해하기 쉽게 만들기 위해 **summary**와 **description** 어노테이션을 설정합니다. 이러한 어노테이션은 템플릿을 사용하여 경보에 대한 핵심 정보를 동적으로 포함합니다.

    - **Summary** 어노테이션: 어노테이션의 값으로 다음 코드를 입력합니다.

        ```go
        {{- "\n" -}}
        Instance: {{ index $labels "instance" }}
        {{- "\t" -}} Usage: {{ index $values "A"}}%{{- "\n" -}}
        ```

        이 템플릿은 인스턴스 이름([\$labels](../../alerting/alerting-rules/templates/reference.md#labels) 데이터에서)과 현재 CPU 사용량([\$values["A"]](../../alerting/alerting-rules/templates/reference.md#values)에서)을 경보 요약에 자동으로 추가합니다. `\t`는 인스턴스 이름과 값 사이에 탭 공백을 추가합니다. 그리고 `\n`은 값 뒤에 줄바꿈을 삽입합니다.

        출력 예제:

        ```
        server-01	88
        ```

        이 출력은 어떤 인스턴스가 영향을 받는지와 해당 사용량 수준을 빠르게 확인하는 데 도움이 됩니다.

1. 선택 사항: 온콜 엔지니어가 경보 규칙의 내용을 더 잘 이해하도록 설명을 추가합니다. 예: 이 경보는 여러 인스턴스의 CPU 사용량을 모니터링하고, 어떤 인스턴스든 사용량 임계값 75%를 초과하면 트리거됩니다.
1. **Save rule and exit**를 클릭합니다.

이제 **summary** 어노테이션에 동적 템플릿이 있는 경보 규칙을 설정했으므로 다음 단계는 경보 알림 자체를 사용자 지정하는 것입니다. 기본 알림 메시지에는 summary 어노테이션이 포함되고 잘 작동하지만, 너무 장황한 경우가 많습니다.

[그림: 템플릿 어노테이션이 있는 기본 이메일 경보 알림](https://grafana.com/media/docs/alerting/templated-annotation-alert.png)

경보 알림을 더 간결하고 필요에 맞게 만들기 위해, 방금 설정한 summary 어노테이션을 참조하는 사용자 지정 **알림 템플릿**을 만듭니다. 알림 템플릿은 여러 수신 지점에서 재사용하여 일관된 경보 메시지를 보장할 수 있으므로 특히 유용합니다.

## 2단계: 알림을 템플릿으로 만들기

이 단계에서는 내장 알림 템플릿을 사용하여 경보 알림의 형식을 명확하고 체계적으로 지정합니다. 알림 템플릿을 사용하면 경보 메시지의 구조를 사용자 지정하여 더 읽기 쉽고 관련성 높게 만들 수 있습니다.

알림 템플릿이 없으면 경보 메시지에는 기본 Grafana 형식(`default.message`, 위 이미지 참고)이 포함됩니다.

### 알림 템플릿 추가하기

1. **Alerts & IRM** > **Alerting** > **Contact point**s로 이동합니다.
1. **Notification Templates** 탭을 선택합니다.
1. **+ New notification template**을 클릭합니다.
1. 이름을 입력합니다. 예: `instance-cpu-summary`.
1. **Add example** 드롭다운 메뉴에서 `Print firing and resolved alerts`를 선택합니다.

이 템플릿은 경보 인스턴스를 **발생 중인 경보**와 **해결된 경보**의 두 섹션으로 출력하고 각각에 대한 핵심 세부 정보만 포함합니다. 또한 summary와 description 어노테이션을 추가합니다.

```
{{- /* Example displaying firing and resolved alerts separately in the notification. */ -}}
{{- /* Edit the template name and template content as needed. */ -}}
{{ define "custom.firing_and_resolved_alerts" -}}
{{ len .Alerts.Resolved }} resolved alert(s)
{{ range .Alerts.Resolved -}}
  {{ template "alert.summary_and_description" . -}}
{{ end }}
{{ len .Alerts.Firing }} firing alert(s)
{{ range .Alerts.Firing -}}
  {{ template "alert.summary_and_description" . -}}
{{ end -}}
{{ end -}}
{{ define "alert.summary_and_description" }}
  Summary: {{.Annotations.summary}}
  Status: {{ .Status }}
  Description: {{.Annotations.description}}
{{ end -}}
```

참고: 알림 템플릿 이름(`{{define "<NAME>"}}`)은 고유해야 합니다. 같은 알림 템플릿 그룹이나 서로 다른 알림 템플릿 그룹에 같은 이름의 템플릿이 두 개 있을 수 없습니다.

!!! note

    알림 템플릿 이름(`{{define "<NAME>"}}`)은 고유해야 합니다. 같은 알림 템플릿 그룹이나 서로 다른 알림 템플릿 그룹에 같은 이름의 템플릿이 두 개 있을 수 없습니다.

템플릿을 나누어 살펴보면 다음과 같습니다.

- `{{ define "custom.firing_and_resolved_alerts" -}}` 섹션: `alert.summary_and_description` 템플릿으로 각 경보의 요약, 상태, 설명을 포함하여 해결된 경보의 수와 요약을 표시합니다.
- `.Alerts.Firing` 섹션: 마찬가지로 발생 중인 경보 인스턴스의 수와 세부 정보를 나열합니다.
- `alert.summary_and_description`: 이 하위 템플릿은 앞서 설정한 summary 어노테이션을 가져옵니다.

**Preview** 영역에서 알림이 어떻게 보일지 샘플을 확인할 수 있습니다. 이미 경보 규칙을 만들었으므로, 한 걸음 더 나아가 규칙의 실제 경보 인스턴스가 알림에 어떻게 표시될지 미리 볼 수 있습니다.

1. **Edit payload**를 클릭합니다.
1. **Use existing alert instance**를 클릭합니다.

    왼쪽에 경보 규칙이 나열되어야 합니다.

1. 경보 규칙을 클릭합니다.
1. 인스턴스를 선택합니다.
1. **Add alert data to payload**를 클릭합니다.

    경보 인스턴스가 미리 보기 아래쪽에 추가됩니다.

    [그림: 알림 템플릿에서 경보 인스턴스 미리 보기](https://grafana.com/media/docs/alerting/alert-instance-preview-in-template.png)

1. **Save**를 클릭합니다.

알림 템플릿이 준비되었으므로 다음 단계는 수신 지점에 적용하여 작동하는 모습을 확인하는 것입니다.

### 수신 지점에 템플릿 적용하기

1. 수신 지점에 템플릿을 적용합니다.
    - **Alerts & IRM** > **Alerting** > **Contact points**로 이동합니다.
    - 수신 지점을 편집합니다.
1. **Optional** [email] **settings** 섹션:
    - **Edit Message**를 클릭합니다.
    - **Select notification template**에서 `custom.firing_and_resolved_alerts`를 검색합니다.
    - **Save**를 클릭합니다.
1. 수신 지점을 저장합니다.

### 알림 받기

이제 템플릿이 수신 지점에 적용되었으므로 지정된 수신 지점에서 알림을 받아야 합니다.

참고: 알림을 트리거하려면 경보 규칙 평가를 일시 중지했다가 재개해야 할 수 있습니다.

[그림: CPU와 메모리 사용량에 대한 템플릿 이메일 알림](https://grafana.com/media/docs/alerting/templated-notification-cpu.png)

화면 캡처에서 알림 템플릿이 경보 인스턴스를 **발생 중인 경보**와 **해결된 경보**의 두 섹션으로 그룹화하는 방식을 볼 수 있습니다. 각 섹션에는 각 경보의 핵심 세부 정보만 포함되므로 메시지가 간결하고 집중된 상태로 유지됩니다. 또한 앞서 만든 summary와 description 어노테이션이 포함되어 영향을 받는 인스턴스와 CPU 사용량을 제공합니다.

## 결론

이 튜토리얼에서는 Grafana 경보에서 템플릿을 사용하여 동적이고 조치할 수 있는 경보 알림을 만드는 방법을 배웠습니다. 어노테이션으로 경보 규칙을 설정하고, 사용자 지정 알림 템플릿을 설계하고, 이를 수신 지점에 적용하여 경보 메시지의 명확성과 효율성을 높이는 방법을 살펴보았습니다. 경보 인스턴스를 간결한 알림으로 구성하면 노이즈를 줄이고 온콜 엔지니어가 중대한 문제를 빠르게 이해하고 해결하도록 할 수 있습니다.

Grafana의 템플릿에 대한 이해를 높이려면 다음 자료를 살펴보세요.

- **템플릿에서 사용되는 함수와 연산자 개요**:
    - [알림 템플릿 언어](../../alerting/configure-notifications/template-notifications/language.md)
    - [경보 규칙 템플릿 언어](../../alerting/alerting-rules/templates/language.md)

- [**알림 템플릿 레퍼런스**](../../alerting/configure-notifications/template-notifications/reference.md): 알림 템플릿에서 사용할 수 있는 데이터를 나열하고 특정 함수를 살펴봅니다.
- [**경보 규칙 템플릿 레퍼런스**](../../alerting/alerting-rules/templates/reference.md): 변수와 함수 같은 요소를 사용하여 경보 규칙의 동적 레이블과 어노테이션을 만드는 세부 사항을 다룹니다.

## [Grafana 경보: 동적 레이블을 사용하여 경보 라우팅하기](https://grafana.com/tutorials/alerting-get-started-pt5/)에서 더 알아보기

!!! tip

    [Grafana 경보 시작하기: 동적 레이블을 사용하여 경보 라우팅하기](https://grafana.com/tutorials/alerting-get-started-pt5/)에서는 경보를 동적으로 라우팅하고 대시보드에 연결하는 방법을 배웁니다.

[Grafana 경보 시작하기: 동적 레이블을 사용하여 경보 라우팅하기](https://grafana.com/tutorials/alerting-get-started-pt5/)에서는 경보를 동적으로 라우팅하고 대시보드에 연결하는 방법을 배웁니다.
