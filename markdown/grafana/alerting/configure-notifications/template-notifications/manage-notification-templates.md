<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/manage-notification-templates/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림 템플릿 관리하기

수신 지점에서 알림 템플릿을 선택하여 전송되는 알림 메시지를 사용자 지정할 수 있습니다.

기본적으로 Grafana는 알림 제목용 템플릿(`{{define "default.title"}}`)과 알림 메시지용 템플릿(`{{define "default.message"}}`)을 제공합니다. 두 기본 템플릿 모두 일반적인 경보 세부 정보를 표시합니다.

사용자 지정 템플릿을 만들어 알림 메시지의 내용과 형식을 사용자 지정한 다음 하나 이상의 수신 지점에 적용할 수도 있습니다. Grafana에서 사용자 지정 알림 템플릿은 알림 템플릿 그룹 안에 만들어집니다.

이 문서에서는 Grafana UI를 사용하여 수신 지점에서 템플릿을 선택하고, 템플릿을 미리 보고, 알림 템플릿 그룹을 만드는 단계별 지침을 제공합니다.

## 수신 지점의 알림 템플릿 선택하기

기존 알림 템플릿을 수신 지점에 추가하려면 다음 단계를 완료하세요.

1. 기존 수신 지점을 클릭하거나 새로 만듭니다.
1. **Optional settings**에서 템플릿이 포함된 필드를 클릭합니다.

    예를 들어 이메일 수신 지점 통합을 만드는 경우 **Message** 또는 **Subject**를 클릭합니다.

1. **Edit**를 클릭합니다.
    알림 템플릿을 선택할 수 있는 대화 상자가 열립니다.
1. **Select notification template** 또는 **Enter custom message**를 클릭하여 템플릿이나 메시지를 사용자 지정합니다.
    - 기존 알림 템플릿을 선택하고 기본 페이로드를 사용하여 [미리보기](#preview-a-notification-template)할 수 있습니다.
    - 알림 템플릿을 복사하여 **Enter custom message** 탭에서 사용할 수도 있습니다.

1. **Save contact point**를 클릭합니다.

**Enter custom message** 탭을 사용하여 사용자 지정 알림 템플릿을 만들 수 있습니다. 재사용할 수 있고 일관된 알림을 위해서는 다음 절에서 설명하는 대로 사용자 지정 알림 템플릿을 만드는 것이 모범 사례입니다.

## 알림 템플릿과 알림 템플릿 그룹 만들기

알림 템플릿을 만들어 알림 메시지를 사용자 지정하고 수신 지점에서 재사용합니다.

Grafana에서 사용자 지정 알림 템플릿(`{{define "<NAME>"}}`)은 알림 템플릿 그룹 안에 만들어지므로 여러 템플릿을 함께 테스트하고 구현할 수 있습니다.

알림 템플릿 이름(`{{define "<NAME>"}}`)은 고유해야 합니다. 같은 알림 템플릿 그룹이나 서로 다른 알림 템플릿 그룹에 이름이 같은 템플릿이 두 개 있을 수 없습니다. 따라서 `__subject`, `__text_values_list`, `__text_alert_list`, `default.title`, `default.message`처럼 기본 템플릿으로 이미 정의된 이름은 사용하지 마세요.

Grafana Cloud에서는 기본적으로 알림 템플릿을 최대 30개 만들 수 있습니다. 백그라운드 작업이 템플릿을 저장소와 동기화하는 동안 템플릿 변경이 적용되기까지 1~2분이 걸릴 수 있습니다.

Grafana에서 알림 템플릿을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Contact points**를 클릭합니다.
1. **Notification Templates** 탭을 클릭한 다음 **+ New notification template**을 클릭합니다.

1. 알림 템플릿 그룹의 이름을 입력합니다.

1. 내용 필드에 템플릿의 내용을 작성합니다.

1. 변경 사항을 저장합니다.

    내용에 `{{ define }}`이 포함되어 있지 않으면 `{{ define "<NOTIFICATION_TEMPLATE_NAME>" }}`과 `{{ end }}`가 시작과 끝에 자동으로 추가됩니다.

알림 템플릿이 두 개 이상 포함된 알림 템플릿 그룹을 만들려면 다음 단계를 완료하세요.

1. **+ New notification template**을 클릭합니다.

1. 알림 템플릿 그룹의 이름을 입력합니다.

1. 각 템플릿의 시작과 끝에 `{{ define "<NOTIFICATION_TEMPLATE_NAME>" }}`과 `{{ end }}`를 포함하여 Content 필드에 각 템플릿을 작성합니다.

1. 변경 사항을 저장합니다.

알림 템플릿을 작성하는 방법에 대한 자세한 내용은 [템플릿 레퍼런스](reference.md)와 [예제](examples.md)를 참고하세요.

## 알림 템플릿 미리보기

수신 지점에서 사용하기 전에 알림 템플릿이 어떻게 보일지 미리 확인하세요. 만들고 있는 템플릿의 결과를 이해하는 데 도움이 되며 저장하기 전에 오류를 수정할 수 있습니다.

!!! note

    알림 템플릿 미리보기는 Grafana Alertmanager에서만 사용할 수 있습니다.

알림 템플릿을 미리 보려면 다음과 같이 합니다.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Templates** 탭을 선택합니다.
1. **+ New notification template**을 클릭하거나 기존 템플릿 그룹을 편집합니다.
1. 템플릿 내용을 추가하거나 업데이트합니다.

    기본 데이터가 제공되며 여기에 경보 데이터와 경보 인스턴스를 추가하거나 편집할 수 있습니다. Payload data 창에 직접 경보 데이터를 추가하거나 **Select alert instances** 또는 **Add custom alerts**를 클릭할 수 있습니다.

1. 선택 사항: 기존 경보 인스턴스에서 경보 데이터를 추가하려면 다음과 같이 합니다.

    a. **Select alert instances**를 클릭합니다.

    b. 경보 인스턴스 위에 마우스를 올려 각 경보 인스턴스에 대한 자세한 정보를 봅니다.

    c. **Confirm**을 클릭하여 경보 인스턴스를 페이로드에 추가합니다.

1. 선택 사항: Alert data 편집기를 사용하여 경보 데이터를 추가하려면 **Add custom data:**를 클릭합니다.

    a. 어노테이션, 사용자 지정 레이블을 추가하거나 대시보드 또는 패널을 설정합니다.

    b. 알림에 발생 중인 경보를 추가할지 해결된 경보를 추가할지에 따라 Firing/resolved를 전환합니다.

    c. **Add alert data**를 클릭합니다.

    d. **Refresh preview**를 클릭하여 템플릿 내용이 어떻게 보일지와 해당 페이로드 데이터를 확인합니다.

    템플릿에 오류가 있으면 Preview에 표시되며 저장하기 전에 수정할 수 있습니다.

1. 변경 사항을 저장합니다.
