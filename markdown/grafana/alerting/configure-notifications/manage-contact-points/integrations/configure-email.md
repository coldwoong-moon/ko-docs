<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-email/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 알림용 이메일 설정하기

이메일 통합을 사용하여 하나 이상의 주소로 경보 알림을 보냅니다.

[이메일 본문의 제목과 주요 섹션](#optional-settings-using-templates)을 사용자 지정할 수 있습니다. 기본적으로 제목과 본문은 알림에 포함된 경보 데이터에서 생성됩니다.

## 시작하기 전에

Grafana OSS에서는 이메일 알림을 활성화하기 전에 [SMTP 설정을 구성](../../../../setup-grafana/configure-grafana/configure-smtp/index.md)해야 합니다.

Grafana Cloud에서는 SMTP 설정이 필요하지 않습니다. 자체 SMTP 서버를 통해 이메일을 보내려면 [Grafana Cloud에서 SMTP 설정 구성하기](https://grafana.com/docs/grafana-cloud/security-and-account-management/configure-smtp-settings/)를 참고하세요.

## 수신 지점에 이메일 설정하기

이메일 통합으로 수신 지점을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ New contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **Email**을 선택합니다.
1. Email 구성에 필요한 [설정](#email-settings)을 지정합니다.
1. **Save contact point**를 클릭합니다.

테스트 방법과 알림 활성화 방법을 포함하여 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](../index.md)를 참고하세요.

## 이메일 설정

| 옵션 | 설명 |
| --------- | ------------------------------------------------------------------------------------------ |
| Addresses | 알림을 보낼 이메일 주소 목록입니다. 이메일 주소는 대소문자를 구분합니다. |

#### 선택적 설정

| 옵션 | 설명 |
| ------------ | ------------------------------------------------------------------------- |
| Single email | 개별 이메일 대신 모든 이메일 주소로 단일 이메일을 보냅니다. |

#### 템플릿을 사용하는 선택적 설정

!!! note

    이메일 제목과 이메일 본문의 주요 섹션을 사용자 지정할 수 있지만, 시각적 변경을 위해 HTML이나 CSS를 편집할 수는 없습니다.

    Grafana OSS와 Enterprise에서는 전체 이메일 템플릿을 편집할 수 있습니다. 그러나 사전 통지 없이 변경될 수 있는 내부 API이므로 공식적으로 지원되지 않습니다.

| 옵션 | 설명 |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Subject | 기본 템플릿을 대체하여 이메일 제목을 설정합니다. [알림 템플릿](../../template-notifications/index.md)을 지원합니다. |
| Message | 기본 템플릿을 대체하여 이메일 본문의 주요 섹션을 설정합니다. [알림 템플릿](../../template-notifications/index.md)을 지원합니다. |

[그림: 사용자 지정 메시지가 있는 이메일 알림.](https://grafana.com/media/docs/alerting/custom-email-message5.png)

#### 선택적 알림 설정

| 옵션 | 설명 |
| ------------------------ | ------------------------------------------------------------------- |
| Disable resolved message | 경보가 해결될 때 알림을 보내지 않으려면 이 옵션을 활성화합니다. |
